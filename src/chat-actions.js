// Chat actions: the AI turns a spoken command into a short list of app actions (JSON), the app checks every
// verse / message / paragraph against its real data, drops what does not resolve, does the rest and shows a
// result card with an Undo. Actions only CREATE or OPEN things; nothing is deleted, and notes and prayers are
// never read or written. Topics, bookmarks and plans use the normal user.js functions, so backups keep working.
import { getBooks, getBook, loadFootnotes } from './data.js';
import { lsMap, lsBook, loadMessage, renderBlocks, lsShort, lsForChapter } from './ls.js';
import { createPlanAction, respreadPlanAction, PLAN_PROMPT, CATCHUP_PROMPT } from './chat-plan.js';
import { topicsList, createTopic, addToTopic, removeFromTopic, deleteTopic, getTopic, setBM, hasBM, getStore, setReadMany, setLsReadMany } from './user.js';

// Does this sound like a command (rather than a question)? Only then is the extra planning call made.
const POLITE = String.raw`^\s*(?:(?:hey|ok|okay|please|can you|could you|would you|will you|i want you to|i'd like you to|i would like you to|go ahead and|also)\s+)*`;
export const looksLikeAction = (q) => new RegExp(String.raw`\b(topics?|themes?)\b[\s\S]*\b(make|create|add|put|save|start)\b|\b(make|create|add|put|save|start)\b[\s\S]*\b(topics?|themes?|bookmark)\b|\bplans?\b[\s\S]*\b(make|create|build|set up|start|new)\b|\b(?:fell|fallen|am|i'm|im|got|gotten|behind)\b[\s\S]*\b(?:spread|catch up|re-?spread|plan)\b|\b(?:spread|re-?spread|catch up)\b|\b(make|create|build|set up|start|new)\b[\s\S]*\bplans?\b|\bi (?:want|would like|'d like|wanna) to (?:read|finish|get through)\b|\bbookmark\b|\btimer\b|\b(read|play|listen)\b[\s\S]*\b(aloud|audio|to me|for \d+|\d+:\d+)\b|\bread (?:aloud|to me)\b|\b(?:mark|unmark|check|tick|clear)\b[\s\S]*\b(read|off|tracker|chapter|message)\b|` + POLITE + String.raw`(open|go to|take me|navigate|switch to|show me|play|stop|pause|resume|set|change|turn|make|use|bring up|mark|unmark|clear|speed|slow|delete|remove|erase|rename|edit|write|add|save)\b`, 'i').test(q);

// "12 minutes and 24 seconds", "12:24", "for 20 minutes", "an hour" -> milliseconds (the person's own words beat the AI's reading of them)
export function durationOf(q) {
  let m = /(\d+)\s*(?:min(?:ute)?s?|m)\b(?:\s*(?:and|,)?\s*(\d+)\s*(?:sec(?:ond)?s?|s)\b)?/i.exec(q);
  if (m) return ((+m[1]) * 60 + (+(m[2] || 0))) * 1000;
  m = /\b(\d{1,3}):(\d{2})\b/.exec(q);
  if (m) return ((+m[1]) * 60 + (+m[2])) * 1000;
  m = /(\d+)\s*(?:sec(?:ond)?s?)\b/i.exec(q);
  if (m) return +m[1] * 1000;
  m = /\b(?:(\d+(?:\.\d+)?)|an?|one)\s*hours?\b/i.exec(q);
  if (m) return (m[1] ? parseFloat(m[1]) : 1) * 3600000;
  return 0;
}

