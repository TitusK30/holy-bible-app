// Chat actions: the AI turns a spoken command into a short list of app actions (JSON), the app checks every
// verse / message / paragraph against its real data, drops what does not resolve, does the rest and shows a
// result card with an Undo. Actions only CREATE or OPEN things; nothing is deleted, and notes and prayers are
// never read or written. Topics, bookmarks and plans use the normal user.js functions, so backups keep working.
import { getBooks, getBook } from './data.js';
import { lsMap, lsBook, loadMessage, renderBlocks, lsShort, lsForChapter } from './ls.js';
import { topicsList, createTopic, addToTopic, removeFromTopic, deleteTopic, getTopic, setBM, hasBM } from './user.js';

// Does this sound like a command (rather than a question)? Only then is the extra planning call made.
export const looksLikeAction = (q) => /\b(topics?|themes?)\b[\s\S]*\b(make|create|add|put|save|start)\b|\b(make|create|add|put|save|start)\b[\s\S]*\b(topics?|themes?|bookmark)\b|\bbookmark\b|^\s*(please\s+)?(open|go to|take me to|navigate to|show me)\b[\s\S]*\b(chapter|message|life-?study|paragraph|[a-z]+\s+\d+)\b|\b(read|play|listen|start)\b[\s\S]*\b(aloud|audio|to me|for \d+|\d+:\d+)\b|\bread (?:aloud|to me)\b|\btimer\b/i.test(q);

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
{"do":"add_verses","topic":"Trinity","refs":["Matt. 28:19","2 Cor. 13:14"]}  (verse references, up to 15; choose the verses that best fit the request, from the material and your own knowledge)
{"do":"add_ls","topic":"Trinity","portions":[{"slug":"john","n":3,"p":5}]}  (Life-study portions taken from the MATERIAL: slug and message number n from the [L:slug/n] id, p = the paragraph number shown for that item; up to 8)
{"do":"open_bible","ref":"John 6"}
{"do":"open_ls","book":"Ezekiel","message":43,"paragraph":4}  (paragraph optional)
{"do":"play","book":"Ezekiel","message":43,"paragraph":4}  (read aloud a Life-study message from a paragraph) or {"do":"play","ref":"John 3:16"} (read aloud a Bible chapter from a verse); the app adds the length of time from the person's own words
{"do":"bookmark","ref":"John 3:16"}
If the command is really a question, or nothing above fits, return {"say":"","actions":[]}.`;

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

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
    note(created ? `Created the topic “${key}”.` : `“${t.title}” already exists, so I added to it.`);
    return { t, created };
  };

  for (const a of (plan.actions || []).slice(0, 12)) {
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
        const label = `${getBook(m.book).name} ${m.ch}${m.v1 ? ':' + m.v1 : ''}`;
        if (a.do === 'open_bible') { buttons.push({ label: `Open ${label}`, run: () => hooks.openBible(m.book, m.ch, m.v1 || undefined) }); }
        else { const ms = dep.duration; buttons.push({ label: `▶ Read ${label} aloud${ms ? ' · ' + clock(ms) : ''}`, run: () => hooks.playBible(m.book, m.ch, m.v1 || 1, ms) }); note(`Ready to read ${label} aloud${ms ? ` with a ${clock(ms)} timer` : ''}.`); }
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
    } catch (e) { /* one bad action never stops the others */ }
  }
  return { lines, undo, buttons, verses, portions };
}
export const clock = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