export const ACTION_SYSTEM = `You turn the person's command into actions for a Bible app. Use ONLY the MATERIAL for Life-study portions. Reply with JSON only:
{"say":"one short plain sentence about what you are doing (or what you need to know)","actions":[ ... ]}
Action types (use only what the command asks for):
{"do":"create_topic","name":"Trinity"}  (a topic is a named collection; the person may call it a theme)
{"do":"add_verses","topic":"Trinity","refs":["Matt. 28:19","2 Cor. 13:14"]}  (verse references, up to 15; when asked to make a topic, fill it with verses, footnotes and Life-study portions that really fit, about 6-12 verses, 3-6 footnotes, 3-5 portions; choose the verses that best fit the request, from the material and your own knowledge)
{"do":"add_ls","topic":"Trinity","portions":[{"slug":"john","n":3,"p":5}]}  (Life-study portions taken from the MATERIAL: slug and message number n from the [L:slug/n] id, p = the paragraph number shown for that item; up to 8)
{"do":"add_footnotes","topic":"Trinity","notes":["Eph.1.22:1a","Jhn.1.1:2b"]}  (footnotes taken from the MATERIAL: the id inside [F:…], without the F:; up to 10)
{"do":"open_bible","ref":"John 6"}
{"do":"open_ls","book":"Ezekiel","message":43,"paragraph":4}  (paragraph optional)
{"do":"play","book":"Ezekiel","message":43,"paragraph":4}  (read aloud a Life-study message from a paragraph) or {"do":"play","ref":"Exodus 12","from_verse":1,"count":7} (read aloud a Bible chapter; optional from_verse and either count of verses or to_verse; with no limit the whole chapter plays; "from where I am" means the verse the person was last near); the app adds a length of time from the person's own words
{"do":"bookmark","ref":"John 3:16"}  and  {"do":"remove_bookmark","ref":"John 3:16"}
{"do":"mark_read","what":"bible","book":"John","chapters":"4"}  (chapters: "4", "1-5", "1,3,5" or "all"; add "date":"YYYY-MM-DD" only if the person gave a date; today is given below)  or {"do":"mark_read","what":"ls","book":"John","messages":"1-3"}; {"do":"unmark_read", ...same fields...}
{"do":"stop_audio"}  {"do":"pause_audio"}  {"do":"resume_audio"}  {"do":"set_speed","value":1.25}  (0.5 to 2)  {"do":"set_timer","seconds":600}
{"do":"set_setting","key":"theme","value":"night"} (theme: auto, paper, sepia, mist, dusk, night, bright, bright-dark) or {"do":"set_setting","key":"fs","value":22} (text size 15 to 30; use the current size given below for "bigger" or "smaller") or {"do":"set_setting","key":"font","value":"sans"} (font: garamond, literata, newyork, sans)
{"do":"open_tab","tab":"tracker"}  (tab: bible, lifestudy, tracker, plans, topics, bookmarks, hymns, search, settings)
{"do":"open_song","hymn":123} or {"do":"open_song","blue":45} or {"do":"open_song","title":"O Lord, I love You"}
{"do":"unsupported","what":"deleting a topic"}  (anything asked that is not listed above, and anything touching notes, prayers or Together)
If the command is really a question, or nothing above fits, return {"say":"","actions":[]}.${PLAN_PROMPT}${CATCHUP_PROMPT}`;

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TABS = { bible: 'books', books: 'books', lifestudy: 'study', study: 'study', tracker: 'reading', reading: 'reading', plans: 'plans', plan: 'plans', topics: 'topics', topic: 'topics', bookmarks: 'bookmarks', bookmark: 'bookmarks', hymns: 'songs', songs: 'songs', hymn: 'songs', search: 'search', settings: 'settings', read: 'read' };
function bookByName(name) {
  const n = norm(name);
  const bs = getBooks();
  return bs.find((b) => norm(b.name) === n || norm(b.id) === n) || (n.length >= 3 ? bs.find((b) => norm(b.name).startsWith(n)) : null) || null;
}
// "4", "1-5", "1,3,5", "all" -> sorted numbers kept by ok()
function pick(spec, all, ok) {
  const t = String(spec ?? 'all').trim().toLowerCase();
  if (t === 'all' || t === '') return all.filter(ok);
  const out = new Set();
  for (const part of t.split(/[,;]|\band\b/)) {
    const m = /(\d+)\s*(?:-|–|to|through)\s*(\d+)/.exec(part) || /(\d+)/.exec(part);
    if (!m) continue;
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b) && i < 3000; i++) if (ok(i)) out.add(i);
  }
  return [...out].sort((x, y) => x - y);
}
const span = (nums) => (nums.length > 1 && nums.at(-1) - nums[0] + 1 === nums.length ? `${nums[0]}–${nums.at(-1)}` : nums.join(', '));
function isoOf(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ''));
  if (!m) return undefined;
  const t = new Date(+m[1], +m[2] - 1, +m[3], 12);
  return t > new Date() ? undefined : t.toISOString();
}

// ---- Life-study paragraph -> word range (same word numbering as the reader, so topics open at the right words) ----
export async function lsParagraph(slug, n, p) {
  const msg = await loadMessage(slug, n);
  const art = document.createElement('div');
  art.innerHTML = renderBlocks(msg);
  const blocks = [...art.children];
  let wi = 0, para = 0, found = null, total = 0;
  msg.b.forEach(([t, html], k) => {
    const el = blocks[k]; if (!el) return;
    let first = -1, last = -1;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let nd = tw.nextNode(); nd; nd = tw.nextNode()) {
      if (!nd.nodeValue.trim()) continue;
      for (const part of nd.nodeValue.match(/\S+\s*|\s+/g)) { if (!part.trim()) continue; if (first < 0) first = wi; last = wi; wi++; }
    }
    if (t === 'p' && !/^Scripture Reading/i.test(el.textContent.trim()) && first >= 0) {
      para++; total = para;
      if (para === p) found = { a: first, b: last, sent: +(el.querySelector('.s')?.dataset.i || 0), quote: el.textContent.trim() };
    }
  });
  return found ? { ...found, p, total } : { total };
}

export async function findLsBook(name) {
  const m = await lsMap();
  const n = norm(name);
  const bs = getBooks();
  return m?.books.find((b) => norm(lsShort(b.title)) === n || norm(b.slug) === n)
    || m?.books.find((b) => norm(lsShort(b.title)).startsWith(n) && n.length >= 3)
    || m?.books.find((b) => norm(bs[b.first]?.name || '') === n) || null;
}

// ---- verify + do ----
// dep: { mentioned, rows(): Promise<[{bid,c,v,p}]>, q }   hooks: ctx.act (open/play)
export async function runActions(plan, dep, hooks) {
  const lines = [], undo = [], buttons = [];
  const topicIdByName = new Map();
  let verses = 0, portions = 0;
  const rows = await dep.rows();
  const note = (html) => lines.push(html);
  const linkV = (book, ch, v, v2) => `<a class="xref" data-r="${book}.${ch}.${v}">${getBook(book).name} ${ch}:${v}${v2 > v ? '–' + v2 : ''}</a>`;

  const topicFor = (name) => {
    const key = String(name || 'My topic').trim();
    if (topicIdByName.has(key.toLowerCase())) return topicIdByName.get(key.toLowerCase());
    let t = topicsList().find((x) => x.title.trim().toLowerCase() === key.toLowerCase());
    let created = false;
    if (!t) { t = createTopic(key); created = true; undo.push(() => deleteTopic(t.id)); }
    topicIdByName.set(key.toLowerCase(), { t, created });
    if (!buttons.some((b) => b.topic === t.id)) buttons.unshift({ topic: t.id, label: `Open topic “${t.title}”`, run: () => hooks.openTopic(t.id) });
    note(created ? `Created the topic “${key}”.` : `“${t.title}” already exists, so I added to it.`);
    return { t, created };
  };

  for (const a0 of (plan.actions || []).slice(0, 12)) {
    const a = { ...a0 };
    if (/mark_?read|unmark/i.test(a.do || '')) { a.do = /un/i.test(a.do) ? 'unmark_read' : 'mark_read'; if (/life|^ls$|study|message/i.test(String(a.what || a.scope || a.type || '')) || a.messages != null || (a.message != null && a.chapters == null)) a.what = 'ls'; else a.what = 'bible'; if (a.what === 'ls') a.messages ??= a.message ?? a.chapters ?? a.chapter ?? a.n; else a.chapters ??= a.chapter ?? a.ch; a.book ??= a.title; }
    try {
      if (a.do === 'create_topic') topicFor(a.name);
      else if (a.do === 'add_verses') {
        const { t } = topicFor(a.topic);
        const added = [];
        for (const r of (a.refs || []).slice(0, 15)) {
          for (const m of dep.mentioned(String(r))) {
            if (m.v1 == null) continue;
            const v2 = m.v2 > m.v1 ? m.v2 : undefined;
            const last = v2 || m.v1;
            if (!rows.some((x) => x.bid === m.book && x.c === m.ch && x.v === m.v1) || !rows.some((x) => x.bid === m.book && x.c === m.ch && x.v === last)) continue; // not in the app's text: dropped
            const item = { type: 'v', book: m.book, ch: m.ch, v: m.v1, ...(v2 ? { v2 } : {}) };
            if (addToTopic(t.id, item)) {
              const id = getTopic(t.id).items.at(-1).id;
              undo.push(() => removeFromTopic(t.id, id));
              added.push(linkV(m.book, m.ch, m.v1, v2)); verses++;
            }
          }
        }
        if (added.length) note(`Added ${added.length} verse${added.length > 1 ? 's' : ''} to “${t.title}”: ${added.join(', ')}`);
        else note(`No new verses were added to “${t.title}”.`);
      } else if (a.do === 'add_ls') {
        const { t } = topicFor(a.topic);
        const added = [];
        for (const x of (a.portions || []).slice(0, 8)) {
          const m = await lsMap(); const b = lsBook(m, String(x.slug));
          if (!b || !b.nums.includes(+x.n)) continue;
          const pr = await lsParagraph(b.slug, +x.n, +x.p || 1);
          if (pr.a == null) continue; // that paragraph does not exist: dropped
          const item = { type: 'ls', slug: b.slug, n: +x.n, a: pr.a, b: pr.b, w: 1, title: b.title };
          if (addToTopic(t.id, item)) {
            const id = getTopic(t.id).items.at(-1).id;
            undo.push(() => removeFromTopic(t.id, id));
            added.push(`<a class="chat-cite chat-lsl" data-slug="${b.slug}" data-n="${+x.n}">${lsShort(b.title)} · msg ${+x.n} ¶${pr.p}</a>`); portions++;
          }
        }
        if (added.length) note(`Added ${added.length} Life-study portion${added.length > 1 ? 's' : ''} to “${t.title}”: ${added.join(' ')}`);
        else note(`No Life-study portions were added to “${t.title}”.`);
      } else if (a.do === 'add_footnotes') {
        const { t } = topicFor(a.topic);
        const added = [];
        for (const raw of (a.notes || []).slice(0, 10)) {
          const m = /^(?:F:)?([A-Za-z0-9]+)\.(\d+)\.(\d+):(\w+)$/.exec(String(raw).trim());
          if (!m || !getBook(m[1])) continue;
          const [, book, ch, v, mk] = m;
          const arr = (await loadFootnotes(book))[`${+ch}:${+v}`] || [];
          if (!arr.some((n) => String(n.m) === mk)) continue; // no such footnote: dropped
          if (addToTopic(t.id, { type: 'fn', book, ch: +ch, v: +v, m: mk })) {
            const id = getTopic(t.id).items.at(-1).id;
            undo.push(() => removeFromTopic(t.id, id));
            added.push(`${getBook(book).name} ${+ch}:${+v} note ${mk}`);
          }
        }
        if (added.length) note(`Added ${added.length} footnote${added.length > 1 ? 's' : ''} to “${t.title}”: ${added.join(', ')}.`);
        else note(`No footnotes were added to “${t.title}”.`);
      } else if (a.do === 'bookmark') {
        for (const m of dep.mentioned(String(a.ref || ''))) {
          if (m.v1 == null || !rows.some((x) => x.bid === m.book && x.c === m.ch && x.v === m.v1)) continue;
          if (hasBM(m.book, m.ch, m.v1)) { note(`${linkV(m.book, m.ch, m.v1)} was already bookmarked.`); continue; }
          setBM(m.book, m.ch, m.v1, true);
          undo.push(() => setBM(m.book, m.ch, m.v1, false));
          note(`Bookmarked ${linkV(m.book, m.ch, m.v1)}.`);
        }
      } else if (a.do === 'open_bible' || (a.do === 'play' && a.ref)) {
        const m = dep.mentioned(String(a.ref || ''))[0];
        if (!m || !rows.some((x) => x.bid === m.book && x.c === m.ch)) { note(`I couldn’t find “${a.ref}” in the Bible.`); continue; }
        if (a.do === 'open_bible') { buttons.push({ label: `Open ${getBook(m.book).name} ${m.ch}${m.v1 ? ':' + m.v1 : ''}`, run: () => hooks.openBible(m.book, m.ch, m.v1 || undefined) }); }
        else {
          // verse limits: from_verse (or the verse in the reference) plus a count or an end verse; no limit = the whole chapter
          const last = Math.max(...rows.filter((x) => x.bid === m.book && x.c === m.ch).map((x) => x.v));
          const from = Math.min(last, Math.max(1, +a.from_verse || m.v1 || 1));
          let to = null;
          if (+a.to_verse) to = +a.to_verse; else if (+a.count) to = from + Math.floor(+a.count) - 1; else if (m.v2 && m.v2 > from) to = m.v2;
          if (to != null) to = Math.min(last, Math.max(from, to));
          const ranged = to != null && !(from === 1 && to === last);
          const what = `${getBook(m.book).name} ${m.ch}${ranged ? `:${from}${to > from ? '–' + to : ''}` : from > 1 ? ` from verse ${from}` : ''}`;
          const ms = dep.duration;
          buttons.push({ label: `▶ Read ${what} aloud${ms ? ' · ' + clock(ms) : ''}`, run: () => hooks.playBible(m.book, m.ch, from, ms, ranged ? to : null) });
          note(`Ready: ${what}${ms ? `, with a ${clock(ms)} timer` : ''}. One tap opens it and starts reading.`);
        }
      } else if (a.do === 'open_ls' || a.do === 'play') {
        const b = await findLsBook(a.book || '');
        const n = +a.message;
        if (!b) { note(`I couldn’t find a Life-study of ${a.book || '?'}.`); continue; }
        if (!b.nums.includes(n)) {
          // the number may have meant a Bible chapter: offer the messages that cover it, and the chapter itself
          note(`${b.title} has ${b.nums.length} messages (${b.nums[0]}–${b.nums.at(-1)}), so there is no message ${a.message}.`);
          const bk = getBooks()[b.first];
          if (bk && n >= 1 && n <= bk.chapters) {
            const cover = (await lsForChapter(bk.id, n)).slice(0, 2);
            for (const c of cover) buttons.push({ label: `Open message ${c.n} (covers ${bk.name} ${n})`, run: () => hooks.openLs(c.slug, c.n) });
            buttons.push({ label: `Open ${bk.name} ${n}`, run: () => hooks.openBible(bk.id, n) });
            note(`If you meant ${bk.name} chapter ${n}, these open it.`);
          }
          continue;
        }
        let sent = 0, ptxt = '';
        if (a.paragraph) {
          const pr = await lsParagraph(b.slug, n, +a.paragraph);
          if (pr.a == null) { note(`That message has ${pr.total || 0} paragraphs, so there is no paragraph ${a.paragraph}. I’ll start at the top.`); }
          else { sent = pr.sent; ptxt = ` from paragraph ${a.paragraph}`; note(`Paragraph ${a.paragraph} begins: “${pr.quote.slice(0, 90)}${pr.quote.length > 90 ? '…' : ''}”`); }
        }
        const label = `${lsShort(b.title)} message ${n}${ptxt}`;
        if (a.do === 'open_ls') buttons.push({ label: `Open ${label}`, run: () => hooks.openLs(b.slug, n) });
        else { const ms = dep.duration; buttons.push({ label: `▶ Read ${label} aloud${ms ? ' · ' + clock(ms) : ''}`, run: () => hooks.playLs(b.slug, n, sent, ms) }); note(`Ready to read ${label} aloud${ms ? ` with a ${clock(ms)} timer` : ''}.`); }
      }
      else if (a.do === 'remove_bookmark') {
        for (const m of dep.mentioned(String(a.ref || ''))) {
          if (m.v1 == null) continue;
          if (!hasBM(m.book, m.ch, m.v1)) { note(`${linkV(m.book, m.ch, m.v1)} was not bookmarked.`); continue; }
          setBM(m.book, m.ch, m.v1, false);
          undo.push(() => setBM(m.book, m.ch, m.v1, true));
          note(`Removed the bookmark on ${linkV(m.book, m.ch, m.v1)}.`);
        }
      } else if (a.do === 'mark_read' || a.do === 'unmark_read') {
        const on = a.do === 'mark_read';
        const at = isoOf(a.date);
        const jobs = []; // [label, keys:[...], apply(on, at), snapshot()]
        if (a.what === 'ls') {
          const b = await findLsBook(a.book || '');
          if (!b) { note(`I couldn’t find a Life-study of ${a.book || '?'}.`); continue; }
          const nums = pick(a.messages, b.nums, (x) => b.nums.includes(x));
          const lr = getStore('lsread');
          jobs.push({ label: `${lsShort(b.title)} message${nums.length > 1 ? 's ' + span(nums) : ' ' + nums[0]}`, n: nums.length, prev: nums.map((x) => [x, lr[`${b.slug}.${x}`] || null]), set: (list, o, d) => setLsReadMany(b.slug, list, o, d), items: nums });
        } else {
          const bk = bookByName(a.book || '');
          if (!bk) { note(`I couldn’t find the book “${a.book || '?'}”.`); continue; }
          const chs = pick(a.chapters, Array.from({ length: bk.chapters }, (_, i) => i + 1), (x) => x >= 1 && x <= bk.chapters);
          const rd = getStore('read');
          jobs.push({ label: `${bk.name} ${chs.length === bk.chapters && chs.length > 1 ? '(whole book)' : chs.length > 1 ? 'chapters ' + span(chs) : 'chapter ' + chs[0]}`, n: chs.length, prev: chs.map((x) => [x, rd[`${bk.id}.${x}`] || null]), set: (list, o, d) => setReadMany(bk.id, list, o, d), items: chs });
        }
        for (const j of jobs) {
          if (!j.items.length) { note('Nothing matched that range.'); continue; }
          const doIt = () => {
            j.set(j.items, on, on ? at : undefined);
            undo.push(() => { for (const [x, d] of j.prev) j.set([x], !!d, d || undefined); });
          };
          if (!on && j.n > 1) {
            note(`This will clear the read dates for ${j.n} items (${j.label}). Tap Confirm to go ahead.`);
            buttons.push({ label: `Confirm: clear ${j.n}`, once: true, run: () => { doIt(); note(`Cleared ${j.label}.`); } });
          } else { doIt(); note(`${on ? 'Marked' : 'Unmarked'} ${j.label} as read${on ? '' : ' (cleared)'}${on && at ? ' on ' + a.date : on ? ' today' : ''}.`); }
        }
      } else if (a.do === 'respread_plan') {
        const r = await respreadPlanAction(a, hooks.goTab);
        r.lines.forEach(note);
        if (r.ok) { undo.push(r.undo); buttons.push(r.button); }
      } else if (a.do === 'create_plan') {
        const r = await createPlanAction(a, hooks.goTab);
        r.lines.forEach(note);
        if (r.ok) { undo.push(r.undo); buttons.push(r.button); }
      } else if (a.do === 'stop_audio') { hooks.audio.stop(); note('Stopped the audio.'); }
      else if (a.do === 'pause_audio') { hooks.audio.pause(); note('Paused the audio.'); }
      else if (a.do === 'resume_audio') { if (hooks.audio.resume()) note('Resumed the audio.'); else note('Nothing is paused right now. Ask me to read something aloud.'); }
      else if (a.do === 'set_speed') {
        const v = Math.min(2, Math.max(0.5, +a.value || 1)); const prev = hooks.audio.setRate(v);
        undo.push(() => hooks.audio.setRate(prev)); note(`Set the reading speed to ${v}×.`);
      } else if (a.do === 'set_timer') {
        const ms = Math.round((+a.seconds || 0) * 1000) || dep.duration;
        if (ms && hooks.audio.setTimer(ms)) note(`Set the audio timer to ${clock(ms)}.`); else note(ms ? 'The timer works while audio is playing. Start reading something aloud first, or ask me to read it with a timer.' : 'How long should the timer be?');
      } else if (a.do === 'set_setting') {
        const r = hooks.setSetting(String(a.key), a.value);
        if (!r) { note(`I can’t set ${a.key} to “${a.value}”.`); continue; }
        undo.push(() => hooks.setSetting(String(a.key), r.prev)); note(`Changed ${r.label} to ${r.shown}.`);
      } else if (a.do === 'open_tab') {
        const id = TABS[norm(a.tab || '')];
        if (!id) { note(`There’s no “${a.tab}” tab I can open. Notes and Prayers stay private and are never opened from Chat.`); continue; }
        buttons.push({ label: `Open ${a.tab}`, run: () => hooks.goTab(id) });
      } else if (a.do === 'open_song') {
        const sg = await hooks.findSong({ hymn: a.hymn, blue: a.blue, title: a.title });
        if (!sg) { note('I couldn’t find that hymn or song.'); continue; }
        buttons.push({ label: `Open ${sg.label}`, run: () => hooks.openSong(sg.id) });
      } else if (a.do === 'unsupported' || a.do) {
        note(`I can’t do that from Chat yet${a.what ? ' (' + esc(String(a.what)) + ')' : ''}. ${/note|prayer/i.test(a.what || '') ? 'Notes and prayers are never touched by Chat.' : 'I can add to topics, bookmark, mark things read, open passages, hymns and tabs, change the look, and read aloud.'}`);
      }
    } catch (e) { /* one bad action never stops the others */ }
  }
  return { lines, undo, buttons, verses, portions };
}
export const clock = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
