// Optional AI Chat (trial). Off by default. The person pastes their own Anthropic or OpenAI key; it stays in
// this device's localStorage ('chatKey', never in the backup) and is sent only to that provider.
// On each question the app searches its own data on the device and sends just the matching snippets.
import { getBooks, getBook, loadFootnotes, loadContext, loadOutline, plainText } from './data.js';
import { splitFollow, fixCites } from './chat-fu.js';
import { dataFetch } from './offline.js';
import { linkRefs } from './reflink.js';
import { getStore, saveStore } from './user.js';
import { myFacts, summaryFor, wantsHlReview, highlightSources } from './chat-me.js';
import { QUIZ_RE, STOP_RE, QUIZ_SYSTEM, quizCount, quizEnd, fmtScore, parseStyle, parseBroad, typeFor, scopeFor, leaks, isDup, verseWindow, STYLE_NAME } from './chat-quiz.js';
import { looksLikeAction, durationOf, runActions, ACTION_SYSTEM } from './chat-actions.js';
import { createVoice, voiceSupported } from './chat-voice.js';
import { lsMap, lsForChapter, loadMessage, lsShort } from './ls.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- Settings (cfg is backed up as 'chatCfg'; the key is not) ----------
// Each category of the app's own data the AI may search. Only `wired` ones exist so far;
// Hymns can be added here later (a retriever in RETRIEVE + wired: true). Notes and prayers are deliberately never offered.
export const CATS = [
  { id: 'bible', label: 'Bible text', wired: true },
  { id: 'fn', label: 'Footnotes', wired: true },
  { id: 'ls', label: 'Life-study', wired: true },
  { id: 'act', label: 'Actions', sub: 'Let Chat add to Topics, bookmark, open and read aloud', wired: true },
  { id: 'me', label: 'My reading', sub: 'Progress, plans, streak and highlights', wired: true },
];
const PROVIDERS = { gemini: { name: 'Gemini', model: 'gemini-3.5-flash-lite', rec: true, hint: 'Free key at aistudio.google.com/apikey', url: 'https://aistudio.google.com/apikey' }, anthropic: { name: 'Claude', model: 'claude-sonnet-5-5', hint: 'Key at console.anthropic.com', url: 'https://console.anthropic.com/settings/keys' }, openai: { name: 'ChatGPT', model: 'gpt-4o-mini', hint: 'Key at platform.openai.com/api-keys', url: 'https://platform.openai.com/api-keys' } };
const loadCfg = () => {
  let c = {};
  try { c = JSON.parse(localStorage.getItem('chatCfg') || '{}'); } catch {}
  return { on: !!c.on, provider: PROVIDERS[c.provider] ? c.provider : 'gemini', models: { ...c.models }, cats: { bible: true, fn: true, ls: true, ...c.cats } };
};
let cfg = loadCfg();
const saveCfg = () => localStorage.setItem('chatCfg', JSON.stringify(cfg));
export const reloadChatCfg = () => { cfg = loadCfg(); };
export const chatEnabled = () => cfg.on;
const keys = () => { try { return JSON.parse(localStorage.getItem('chatKey') || '{}'); } catch { return {}; } };
const getKey = () => keys()[cfg.provider] || '';
const setKey = (v) => { const k = keys(); if (v) k[cfg.provider] = v; else delete k[cfg.provider]; localStorage.setItem('chatKey', JSON.stringify(k)); };
const modelOf = () => (cfg.models[cfg.provider] || PROVIDERS[cfg.provider].model);

// Poor-rated questions first, so it is easy to see where Chat falls short
function showFeedback() {
  const fb = getStore('chatfb');
  const box = h('div', 'chat-fbl');
  box.append(h('div', 'peek-kicker', 'Answer ratings'));
  const list = Object.entries(fb).sort((a, b) => a[1].v - b[1].v || (a[1].at < b[1].at ? 1 : -1));
  if (!list.length) box.append(h('p', 'peek-verse muted', 'Nothing rated yet. Use the thumbs under an answer.'));
  for (const [id, x] of list) {
    const it = h('div', 'chat-fbi' + (x.v < 0 ? ' bad' : ''), `<b>${x.v < 0 ? 'Poor' : 'Good'} · ${esc(x.q)}</b><p>${esc(x.a)}</p>`);
    const rm = h('button', 'chat-fbx', 'Remove');
    rm.onclick = () => { delete fb[id]; saveStore('chatfb'); it.remove(); };
    it.append(rm);
    box.append(it);
  }
  ctx.openPeek(box, null);
}
export function chatSettings(onToggle) {
  const g = h('div', 'set-group');
  const render = () => {
    g.replaceChildren(h('div', 'set-gt', 'AI Chat'));
    const card = h('div', 'set-card');
    const rowEl = (label, sub, ctl, tap) => {
      const r = h('div', 'set-row2' + (tap ? ' tap' : ''), `<div class="sr-t"><span>${esc(label)}</span>${sub ? `<span class="sr-sub">${esc(sub)}</span>` : ''}</div>`);
      if (ctl) r.append(ctl);
      return r;
    };
    const toggle = (on) => { const b = h('button', 'toggle' + (on ? ' on' : '')); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on); return b; };
    const t = toggle(cfg.on);
    const main = rowEl('Chat', 'Ask AI', t, true);
    main.onclick = () => { cfg.on = !cfg.on; saveCfg(); onToggle?.(); render(); };
    card.append(main);
    if (cfg.on) {
      const seg = h('div', 'seg sub');
      for (const [id, p] of Object.entries(PROVIDERS)) {
        const b = h('button', cfg.provider === id ? 'on' : '', esc(p.name) + (p.rec ? ' (recommended)' : ''));
        b.onclick = () => { cfg.provider = id; saveCfg(); render(); };
        seg.append(b);
      }
      const prov = h('div', 'set-row2 stacked'); prov.append(seg);
      card.append(prov);
      const key = getKey();
      if (key) {
        const rm = h('button', 'pill', 'Remove');
        rm.style.flex = '0 0 auto'; rm.style.padding = '8px 16px';
        rm.onclick = () => { setKey(''); render(); };
        card.append(rowEl('API key', `Saved · ends ${key.slice(-4)}`, rm));
      } else {
        const wrap = h('div', 'set-row2 stacked');
        const inp = h('input', 'f-in chat-key');
        inp.type = 'password'; inp.placeholder = 'Paste your API key'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false;
        inp.style.marginTop = '0';
        const save = h('button', 'pill solid', 'Save key');
        save.onclick = () => { const v = inp.value.trim(); if (v.length < 12) return; setKey(v); render(); };
        const P = PROVIDERS[cfg.provider];
        wrap.append(h('div', 'sr-t', `<span>API key</span><span class="sr-sub"><a href="${P.url}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(P.hint)}</a></span>`), inp, save);
        card.append(wrap);
      }
      const mi = h('input', 'f-in');
      mi.value = modelOf(); mi.autocapitalize = 'off'; mi.spellcheck = false; mi.style.cssText = 'margin:0;width:11.5em;text-align:right';
      mi.onchange = () => { cfg.models[cfg.provider] = mi.value.trim() || PROVIDERS[cfg.provider].model; saveCfg(); };
      card.append(rowEl('Model', null, mi));
      for (const c of CATS.filter((x) => x.wired)) {
        const tb = toggle(cfg.cats[c.id] !== false);
        const r = rowEl(c.label, c.id === 'bible' ? 'Parts of the app the AI may search' : c.sub || null, tb, true);
        r.onclick = () => { cfg.cats[c.id] = cfg.cats[c.id] === false; saveCfg(); tb.classList.toggle('on', cfg.cats[c.id] !== false); tb.setAttribute('aria-checked', cfg.cats[c.id] !== false); };
        card.append(r);
      }
      const fbs = Object.entries(getStore('chatfb'));
      const fr = rowEl('Answer ratings', `${fbs.filter(([, x]) => x.v > 0).length} good · ${fbs.filter(([, x]) => x.v < 0).length} poor`, null, true);
      fr.onclick = showFeedback;
      card.append(fr);
      card.append(h('div', 'set-row2', `<div class="sr-t"><span class="sr-sub">Your key stays on this device and is sent only to ${esc(PROVIDERS[cfg.provider].name)}.</span></div>`));
    }
    g.append(card);
  };
  render();
  return g;
}

// ---------- Retrieval (all on the device) ----------
const STOP = new Set('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my not of on or our she should so than that the their them then there these they this to us was we were what when where which who whom whose why will with would you your about tell say says said according explain meaning mean means please give show find being any some more most much many'.split(' '));
const stem = (w) => (w.length > 5 && w.endsWith('ing') ? w.slice(0, -3) : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
export const termsOf = (q) => [...new Set(q.toLowerCase().replace(/[^a-z0-9’'\s-]/g, ' ').split(/\s+/).map((w) => w.replace(/^['’-]+|['’-]+$/g, '')).filter((w) => w.length > 2 && !STOP.has(w)).map(stem))].slice(0, 8);
const reOf = (t) => new RegExp('(?:^|[^a-z])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const strip = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
// idf-weighted match score; matches[] says which terms hit
function scorer(terms, texts) {
  const res = terms.map(reOf);
  const hits = texts.map((tx) => res.map((r) => r.test(tx)));
  const df = terms.map((_, i) => hits.reduce((n, x) => n + (x[i] ? 1 : 0), 0));
  const N = texts.length || 1;
  const w = df.map((d) => (d ? Math.log(1 + N / d) : 0));
  return hits.map((x) => ({ n: x.filter(Boolean).length, s: x.reduce((a, m, i) => a + (m ? w[i] : 0), 0) }));
}
let plainBible = null;
async function biblePlain(ctx) {
  if (plainBible && plainBible.src === ctx.settings.source) return plainBible.rows;
  const data = await ctx.loadAll();
  const rows = [];
  for (const [bid, t] of data) t.chapters.forEach((vs, ci) => vs.forEach((v, vi) => { const p = plainText(v).replace(/\s+/g, ' ').trim(); rows.push({ bid, c: ci + 1, v: vi + 1, p, l: p.toLowerCase() }); }));
  plainBible = { src: ctx.settings.source, rows };
  return rows;
}
// "John 3:16", "Romans 8", "Romans chapter 1", "1 Cor. 13:4-7", "this chapter" typed in the question
function mentioned(q, here) {
  const out = [];
  const bs = getBooks();
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const t = q.replace(/\b(chapters?|chap|ch)\b\.?\s*(?=\d)/gi, ' ');
  for (const m of t.matchAll(/(\d{1,3})(?::(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?/g)) {
    const words = t.slice(0, m.index).split(/\s+/).filter(Boolean).slice(-3);
    let b = null;
    for (let k = Math.min(3, words.length); k >= 1 && !b; k--) {
      const n = norm(words.slice(-k).join(''));
      if (n.length < 3) continue;
      b = bs.find((x) => norm(x.name) === n) || bs.find((x) => norm(x.id) === n) || (n.length >= 3 && bs.find((x) => norm(x.name).startsWith(n)));
    }
    if (b) out.push({ book: b.id, ch: +m[1], v1: m[2] ? +m[2] : null, v2: m[3] ? +m[3] : m[2] ? +m[2] : null });
  }
  if (!out.length && here?.book) {
    const vm = /\b(?:verses?|vv?\.)\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/i.exec(q);
    if (vm) out.push({ book: here.book, ch: here.ch, v1: +vm[1], v2: vm[2] ? +vm[2] : +vm[1] });
    else if (/\b(this|current|present|that)\s+(chapter|passage|page|portion|section)\b/i.test(q)) out.push({ book: here.book, ch: here.ch, v1: null, v2: null });
  }
  return out.filter((r) => { const b = getBook(r.book); return r.ch >= 1 && (!b.chapters || r.ch <= b.chapters); });
}
// Book names typed in the question ("the Word in John") narrow the search to those books instead of being word terms.
function bookHints(q) {
  let rest = ' ' + q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ') + ' ';
  const ids = [];
  for (const b of [...getBooks()].sort((a, c) => c.name.length - a.name.length)) {
    const n = b.name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const re = new RegExp('\\s' + n.replace(/ /g, '\\s*') + '\\s');
    if (n.length > 3 && re.test(rest)) { ids.push(b.id); rest = rest.replace(re, ' '); }
  }
  return { ids, rest: rest.replace(/\b(gospel|epistle|letter|book|chapter|verse|verses|passage)\b/g, ' ') };
}
// Related words, learned from the app's own text (scripts/build_concepts.py), so "Trinity" also looks for Godhead, triune, ...
let conceptsP = null;
function concepts() {
  return (conceptsP ||= dataFetch('concepts.json').then((r) => r.json()).then((d) => {
    const bin = atob(d.e), e = new Int8Array(bin.length);
    for (let i = 0; i < bin.length; i++) e[i] = bin.charCodeAt(i) > 127 ? bin.charCodeAt(i) - 256 : bin.charCodeAt(i);
    return { v: d.v, d: d.d, e, at: new Map(d.v.map((t, i) => [t, i])) };
  }).catch(() => null));
}
async function related(terms, max = 10) {
  const c = await concepts();
  if (!c) return [];
  const idx = terms.map((t) => c.at.get(t)).filter((i) => i != null);
  if (!idx.length) return [];
  const q = new Float32Array(c.d);
  for (const i of idx) for (let k = 0; k < c.d; k++) q[k] += c.e[i * c.d + k];
  let nq = 0; for (let k = 0; k < c.d; k++) nq += q[k] * q[k];
  nq = Math.sqrt(nq) || 1;
  const sc = [];
  for (let i = 0; i < c.v.length; i++) {
    const w = c.v[i];
    if (idx.includes(i) || /[’']/.test(w)) continue;
    let dot = 0, nw = 0;
    for (let k = 0; k < c.d; k++) { const x = c.e[i * c.d + k]; dot += q[k] * x; nw += x * x; }
    const cos = dot / (nq * (Math.sqrt(nw) || 1));
    if (cos > 0.55) sc.push([cos, w]);
  }
  return sc.sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]);
}
let lsIdx = null;
async function lsIndex() {
  if (lsIdx) return lsIdx;
  const r = await dataFetch('ls-index.json');
  if (!r.ok) throw new Error('no index');
  const d = await r.json();
  const post = new Map();
  d.t.forEach((line, i) => { for (const tok of line.split(' ')) { const k = tok.lastIndexOf(':'); const t = tok.slice(0, k); (post.get(t) || post.set(t, []).get(t)).push([i, +tok.slice(k + 1)]); } });
  return (lsIdx = { m: d.m, post, N: d.m.length });
}

// "Explain Life-study of Genesis message 71 and 72", "msg 72", "LS Gen 72": the exact messages the person named.
async function lsAsk(q, here) {
  const m = await lsMap(); if (!m) return [];
  const bs = getBooks();
  const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const bookOf = (txt) => { // a book named (fully or abbreviated) in txt -> ls-map book
    const words = txt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) for (let k = Math.min(3, words.length - i); k >= 1; k--) {
      const n = norm(words.slice(i, i + k).join(''));
      if (n.length < 3 || /^(life|study|message|messages|msg|the|and|what|was|his|jacob)$/.test(n)) continue;
      const b = bs.find((x) => norm(x.name) === n || norm(x.id) === n);
      if (b) { const lb = m.books.find((y) => bs[y.first]?.id === b.id); if (lb) return lb; }
    }
    return null;
  };
  const nums = [];
  const addList = (txt) => {
    for (const r of txt.matchAll(/(\d{1,3})(?:\s*(?:-|–|to|through|thru)\s*(\d{1,3}))?/g)) {
      const a = +r[1], z = r[2] ? +r[2] : a;
      if (z >= a && z - a <= 7) for (let i = a; i <= z; i++) nums.push({ n: i, at: r.index });
    }
  };
  let at = -1;
  for (const r of q.matchAll(/\b(?:messages?|msgs?|mess|ms)\b\.?\s*#?\s*(\d{1,3}(?:\s*(?:,|and|&|\+|to|through|thru|-|–)\s*#?\d{1,3})*)/gi)) { addList(r[1]); at = r.index; }
  let lb = null;
  if (!nums.length) { // "LS Gen 72", "Life-study of Exodus 12"
    const r = /\b(?:ls|life[\s-]*study)\b\s*(?:of\s+)?([a-z0-9. ]{2,24}?)\s+(\d{1,3}(?:\s*(?:,|and|&|to|-|–)\s*\d{1,3})*)\b(?!\s*:)/i.exec(q);
    if (r && (lb = bookOf(r[1]))) { addList(r[2]); at = r.index; }
  }
  if (!nums.length) return [];
  lb = lb || bookOf(q) || (here?.ls ? m.books.find((b) => b.slug === here.ls.slug) : null);
  if (!lb) return [];
  const have = new Set(lb.nums);
  return [...new Set(nums.map((x) => x.n))].filter((n) => have.has(n)).slice(0, 8).map((n) => ({ slug: lb.slug, n, book: lb }));
}
// The whole message as readable text: title, every outline heading in order, every paragraph (shortened only when the budget is tight).
async function fullMessage(slug, n, book, cap) {
  const msg = await loadMessage(slug, n);
  const paras = msg.b.filter(([t]) => t === 'p').length || 1;
  const per = Math.max(260, Math.floor((cap - 1200) / paras));
  let pn = 0;
  const lines = [`TITLE: ${strip(msg.t || book.titles[n] || '')}`];
  for (const [t, html] of msg.b) {
    const tx = strip(html); if (!tx) continue;
    if (t === 'p') { pn++; lines.push(`(¶${pn}) ${clip(tx, per)}`); }
    else lines.push(`${t === 'k' || t === 's' ? '' : '## '}${tx}`);
  }
  return lines.join('\n');
}
const LIMITS = { verses: 22, notes: 9, paras: 7 };
const RETRIEVE = {
  async bible(ctx, q, terms, st) {
    const rows = await biblePlain(ctx);
    const picked = [];
    for (const r of st.refs) {
      const vs = rows.filter((x) => x.bid === r.book && x.c === r.ch && (r.v1 == null || (x.v >= r.v1 && x.v <= r.v2)));
      picked.push(...vs.slice(0, st.mode === 'compare' ? Math.floor(80 / st.refs.length) : 60));
    }
    st.ctxSrc = [];
    for (const r of st.refs.slice(0, 2)) {
      if (r.v1 != null) continue;
      const c = await loadContext(r.book, String(r.ch));
      const text = c ? [c.theme, c.intro, ...(c.points || [])].filter(Boolean).join(' ').replace(/\*\*/g, '') : '';
      if (text) st.ctxSrc.push({ id: `C:${r.book}.${r.ch}`, kind: 'C', label: `Overview of ${getBook(r.book).name} ${r.ch}`, text: clip(text, 1800), book: r.book, ch: r.ch, v: 1 });
    }
    for (const r of st.refs.slice(0, 1)) {
      if (r.v1 != null) continue;
      const ol = await loadOutline(r.book);
      const items = (ol?.items || []).filter((i) => i.l <= 2 && (i.c < r.ch || (i.c === r.ch)) && (i.ec == null || i.ec >= r.ch));
      if (items.length) st.ctxSrc.push({ id: `O:${r.book}.${r.ch}`, kind: 'O', label: `Outline of ${getBook(r.book).name} ${r.ch}`, text: items.map((i) => `${'  '.repeat(i.l)}${i.n} ${i.t} (${i.r})`).join('\n'), book: r.book, ch: r.ch, v: 1 });
    }
    for (const r of st.proposed) { // the AI's suggestions: kept only when the app's own text has that verse
      for (const x of rows.filter((y) => y.bid === r.book && y.c === r.ch && y.v >= r.v1 && y.v <= r.v2).slice(0, 4)) if (!picked.includes(x)) picked.push(x);
    }
    if (terms.length) {
      const sc = scorer(terms, rows.map((x) => x.l));
      const need = Math.min(2, terms.length);
      const ranked = rows.map((x, i) => [x, sc[i]]).filter(([, s]) => s.n >= need).sort((a, b) => b[1].n - a[1].n || b[1].s - a[1].s || a[0].p.length - b[0].p.length);
      const inHint = st.books.length ? ranked.filter(([x]) => st.books.includes(x.bid)) : [];
      const list = inHint.length >= 6 ? inHint : [...inHint, ...ranked.filter(([x]) => !inHint.some(([y]) => y === x))];
      list.slice(0, LIMITS.verses).forEach(([x]) => { if (!picked.includes(x)) picked.push(x); });
    }
    const out = picked.slice(0, st.mode === 'compare' ? 90 : 70).map((x) => ({ id: `V:${x.bid}.${x.c}.${x.v}`, kind: 'V', book: x.bid, ch: x.c, v: x.v, label: `${getBook(x.bid).name} ${x.c}:${x.v}`, text: x.p }));
    st.hitVerses = out;
    return [...st.ctxSrc, ...out];
  },
  async fn(ctx, q, terms, st) {
    const books = [];
    const add = (b) => { if (b && !books.includes(b) && books.length < 8) books.push(b); };
    st.refs.forEach((r) => add(r.book));
    st.books.forEach((b) => add(b));
    (st.hitVerses || []).slice(0, 12).forEach((x) => add(x.book));
    add(ctx.currentBook());
    const out = [];
    const seen = new Set();
    const push = (bid, key, n, max = 700) => {
      const id = `F:${bid}.${key.replace(':', '.')}:${n.m}`;
      if (seen.has(id)) return;
      seen.add(id);
      const [c, v] = key.split(':');
      const text = strip(n.t) || strip(n.r);
      if (!text) return;
      out.push({ id, kind: 'F', book: bid, ch: +c, v: +v, m: n.m, label: `${getBook(bid).name} ${c}:${v} note ${n.m}`, text: clip(text, max), word: n.w || '' });
    };
    const all = [];
    for (const bid of books) {
      const notes = await loadFootnotes(bid);
      for (const [key, arr] of Object.entries(notes)) for (const n of arr) all.push({ bid, key, n, tx: ((n.w || '') + ' ' + strip(n.t)).toLowerCase() });
    }
    for (const r of st.refs.slice(0, 2)) {
      const a = all.filter((x) => x.bid === r.book && x.key.startsWith(r.ch + ':') && (r.v1 == null || (+x.key.split(':')[1] >= r.v1 && +x.key.split(':')[1] <= r.v2)) && (x.n.t || '').length > 20);
      a.slice(0, st.mode === 'compare' ? 24 : 45).forEach((x) => push(x.bid, x.key, x.n, 260));
    }
    // notes on the verses already found come first, then the best word matches
    for (const x of (st.hitVerses || []).slice(0, 6)) {
      const hit = all.filter((a) => a.bid === x.book && a.key === `${x.ch}:${x.v}` && (a.n.t || '').length > 20).slice(0, 2);
      hit.forEach((a) => push(a.bid, a.key, a.n));
    }
    if (terms.length) {
      const sc = scorer(terms, all.map((a) => a.tx));
      const need = Math.min(2, terms.length);
      all.map((a, i) => [a, sc[i]]).filter(([a, s]) => s.n >= need && (a.n.t || '').length > 20).sort((a, b) => b[1].s - a[1].s).slice(0, LIMITS.notes).forEach(([a]) => push(a.bid, a.key, a.n));
    }
    return out.slice(0, st.refs.length ? (st.mode === 'compare' ? 52 : 60) : LIMITS.notes + 6);
  },
  async ls(ctx, q, terms, st) {
    const m = await lsMap();
    if (!m) return [];
    if (st.exact?.length) { // the person named these messages: give the AI each one in full, and nothing unrelated
      const cap = Math.min(34000, Math.floor(70000 / st.exact.length));
      const out = [];
      for (const x of st.exact) {
        try { out.push({ id: `L:${x.slug}/${x.n}`, kind: 'L', slug: x.slug, n: x.n, label: `${lsShort(x.book.title)} · Message ${x.n}`, title: x.book.titles[x.n] || '', text: await fullMessage(x.slug, x.n, x.book, cap) }); } catch { /* missing message: said below */ }
      }
      st.exactMissing = st.exact.length - out.length;
      return out;
    }
    const cand = new Map(); // "slug/n" -> score
    const add = (slug, n, s) => { const k = slug + '/' + n; cand.set(k, Math.max(cand.get(k) || 0, s)); };
    if (st.pinLs) add(st.pinLs.slug, st.pinLs.n, 1000);
    const bb = getBooks();
    const only = st.books.length ? m.books.filter((b) => st.books.includes(bb[b.first]?.id)) : [];
    if (only.length) { for (const b of only) for (const n of b.nums.slice(0, 1)) add(b.slug, n, 0.5); }
    try {
      const ix = await lsIndex();
      const acc = new Map();
      for (const t of terms) {
        const pl = ix.post.get(t); if (!pl) continue;
        const idf = Math.log(1 + ix.N / pl.length);
        for (const [i, c] of pl) acc.set(i, (acc.get(i) || 0) + (1 + Math.log(c)) * idf);
      }
      const onlySlugs = only.map((b) => b.slug);
      [...acc.entries()].filter(([i]) => !onlySlugs.length || onlySlugs.includes(ix.m[i].split('/')[0])).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([i, sc]) => { const [sl, n] = ix.m[i].split('/'); add(sl, +n, sc); });
    } catch { /* index missing: titles and chapter map still work */ }
    if (terms.length) {
      const rows = [];
      for (const b of only.length ? only : m.books) for (const n of b.nums) rows.push({ slug: b.slug, n, tx: ((b.titles[n] || '') + ' ' + b.title).toLowerCase() });
      const sc = scorer(terms, rows.map((r) => r.tx));
      rows.map((r, i) => [r, sc[i]]).filter(([, s]) => s.n >= Math.min(1, terms.length) && s.s > 0).sort((a, b) => b[1].s - a[1].s).slice(0, 4).forEach(([r, s]) => add(r.slug, r.n, s.s));
    }
    const chaps = [...st.refs.map((r) => [r.book, r.ch]), ...(st.hitVerses || []).slice(0, 4).map((x) => [x.book, x.ch])];
    const doneCh = new Set();
    for (const [bk, ch] of chaps) {
      if (doneCh.has(bk + ch) || doneCh.size >= 3) continue;
      doneCh.add(bk + ch);
      for (const x of (await lsForChapter(bk, ch)).slice(0, 3)) add(x.slug, x.n, st.refs.length ? 50 : 1);
    }
    const msgs = st.pinLs ? [[st.pinLs.slug + '/' + st.pinLs.n]] : [...cand.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const paras = [];
    for (const [k] of msgs) {
      const [slug, n] = k.split('/');
      let msg; try { msg = await loadMessage(slug, +n); } catch { continue; }
      const book = m.books.find((b) => b.slug === slug);
      let pn = 0; const bodyP = [];
      for (const [t, html] of msg.b) { if (t !== 'p') continue; const tx = strip(html); if (/^Scripture Reading/i.test(tx)) continue; pn++; if (tx.length > 60) bodyP.push({ tx, pn }); }
      bodyP.forEach((x, i) => paras.push({ slug, n: +n, title: book?.titles[n] || '', bookTitle: book?.title || slug, p: x.tx, pn: x.pn, i }));
    }
    if (!paras.length) return [];
    // breadth first: the best paragraph of each candidate message, then the next best paragraphs overall
    let chosen = [];
    if (terms.length) {
      const sc = scorer(terms, paras.map((x) => x.p.toLowerCase()));
      const ranked = paras.map((x, i) => [x, sc[i]]).filter(([, s]) => s.n >= 1).sort((a, b) => b[1].n - a[1].n || b[1].s - a[1].s).map(([x]) => x);
      const seen = new Set();
      for (const x of ranked) { const k = x.slug + '/' + x.n; if (!seen.has(k)) { seen.add(k); chosen.push(x); } }
      chosen = chosen.slice(0, 9);
      for (const x of ranked) { if (chosen.length >= 12) break; if (!chosen.includes(x)) chosen.push(x); }
    }
    if (!chosen.length) chosen = paras.filter((x) => (st.pinLs ? x.slug === st.pinLs.slug && x.n === st.pinLs.n && x.i < 8 : x.i < 2)).slice(0, st.pinLs ? 8 : 4);
    for (const [k] of msgs.slice(0, 4)) { // every top message gets at least its opening paragraph in
      const [sl, n] = k.split('/');
      if (!chosen.some((x) => x.slug === sl && x.n === +n)) { const f = paras.find((x) => x.slug === sl && x.n === +n); if (f) chosen.push(f); }
    }
    return chosen.map((x) => ({ id: `L:${x.slug}/${x.n}`, kind: 'L', slug: x.slug, n: x.n, label: `${lsShort(x.bookTitle)} · Message ${x.n}`, title: x.title, pn: x.pn, text: clip(x.p, 600) }));
  },
};

// Counting and lookup questions are answered from the data in code, not guessed by the AI.
async function facts(ctx, st) {
  const out = [];
  const m = cfg.cats.ls !== false ? await lsMap() : null;
  const bb = getBooks();
  const lsOf = (bid) => m?.books.find((b) => bb[b.first]?.id === bid);
  for (const r of st.refs.slice(0, 3)) {
    const b = getBook(r.book);
    const lab = `${b.name} ${r.ch}${r.v1 != null ? ':' + r.v1 + (r.v2 > r.v1 ? '-' + r.v2 : '') : ''}`;
    if (cfg.cats.bible !== false) {
      const rows = (await biblePlain(ctx)).filter((x) => x.bid === r.book && x.c === r.ch);
      if (rows.length) out.push(`${b.name} ${r.ch} has ${rows.length} verses.`);
    }
    if (cfg.cats.fn !== false) {
      const notes = await loadFootnotes(r.book);
      let fn = 0, xr = 0, vs = new Set();
      for (const [key, arr] of Object.entries(notes)) {
        const [c, v] = key.split(':').map(Number);
        if (c !== r.ch || (r.v1 != null && (v < r.v1 || v > r.v2))) continue;
        for (const n of arr) { if ((n.t || '').trim()) { fn++; vs.add(v); } else if (n.r) xr++; }
      }
      out.push(`${lab} has ${fn} footnotes with commentary (on ${vs.size} different verses) and ${xr} further notes that are cross-references only.`);
    }
    if (m) {
      const list = await lsForChapter(r.book, r.ch);
      out.push(list.length ? `Life-study messages covering ${b.name} ${r.ch}: ${list.length}. ${list.slice(0, 12).map((x) => `${lsShort(m.books.find((y) => y.slug === x.slug)?.title || x.slug)} message ${x.n} ("${x.title}")`).join('; ')}.` : `No Life-study message is mapped to ${b.name} ${r.ch}.`);
    }
  }
  if (!st.refs.length) for (const id of st.books.slice(0, 2)) {
    const b = getBook(id);
    const bits = [`${b.name} has ${b.chapters} chapters`];
    if (cfg.cats.bible !== false) { const rows = (await biblePlain(ctx)).filter((x) => x.bid === id); bits.push(`${rows.length} verses`); }
    if (cfg.cats.fn !== false) { const notes = await loadFootnotes(id); let fn = 0; for (const arr of Object.values(notes)) for (const n of arr) if ((n.t || '').trim()) fn++; bits.push(`${fn} footnotes with commentary`); }
    const ls = lsOf(id); if (ls) bits.push(`${ls.nums.length} Life-study messages (${ls.title})`);
    out.push(bits.join(', ') + '.');
  }
  return out;
}
// One small extra call: the AI turns the question into search words and likely verse references. The app then searches
// with them and verifies every reference against its own text (a made-up reference simply finds nothing and is dropped).
const EXPAND = `You help search a Bible study app (Recovery Version Bible, its footnotes, and Life-study messages). Reply with JSON only, no other text:
{"kind":"list|count|recommend|explain","terms":[up to 12 single lowercase words, synonyms and related concepts likely to appear in the footnotes or messages],"refs":[up to 12 Bible verse references like "Matt. 28:19" that best answer the question, from your knowledge]}`;
// Busy/overloaded/network hiccups are common on the free tier: retry a few times with a short wait before giving up.
const TRANSIENT = new Set([429, 500, 502, 503, 504]);
const sleep = (ms, signal) => new Promise((ok, no) => { const t = setTimeout(ok, ms); signal?.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('Aborted', 'AbortError')); }, { once: true }); });
async function fetchRetry(url, init, tries = 3) {
  for (let i = 0; ; i++) {
    let res = null;
    try { res = await fetch(url, init); } catch (e) { if (e.name === 'AbortError' || i >= tries - 1) throw e; }
    if (res && (res.ok || !TRANSIENT.has(res.status) || i >= tries - 1)) return res;
    await sleep(800 * (i + 1) * (i + 1), init.signal);
  }
}
async function complete(system, user, signal, maxTokens = 400) {
  const key = getKey(), model = modelOf();
  let res;
  if (cfg.provider === 'gemini') {
    res = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: maxTokens, responseMimeType: 'application/json' } }) });
  } else if (cfg.provider === 'anthropic') {
    res = await fetchRetry('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }) });
  } else {
    res = await fetchRetry('https://api.openai.com/v1/chat/completions', { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
  }
  if (!res.ok) { const e = new Error('expand ' + res.status); e.status = res.status; throw e; }
  const j = await res.json();
  return cfg.provider === 'gemini' ? (j.candidates?.[0]?.content?.parts || []).map((x) => x.text || '').join('') : cfg.provider === 'anthropic' ? (j.content || []).map((x) => x.text || '').join('') : j.choices?.[0]?.message?.content || '';
}
const BROAD = `You help search a Bible study app (Recovery Version Bible, footnotes, Life-study messages) for a broad or doctrinal question. A first search found little. Reply with JSON only: {"terms":[up to 14 single lowercase words: synonyms, the doctrine's own vocabulary, and nearby concepts, e.g. for "contradictions" think harmony, unity, inspired, God-breathed, discrepancy, apparent, reconcile, word, revelation],"refs":[up to 10 Bible references like "2 Tim. 3:16" that speak most directly to the subject]}`;
// "Then what?", "go on a little further": a continuation of the previous answer, not a new topic
const isCont = (q) => q.split(/\s+/).length <= 18 && /\b(then what|what (?:happens |comes |did \w+ do )?next|go on|go further|a (?:little|bit) further|continue|keep going|after that|and then|what else|tell me more|more about (?:it|that|this))\b/i.test(q);
async function expand(q, history, signal) {
  const prev = (q.split(/\s+/).length <= 6 || isCont(q)) && !looksLikeAction(q) ? [...history].reverse().find((x) => x.role === 'user') : null;
  const raw = await complete(EXPAND, (prev ? `Earlier question: ${prev.text}\n` : '') + `Question: ${q}`, signal);
  const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  return { kind: String(j.kind || ''), terms: (Array.isArray(j.terms) ? j.terms : []).map(String), refs: (Array.isArray(j.refs) ? j.refs : []).map(String).slice(0, 14) };
}
// Follow the footnote cross-references of the main verses, the way a reader would, and bring those verses along.
async function trail(ctx, st, src) {
  if (cfg.cats.bible === false || cfg.cats.fn === false) return [];
  const rows = await biblePlain(ctx);
  const have = new Set(src.map((x) => x.id));
  const out = [];
  for (const x of (st.hitVerses || []).slice(0, 6)) {
    const notes = (await loadFootnotes(x.book))[`${x.ch}:${x.v}`] || [];
    for (const n of notes) {
      for (const m of String(n.r || '').matchAll(/data-r="([1-3A-Za-z]{3})\.(\d+)\.(\d+)"/g)) {
        const [, bid, c, v] = m;
        if (!getBook(bid) || have.has(`V:${bid}.${c}.${v}`)) continue;
        const row = rows.find((y) => y.bid === bid && y.c === +c && y.v === +v);
        if (!row) continue;
        have.add(`V:${bid}.${c}.${v}`);
        out.push({ id: `V:${bid}.${c}.${v}`, kind: 'V', book: bid, ch: +c, v: +v, label: `${getBook(bid).name} ${c}:${v} (cross-reference from ${x.label})`, text: row.p });
        if (out.length >= 12) return out;
      }
    }
  }
  return out;
}
// "Compare A and B", "How do A and B differ?", "A vs B" -> the two sides as typed, or null
function compareSides(q) {
  if (!/\b(compare|comparing|comparison|contrast|differ(?:s|ent|ence|ences)?|difference|versus|vs\.?|similar(?:ities|ity)?)\b/i.test(q)) return null;
  const t = q.replace(/[?.!]+$/g, '').replace(/^\s*(?:please\s+)?(?:can you\s+)?/i, '');
  const m = /\b(?:compare|contrast|comparing)\s+(.+?)\s+(?:and|with|to|versus|vs\.?|&)\s+(.+)$/i.exec(t)
    || /\b(?:difference|differences|similarities)\s+between\s+(.+?)\s+(?:and|&)\s+(.+)$/i.exec(t)
    || /\b(?:how|what)\b.*?\b(?:do|does|is|are)\s+(.+?)\s+(?:and|vs\.?|versus|&)\s+(.+?)\s+(?:differ|compare|contrast|relate)/i.exec(t)
    || /^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i.exec(t);
  if (!m) return null;
  const clean = (x) => x.replace(/^\s*(?:the|how|does|do)\s+/i, '').replace(/['’]s\b/g, '').replace(/\s+(?:lives?|stories|story|accounts?)\s*$/i, '').trim();
  const a = clean(m[1]), b = clean(m[2]);
  return a && b ? [a, b] : null;
}
async function gather(ctx, q, history, signal) {
  const bh = bookHints(q);
  let terms = termsOf(bh.rest);
  if (terms.length < 2 && q.split(/\s+/).length <= 6 && !looksLikeAction(q)) { const prev = [...history].reverse().find((x) => x.role === 'user'); if (prev) terms = [...new Set([...terms, ...termsOf(prev.text)])].slice(0, 8); }
  const here = ctx.here();
  const st = { refs: mentioned(q, here.ls ? null : here), here, books: bh.ids, hitVerses: [], proposed: [], kind: '' };
  if (isCont(q) && !st.refs.length && !looksLikeAction(q)) {
    const pu = [...history].reverse().find((x) => x.role === 'user'), pa = [...history].reverse().find((x) => x.role === 'assistant');
    if (pu) terms = [...new Set([...terms, ...termsOf(pu.text)])].slice(0, 10);
    if (pa) for (const m of mentioned(pa.text)) if (m.v1 != null) st.proposed.push(m);
  }
  let note = '';
  try { const ex = await lsAsk(q, here); if (ex.length && cfg.cats.ls !== false) { st.exact = ex; st.mode = 'lsx'; st.refs = []; st.books = []; } } catch { /* optional */ }
  const vague = !st.refs.length && !bh.ids.length && terms.length <= 1 && /\b(this|it|that|here|verse|passage|mean|explain|these)\b/i.test(q);
  if (vague && !here.ls) st.refs.push({ book: here.book, ch: here.ch, v1: null, v2: null });
  if (vague && here.ls) st.pinLs = here.ls;
  if (here.ls && /\b(this|that)\s+(message|chapter|study|lesson)\b/i.test(q)) st.pinLs = here.ls;
  if (/\b(study|walk me through|go through|break down)\b/i.test(q) && st.refs.some((r) => r.v1 == null)) st.mode = 'study';
  const sides = compareSides(q);
  if (sides && !looksLikeAction(q) && !/\b(highlight|quiz)\b/i.test(q)) st.mode = 'compare';
  // "Show what I highlighted in John, grouped by theme": only the person's own highlighted verses are used
  if (cfg.cats.me !== false && wantsHlReview(q) && !looksLikeAction(q)) {
    const ids = [...new Set([...st.refs.map((r) => r.book), ...st.books])];
    const hs = highlightSources(ids.length ? ids : here.ls ? [] : [here.book], await biblePlain(ctx));
    const out = hs.slice(0, 80);
    out.facts = [hs.length ? `The person has ${hs.length} highlighted verse${hs.length > 1 ? 's' : ''} in ${ids.length ? ids.map((b) => getBook(b).name).join(', ') : 'this book'}${hs.length > 80 ? ' (the first 80 are shown)' : ''}. These are ALL their highlights there.` : `The person has no highlighted verses in ${ids.length ? ids.map((b) => getBook(b).name).join(', ') : 'this book'}.`];
    out.note = ''; out.mode = 'hlr';
    return out;
  }
  const counting = !st.exact && /\b(how many|number of|count)\b/i.test(q) && st.refs.length;
  if (!counting && !st.exact) {
    try {
      const x = await expand(q, history, signal);
      st.kind = x.kind;
      terms = [...new Set([...terms, ...x.terms.flatMap((t) => termsOf(t))])].slice(0, 16);
      for (const r of x.refs) for (const m of mentioned(r)) if (m.v1 != null) st.proposed.push(m);
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      note = e.status === 429 ? 'The AI’s free limit was reached (even after retrying), so I used a quicker on-device search.' : 'The AI search step was busy (I tried a few times), so I used a quicker on-device search.';
    }
  }
  if (!st.exact) try { terms = [...new Set([...terms, ...(await related(terms))])].slice(0, 24); } catch { /* optional */ }
  let src = [];
  const retrieveAll = async (tm) => {
    const out = [];
    for (const c of CATS) {
      if (!c.wired || cfg.cats[c.id] === false || !RETRIEVE[c.id]) continue;
      if (st.exact && c.id !== 'ls') continue;
      try { out.push(...(await RETRIEVE[c.id](ctx, q, tm, st))); } catch (e) { /* a category that fails is simply left out */ }
    }
    return out;
  };
  src = await retrieveAll(terms);
  // Comparing two things that are not typed as references (two people, two themes): search each side on its own and merge
  if (st.mode === 'compare' && st.refs.length < 2 && sides) {
    for (const side of sides) {
      let t = termsOf(side.replace(/['’]s\b/g, '').replace(/\b(lives?|story|stories|accounts?)\b/gi, ' '));
      if (!t.length) continue;
      try { t = [...new Set([...t, ...(await related(t, 6))])].slice(0, 14); } catch { /* optional */ }
      st.books = st.books.length ? st.books : [];
      const more = await retrieveAll(t), have = new Set(src.map((x) => x.id));
      for (const x of more) if (!have.has(x.id)) { src.push(x); have.add(x.id); }
    }
  }
  // Thin on footnotes and Life-study (typical for broad doctrinal questions): search again with wider words.
  const deep = src.filter((x) => x.kind === 'F' || x.kind === 'L').length;
  const verses = src.filter((x) => x.kind === 'V').length;
  if (!st.exact && !counting && !looksLikeAction(q) && !st.refs.length && (deep < 3 || verses < 3)) {
    try {
      const raw = await complete(BROAD, `Question: ${q}\nWords already tried: ${terms.join(', ')}`, signal);
      const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
      for (const r of (Array.isArray(j.refs) ? j.refs : []).map(String).slice(0, 12)) for (const m of mentioned(r)) if (m.v1 != null) st.proposed.push(m);
      const wider = [...new Set([...terms, ...(Array.isArray(j.terms) ? j.terms : []).flatMap((t) => termsOf(String(t)))])].slice(0, 30);
      let more = wider; try { more = [...new Set([...wider, ...(await related(wider))])].slice(0, 40); } catch { /* optional */ }
      const again = await retrieveAll(more);
      const have = new Set(src.map((x) => x.id));
      for (const x of again) if (!have.has(x.id)) { src.push(x); have.add(x.id); }
    } catch (e) { if (e.name === 'AbortError') throw e; }
  }
  if (st.exact) {
    src.facts = [`The person asked about these exact Life-study messages: ${st.exact.map((x) => `${lsShort(x.book.title)} message ${x.n} ("${x.book.titles[x.n] || ''}")`).join('; ')}. Their full text is in the material below${st.exactMissing ? `, EXCEPT ${st.exactMissing} that could not be loaded (say so plainly)` : ''}.`];
    src.note = note; src.mode = 'lsx';
    return src;
  }
  try { src.push(...(await trail(ctx, st, src))); } catch { /* optional */ }
  try { src.facts = await facts(ctx, st); } catch { src.facts = []; }
  if (st.mode === 'compare' && sides) src.facts.push(`The two things being compared: "${sides[0]}" and "${sides[1]}".`);
  if (cfg.cats.me !== false) {
    try { src.facts.push(...(await myFacts(q, st, here, () => biblePlain(ctx)))); } catch { /* optional */ }
    try { if (st.refs.length || st.books.length) src.push(...(await summaryFor([...st.refs.map((r) => r.book), ...st.books]))); } catch { /* optional */ }
  }
  src.note = note; src.mode = st.mode || '';
  return src;
}
const SYSTEM = `You are the study assistant inside a Bible reading app. In this chat you only answer questions: you cannot change anything in the app, so never say you are marking, adding, opening, playing or saving something. Earlier turns are history only: answer ONLY the latest question, and do not bring up earlier topics unless asked. Answer ONLY from the MATERIAL the app gives you with each question (Bible verses, Recovery Version footnotes, and Life-study messages). Do not use outside knowledge, and do not guess.
- Never refuse, and never write "I cannot answer", "the material does not contain" or anything like it. For any broad or doctrinal question (for example "Are there contradictions in the Bible?"): (1) list the most relevant verses from the material, each as its reference with one plain line on why it fits; (2) then say what any footnotes [F:…] and Life-study messages [L:…] in the material say about the subject, in plain words, citing each; (3) never fill gaps from your own ideas. Only if no footnote or message in the material speaks to it, say in one short sentence that the app's footnotes and Life-study don't address it directly, then still list the closest verses. If there are no verses either, say so plainly and suggest one or two ways to ask it differently.
- For a request for a number of verses, give as many as the material supports (up to that number), each as the reference with one plain line on why it fits. For "which messages should I read", recommend 3 to 6 distinct Life-study messages from the material, each with its title, a one-line reason to read it, and its [L:…] id.
- Cite every claim with the source ids in square brackets exactly as they appear in the material, for example [V:Jhn.1.1] or [F:Jhn.1.1:1a] or [L:john/3]. Never invent ids.
- The FACTS block, when present, holds exact numbers computed by the app (counts of verses, footnotes, messages). For any question about a count or which messages cover a passage, answer directly from FACTS, stating the numbers exactly as given; never say you could not find them and never count from the snippets yourself.
- Facts about the person's own reading (progress, plans, streak, highlights) are exact and come from their phone: state them plainly, warmly, and never invent any that are not listed. If a fact they ask about is not listed, say you don't have it. You are never given their notes or prayers.
- When the material has verses [V:…] or footnotes [F:…] or a chapter overview [C:…], use them and cite them, alongside any Life-study message; do not answer from Life-study alone.
- Shape the answer to the question: a plain list for "which verses" (reference, then one line why); for a comparison of two things, a small table written with | bars (a header row, a --- row, then rows); a short explanation otherwise.
- Write the way a warm, patient friend would explain it to someone new: everyday words, short sentences, no jargon or church-speak without a quick plain explanation. Short paragraphs (2-3 sentences). Keep it grounded in the material; simplify the wording, not the meaning.
- When you mention a verse, write its reference in the sentence itself, like Eph. 4:3 or Romans 1:16, so it can be tapped. Also add the source id in brackets. Cite a chapter overview [C:…] at most once.
- No headings.
- End every answer with one last line in exactly this form: FOLLOWUPS: first short question | second short question (two concrete questions the person could ask next that the app could answer).`;
const asMaterial = (src) => (src.facts?.length ? `FACTS (computed by the app; lines about "you", plans, progress and highlights come from this phone):\n${src.facts.map((f) => '- ' + f).join('\n')}\n\n` : '') + (src.length ? src.map((s) => `[${s.id}] ${s.label}${s.title ? ` — "${s.title}"` : ''}${s.pn ? ` (paragraph ${s.pn})` : ''}${s.word ? ` (on "${s.word}")` : ''}\n${s.text}`).join('\n\n') : '(nothing matching was found in the app)');

// ---------- Provider calls (straight from the browser) ----------
async function* sse(res) {
  const rd = res.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
      const block = buf.slice(0, i); buf = buf.slice(i).replace(/^\r?\n\r?\n/, '');
      const data = block.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('\n');
      if (data && data !== '[DONE]') { try { yield JSON.parse(data); } catch {} }
    }
  }
}
async function* stream(messages, signal) {
  const key = getKey(), model = modelOf();
  let res;
  if (cfg.provider === 'gemini') {
    res = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: 1500 } }),
    });
  } else if (cfg.provider === 'anthropic') {
    res = await fetchRetry('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model, max_tokens: 1500, system: SYSTEM, messages, stream: true }),
    });
  } else {
    res = await fetchRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, stream: true, messages: [{ role: 'system', content: SYSTEM }, ...messages] }),
    });
  }
  if (!res.ok) {
    let msg = '';
    try { const j = await res.json(); msg = j.error?.message || ''; } catch {}
    const why = res.status === 401 || res.status === 403 || (res.status === 400 && /api key/i.test(msg)) ? 'The key was not accepted.' : res.status === 429 ? 'Too many requests, or the account is out of credit.' : `The request failed (${res.status}).`;
    throw new Error(msg ? `${why} ${msg}` : why);
  }
  for await (const ev of sse(res)) {
    if (cfg.provider === 'gemini') {
      const t = (ev.candidates?.[0]?.content?.parts || []).map((x) => x.text || '').join('');
      if (t) yield t;
      else if (ev.error) throw new Error(ev.error.message || 'The request failed.');
    } else if (cfg.provider === 'anthropic') {
      if (ev.type === 'content_block_delta' && ev.delta?.text) yield ev.delta.text;
      else if (ev.type === 'error') throw new Error(ev.error?.message || 'The request failed.');
    } else {
      const t = ev.choices?.[0]?.delta?.content;
      if (t) yield t;
    }
  }
}

// ---------- The screen ----------
let ctx, panel, body, input, sendBtn, conv = [], busy = null, curId = null, curStart = null;
// ---------- Past sessions (text only, on this device, in the backup) ----------
const MAX_SESSIONS = 50, MAX_BYTES = 1000000;
const slimSrc = (m) => {
  const ids = new Set([...String(m.text || '').matchAll(/\[([A-Z]:[^\]]+)\]/g)].flatMap((x) => x[1].split(/[,;\s]+/)));
  return (m.src || []).filter((x) => ids.has(x.id)).map((x) => ({ id: x.id, kind: x.kind, book: x.book, ch: x.ch, v: x.v, slug: x.slug, n: x.n, label: x.label, title: x.title, text: clip(x.text || '', 400) }));
};
function saveSession() {
  const msgs = conv.filter((m) => !m.err || m.role === 'user').map((m) => (m.role === 'user' ? { role: 'user', text: m.text } : { role: 'assistant', text: m.text || '', q: m.q, id: m.id, note: m.note, plan: m.plan || undefined, quiz: m.quiz || undefined, quizSetup: m.quizSetup || undefined, src: slimSrc(m), card: m.card ? { lines: m.card.lines, verses: m.card.verses, portions: m.card.portions } : undefined }));
  if (!msgs.some((m) => m.role === 'user')) return;
  const all = getStore('chats');
  if (!curId) { curId = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); curStart = new Date().toISOString(); }
  const first = msgs.find((m) => m.role === 'user').text;
  all[curId] = { id: curId, t: curStart, at: new Date().toISOString(), title: first.length > 60 ? first.slice(0, 58).trimEnd() + '…' : first, msgs };
  const order = () => Object.values(all).sort((a, b) => (a.at < b.at ? 1 : -1));
  let list = order();
  while (list.length > MAX_SESSIONS || (list.length > 1 && JSON.stringify(all).length > MAX_BYTES)) { delete all[list.pop().id]; }
  saveStore('chats');
}
function openSession(sv) {
  if (busy) busy.abort();
  curId = sv.id; curStart = sv.t;
  // old action cards keep their text only: no buttons and no Undo, so a stale tap can't change newer data
  conv = sv.msgs.map((m) => ({ ...m, card: m.card ? { ...m.card, buttons: [], undo: [] } : undefined }));
  renderChat();
}
function newSession() { if (busy) busy.abort(); conv = []; curId = null; curStart = null; renderChat(); }
const dateOf = (iso) => { const d = new Date(iso), n = new Date(); return d.toLocaleDateString(undefined, d.getFullYear() === n.getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }); };
function tapFx(el) { el.classList.remove('tapfx'); void el.offsetWidth; el.classList.add('tapfx'); }
function pastRow(after) {
  const all = getStore('chats');
  const list = Object.values(all).sort((a, b) => (a.at < b.at ? 1 : -1));
  if (!list.length) return null;
  const row = h('div', 'chat-past');
  for (const sv of list) {
    const pill = h('div', 'chat-sess');
    const open = h('button', 'chat-sess-t', `<span>${esc(sv.title)}</span><i>${esc(dateOf(sv.at))}</i>`);
    open.onclick = () => { openSession(sv); after?.(); };
    const del = h('button', 'chat-sess-x', '×');
    del.setAttribute('aria-label', 'Delete this chat');
    del.onclick = () => {
      const keep = JSON.parse(JSON.stringify(sv));
      delete all[sv.id]; saveStore('chats'); pill.remove(); if (!row.children.length) row.remove();
      ctx.toast('Chat deleted', { label: 'Undo', fn: () => { all[keep.id] = keep; saveStore('chats'); if (!conv.length) renderChat(); } });
    };
    pill.append(open, del); row.append(pill);
  }
  return row;
}
function format(text, src) {
  text = fixCites(splitFollow(text).body);
  const byId = new Map(src.map((s) => [s.id, s]));
  const chip = (id) => {
    const s = byId.get(id);
    return s ? `<button class="chat-cite" data-id="${esc(id)}">${esc(s.kind === 'L' ? s.label.replace(/ · Message /, ' · msg ') : s.kind === 'C' ? `${getBook(s.book).name} ${s.ch} overview` : s.label)}</button>` : '';
  };
  const CITE = /\[([A-Z]:[^\]]*)\]/g;
  const inline = (t) => {
    // plain Bible references the AI writes ("Eph. 4:3") become the same tappable links as in the Bible tab; chips are added after
    const e = esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    let out = '', at = 0;
    for (const m of e.matchAll(CITE)) {
      out += linkRefs(e.slice(at, m.index), ctx.currentPos().book) + m[1].split(/[,;\s]+/).filter((x) => /^[A-Z]:/.test(x)).map(chip).join(' ');
      at = m.index + m[0].length;
    }
    return out + linkRefs(e.slice(at), ctx.currentPos().book);
  };
  const out = [];
  let list = null;
  const lines = text.split('\n');
  for (let li0 = 0; li0 < lines.length; li0++) {
    const line = lines[li0];
    if (/^\s*\|.*\|\s*$/.test(line)) {
      const tbl = [];
      while (li0 < lines.length && /^\s*\|.*\|\s*$/.test(lines[li0])) { tbl.push(lines[li0]); li0++; }
      li0--;
      list = null;
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const rowsT = tbl.filter((l) => !/^\s*\|?\s*:?-{2,}/.test(l)).map(cells);
      out.push({ table: rowsT });
      continue;
    }
    const li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)/.exec(line);
    if (li) { if (!list) { list = []; out.push(list); } list.push(li[1]); continue; }
    list = null;
    if (line.trim()) out.push(line.trim());
  }
  return out.map((x) => (x.table ? `<div class="chat-tbl"><table>${x.table.map((r, i) => `<tr>${r.map((c) => `<${i ? 'td' : 'th'}>${inline(c)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table></div>` : Array.isArray(x) ? `<ul>${x.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` : `<p>${inline(x)}</p>`)).join('');
}
// Clean text for Copy / Share: citation tags become readable references, no follow-up line, no markdown marks.
function plainAnswer(m) {
  const byId = new Map((m.src || []).map((x) => [x.id, x]));
  const name = (x) => (x.kind === 'L' ? x.label.replace(' · Message ', ', Message ') : x.kind === 'C' ? `${getBook(x.book).name} ${x.ch} overview` : x.label.replace(/ \(cross-reference.*$/, ''));
  let t = fixCites(splitFollow(m.text).body);
  t = t.replace(/(.{0,50})\[([A-Z]:[^\]]*)\]/g, (all, before, ids) => {
    const names = ids.split(/[,;\s]+/).filter((x) => /^[A-Z]:/.test(x)).map((id) => byId.get(id)).filter(Boolean).map(name).filter((n) => !before.includes(n));
    return before.replace(/\s+$/, '') + (names.length ? ` (${names.join('; ')})` : '');
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/^[ \t]*[-*•][ \t]+/gm, '• ').replace(/^[ \t]*\|?[ \t]*:?-{2,}[-|: \t]*$/gm, '').replace(/^[ \t]*\|(.*)\|[ \t]*$/gm, (_, r) => r.split('|').map((c) => c.trim()).join(' — '));
  return t.replace(/ {2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}
function openCite(s) {
  if (s.kind === 'V') ctx.peekVerse(s.book, s.ch, s.v);
  else if (s.kind === 'C') ctx.peekContext(s.book, s.ch);
  else if (s.kind === 'L') ctx.peekMessage(s.slug, s.n);
  else if (s.kind === 'S' || s.kind === 'O') ctx.openPeek(h('div', 'peek-verses', `<div class="peek-kicker">${esc(s.label)}</div><p class="peek-verse">${esc(s.text).replace(/\n/g, '<br>')}</p>`), h('div', 'peek-foot'));
  else {
    const box = h('div', 'peek-verses');
    box.append(h('div', 'peek-kicker', esc(s.label)), h('p', 'peek-verse', esc(s.text)));
    const foot = h('div', 'peek-foot');
    const go = h('button', 'peek-go', 'Go to verse');
    go.onclick = () => { ctx.closePeek(); ctx.goVerse(s.book, s.ch, s.v); };
    foot.append(go);
    ctx.openPeek(box, foot);
  }
}
function cardEl(m) {
  const c = m.card, box = h('div', 'chat-card');
  if (c.verses || c.portions) box.append(h('div', 'chat-card-h', `${c.undone ? 'Undone. ' : ''}${[c.verses && `${c.verses} verse${c.verses > 1 ? 's' : ''}`, c.portions && `${c.portions} Life-study portion${c.portions > 1 ? 's' : ''}`].filter(Boolean).join(' and ')} ${c.undone ? 'removed' : 'added'}`));
  for (const l of c.lines) box.append(h('div', 'chat-card-l', l));
  const row = h('div', 'chat-card-b');
  for (const b of c.buttons) { const x = h('button', 'pill solid', esc(b.label)); x.onclick = async () => { x.disabled = true; try { await b.run(); } catch { /* shown by the app */ } x.disabled = false; if (b.once) { c.buttons = c.buttons.filter((y) => y !== b); paint(m); } }; row.append(x); }
  if (c.undo.length && !c.undone) { const u = h('button', 'pill', 'Undo'); u.onclick = () => { [...c.undo].reverse().forEach((f) => { try { f(); } catch { /* */ } }); c.undone = true; paint(m); }; row.append(u); }
  if (row.children.length) box.append(row);
  return box;
}
const busy_for = (m) => !!busy && conv[conv.length - 1] === m;
function paint(last) {
  const empty = $('.chat-empty', body);
  if (empty) empty.remove();
  if (!conv.length) { body.append(emptyState()); return; }
  for (const m of [...(last ? [last] : conv)]) {
    if (!m.el) { m.el = h('div', 'chat-msg ' + m.role); body.append(m.el); }
    if (m.role === 'user') {
      m.el.textContent = m.text;
      const cp = h('button', 'chat-ucopy', '<svg viewBox="0 0 24 24"><path d="M9 9h10v11H9zM15 9V5H5v11h4"/></svg>');
      cp.setAttribute('aria-label', 'Copy prompt');
      cp.onclick = async () => { try { await navigator.clipboard.writeText(m.text); ctx.toast('Copied'); } catch { ctx.toast('Could not copy'); } };
      m.el.append(cp);
    }
    else {
      const fu = splitFollow(m.text).qs;
      m.el.innerHTML = m.err ? `<p class="chat-err">${esc(m.err)}</p>` : m.text ? format(m.text, m.src || []) : '<span class="chat-dots"><i></i><i></i><i></i></span>';
      if (m.err && m.err !== 'Stopped.' && !busy_for(m) && m.q) {
        const rb = h('button', 'chat-retry', '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>');
        rb.setAttribute('aria-label', 'Try again');
        rb.onclick = () => retry(m);
        m.el.append(rb);
      }
      if (m.text && !m.err && m.id && !busy_for(m)) {
        const fb = getStore('chatfb');
        const bar = h('div', 'chat-fb');
        const mk = (v, label, path) => {
          const b = h('button', fb[m.id]?.v === v ? 'on' : '', `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`);
          b.setAttribute('aria-label', label);
          b.onclick = () => {
            if (fb[m.id]?.v === v) delete fb[m.id];
            else fb[m.id] = { q: m.q, a: clip(splitFollow(m.text).body.trim(), 600), v, at: new Date().toISOString() };
            saveStore('chatfb');
            bar.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
            if (fb[m.id]) b.classList.add('on');
          };
          return b;
        };
        bar.append(mk(1, 'Good answer', 'M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.7 9H19a1.8 1.8 0 0 1 1.8 2.1l-1.3 7A2 2 0 0 1 17.5 20H7'), mk(-1, 'Poor answer', 'M7 13V4H4v9zM7 13l4 7c1.5 0 2.5-1 2.2-2.6L12.7 15H19a1.8 1.8 0 0 0 1.8-2.1l-1.3-7A2 2 0 0 0 17.5 4H7'));
        const act = (label, path, fn) => { const b = h('button', '', `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`); b.setAttribute('aria-label', label); b.onclick = fn; return b; };
        bar.append(
          act('Copy answer', 'M9 9h10v11H9zM15 9V5H5v11h4', async () => { try { await navigator.clipboard.writeText(plainAnswer(m)); ctx.toast('Copied'); } catch { ctx.toast('Could not copy'); } }),
          act('Share answer', 'M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v7h14v-7', () => ctx.share(plainAnswer(m), 'Copied')));
        m.el.append(bar);
      }
      if (m.quiz?.choices?.length && !m.quiz.done && !m.err && !busy_for(m) && m === [...conv].reverse().find((x) => x.role === 'assistant')) {
        const row = h('div', 'chat-choices');
        m.quiz.choices.forEach((c, i) => {
          const b = h('button', '', `<span class="ch-l">${'ABCD'[i]}</span><span class="ch-t">${esc(c)}</span>`);
          b.style.setProperty('--d', i * 45 + 'ms');
          b.onclick = () => {
            if (row.classList.contains('picked')) return;
            row.classList.add('picked'); b.classList.add('pick');
            tapFx(b);
            setTimeout(() => send(`${'ABCD'[i]}. ${c}`), 260);
          };
          row.append(b);
        });
        m.el.append(row);
      }
      if (m.card && !m.err) m.el.append(cardEl(m));
      if (m.note && !m.err) m.el.append(h('div', 'chat-note', esc(m.note)));
      if (fu.length && !busy_for(m) && m === [...conv].reverse().find((x) => x.role === 'assistant')) {
        const row = h('div', 'chat-follow');
        for (const qx of fu) { const b = h('button', '', esc(qx)); b.onclick = () => { input.value = qx; send(); }; row.append(b); }
        m.el.append(row);
      }
      m.el.querySelectorAll('.chat-cite').forEach((b) => { b.onclick = () => { const s = (m.src || []).find((x) => x.id === b.dataset.id); if (s) openCite(s); }; });
    }
  }
}
function emptyState() {
  const hasKey = !!getKey();
  const e = h('div', 'chat-empty');
  if (!hasKey) {
    e.append(h('p', '', 'Add your API key to start chatting.'));
    const b = h('button', 'pill solid', 'Open Settings');
    b.onclick = () => ctx.goPage('settings');
    e.append(b);
  } else {
    e.append(h('p', '', 'Ask about the Bible, its footnotes, or the Life-studies.'));
    const h0 = ctx.here();
    if (!h0.ls) {
      const b = h('button', 'pill solid', `Study ${esc(getBook(h0.book).name)} ${h0.ch}`);
      b.onclick = () => { input.value = `Study ${getBook(h0.book).name} ${h0.ch}`; send(); };
      e.append(b);
    }
    const pr = pastRow(); if (pr) e.append(pr);
  }
  return e;
}
let stick = true;
const scrollEnd = (force) => { if (force) stick = true; if (stick) body.scrollTop = body.scrollHeight; };
const LSX = `FORMAT: the person named specific Life-study messages, and the MATERIAL holds each one in FULL (its title, outline headings marked ##, and numbered paragraphs (¶n)). Read it and answer from it only; never answer from other passages or from memory. This one ignores the "no headings" and "do not answer from Life-study alone" rules above. Use exactly this layout, with each bold label on its own line:
**Overview** — one plain sentence on what the named message(s) are about together.
Then for EACH message, in number order: a line "**Message N: its title**" and 3-6 bullets of its main points, following the message's own outline headings in order (each bullet: the point in plain words, a short detail from the paragraphs, and the cite [L:slug/n]). Mention the key Bible passages it discusses when the paragraphs name them.
Then, only if the person asked a side question (for example "what was Jacob's trick?"): **Your question** — answer it directly in 2-5 sentences from the paragraphs that speak to it, citing [L:slug/n]; if the named messages do not address it, say so in one plain sentence and say which part they do cover instead.
If the FACTS say some message could not be loaded, say so plainly instead of guessing its content. Do not drift to other people or topics the messages do not cover.\n\n`;
const modeLine = (m) => (m === 'lsx' ? LSX : m === 'compare' ? 'FORMAT: this is a comparison of two things. First one plain sentence saying what is compared. Then a small table written with | bars: a header row (blank first cell, then the two sides), a --- row, then 4-6 rows each starting with a short label (for example Who, Key events, Where, Main lesson, Footnote or Life-study insight), with a short phrase in each cell and its source id in brackets like [V:Gen.22.2]. Then two short sentences: the biggest difference, and what they share. Use only the material for both sides; if the material has little on one side, say so plainly in that cell instead of guessing.\n\n' : m === 'hlr' ? 'FORMAT: the person asked to review their own highlighted verses. The material holds ALL of their highlights in the book, each marked highlighted. Group them into 3-6 themes you find in the verses themselves. For each theme: a bold theme name, one plain sentence on what ties the verses together, then a bullet per verse: its reference, a few words of its content, and its id in brackets like [V:Jhn.3.16]. Every highlighted verse goes in exactly one theme (use "Other" if needed). Use only the verses in the material; do not add verses they did not highlight. If there are none, say so kindly and tell them how to highlight a verse (hold a verse and choose Highlight).\n\n' : m === 'study' ? 'FORMAT: this is a "study this chapter" request. Use exactly these short parts, each starting with a bold label: **In a nutshell** (2 sentences), **How it flows** (the outline in plain words, 3-6 short bullets), **Key verses** (3-5 verses, each as its reference plus one plain line), **Life-study to read** (2-3 messages with a one-line reason each, with their [L:…] ids).\n\n' : '');
function hereLine() {
  const h0 = ctx.here();
  const bits = h0.ls ? [`the Life-study message ${h0.ls.slug} ${h0.ls.n}`] : [`${getBook(h0.book).name} chapter ${h0.ch}${h0.v ? `, near verse ${h0.v}` : ''}`];
  return `(The person was last reading ${bits[0]}. "This", "here" and "the chapter" refer to that unless they name something else.)\n\n`;
}
function retry(m) {
  if (busy) return;
  const i = conv.indexOf(m);
  if (i < 1 || conv[i - 1].role !== 'user') return;
  const q = conv[i - 1].text;
  conv[i - 1].el?.remove(); m.el?.remove();
  conv.splice(i - 1, 2);
  send(q);
}

// ---- Chapter quiz: one question at a time, the score kept by the app ----
const activeQuiz = () => { for (let i = conv.length - 1; i >= 0; i--) { const m = conv[i]; if (m.role === 'assistant' && !m.err && m.quiz) return m.quiz.done ? null : m.quiz; } return null; };
const pendingSetup = (cur) => { const m = [...conv].reverse().find((x) => x.role === 'assistant' && !x.err && x !== cur && x.text); return m?.quizSetup || null; };
async function quizMaterial(book, ch) {
  const rows = (await biblePlain(ctx)).filter((x) => x.bid === book && x.c === ch);
  const src = rows.slice(0, 90).map((x) => ({ id: `V:${x.bid}.${x.c}.${x.v}`, kind: 'V', book, ch, v: x.v, label: `${getBook(book).name} ${ch}:${x.v}`, text: x.p }));
  const fn = await RETRIEVE.fn(ctx, '', [], { refs: [{ book, ch, v1: null, v2: null }], books: [], hitVerses: [], proposed: [], mode: 'compare' });
  return [...src, ...fn.filter((x) => x.book === book && x.ch === ch)];
}
// Returns true when the message was part of a quiz (am.text and am.quiz are set), false for an ordinary question.
async function quizTurn(q, am, signal) {
  let qz = activeQuiz();
  if (qz && STOP_RE.test(q)) {
    am.quiz = { ...qz, done: true };
    am.text = qz.asked ? `Okay, I stopped the quiz. You scored **${fmtScore(qz.score)} of ${qz.asked}**. Ask me to quiz you on any chapter whenever you like.` : 'Okay, I stopped the quiz.';
    return true;
  }
  const setup = pendingSetup(am);
  if (QUIZ_RE.test(q) || setup) {
    let su = setup && !QUIZ_RE.test(q) ? { ...setup } : null;
    if (!su) {
      const here = ctx.here();
      const r = mentioned(q, here.ls ? null : here)[0];
      if (!r) { am.text = 'Which chapter should I quiz you on? For example: “Quiz me on Genesis 22.”'; return true; }
      su = { book: r.book, ch: r.ch, ch2: quizEnd(q, r.ch, getBook(r.book).chapters), N: quizCount(q), style: parseStyle(q), broad: /\b(broad|big picture|themes?|meaning)\b/i.test(q) ? (/\b(mix|some|few)\b/i.test(q) ? 'some' : 'yes') : null };
    } else {
      if (STOP_RE.test(q)) { am.text = 'Okay, no quiz.'; return true; }
      if (!su.style) su.style = parseStyle(q);
      if (!su.style && q.split(/\s+/).length > 6) return false;
      if (!su.style) su.style = 'mix'; // already asked once: never ask twice // not an answer to the setup question: an ordinary question
    }
    if (!su.style) { am.quizSetup = su; am.text = `What kind of questions would you like on ${getBook(su.book).name} ${su.ch2 > su.ch ? su.ch + '–' + su.ch2 : su.ch}? **Multiple choice**, **open-ended**, **fill in the blank**, or **a mix**?`; return true; }
    su.broad = su.broad || 'some';
    if (false) { am.quizSetup = su; am.text = 'Should I mix in broader questions about the chapter’s themes and meaning, along with the specific details? Say **yes**, **some**, or **no** (details only).'; return true; }
    qz = { book: su.book, ch: su.ch, ch2: su.ch2 || su.ch, N: su.N, style: su.style, broad: su.broad, asked: 0, score: 0, qs: [], cur: '', ans: '' };
  } else if (!qz) return false;
  const start = !qz.cur;
  const lab = `${getBook(qz.book).name} ${qz.ch2 > qz.ch ? qz.ch + '–' + qz.ch2 : qz.ch}`;
  const chFor = (i) => qz.ch + (i % (qz.ch2 - qz.ch + 1)); // a range is walked chapter by chapter
  const need = [...new Set([qz.cur ? (qz.curCh || qz.ch) : null, chFor(start ? 0 : qz.asked + 1), chFor(qz.asked)].filter((x) => x != null))];
  const src = [];
  for (const c of need) src.push(...(await quizMaterial(qz.book, c)));
  if (!src.some((x) => x.kind === 'V')) { am.text = 'I couldn’t find that chapter’s text, so I can’t quiz you on it.'; return true; }
  const span = qz.ch2 - qz.ch + 1, perCh = Math.ceil(qz.N / span);
  const winFor = (i) => { const nv = src.filter((x) => x.kind === 'V' && x.ch === chFor(i)).length; const w = verseWindow(Math.floor(i / span), perCh, nv); return w && scopeFor(qz, i) !== 'broad' ? ` Focus on verses ${w[0]}-${w[1]} of that chapter (a different part of the chapter than the earlier questions).` : ''; };
  const kindLine = (i) => `Next question: type "${typeFor(qz, i)}", scope "${scopeFor(qz, i)}", drawn from ${getBook(qz.book).name} chapter ${chFor(i)} (the MATERIAL for it is included).${winFor(i)} It must ask about a different fact than every earlier question, not the same fact reworded.`;
  const mk = (extra) => `MATERIAL (the only source of facts):\n${asMaterial(src)}\n\nQUIZ on ${lab}. Total questions: ${qz.N}. Answered so far: ${qz.asked}.\n${start ? `Ask question 1. ${kindLine(0)}` : `Earlier questions and their answers (never ask these facts again, even reworded): ${qz.qs.map((x, i) => `${i + 1}. ${x} (answer: ${qz.as?.[i] || '?'})`).join(' ')}\nThe question now waiting for an answer: "${qz.cur}"${qz.choices?.length ? ` with choices ${qz.choices.map((c, i) => `${'ABCD'[i]}. ${c}`).join('; ')}` : ''} (intended answer: ${qz.ans || 'see the MATERIAL'})\nThe person's reply: "${q}"\n${qz.asked + 1 >= qz.N ? 'If the reply is an answer, judge it and set "question" to "". If it is not an answer (result "none"), repeat or hint on the same question.' : `Judge it (unless the reply is not an answer, then result "none" and keep the same question), then ask the next question. If you ask a NEW question: ${kindLine(qz.asked + 1)}`}`}${extra}`;
  const ask = async (extra) => {
    const raw = await complete(QUIZ_SYSTEM, mk(extra), signal, 700);
    try { return JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { throw new Error('The quiz answer didn’t come through. Tap the arrow to try again.'); }
  };
  let j = await ask('');
  { // a new question must not contain its own answer (broad questions are exempt): ask once more if it does
    const isNew = j.question && String(j.question).trim() && String(j.question).trim() !== qz.cur;
    const sc = scopeFor(qz, start ? 0 : qz.asked + 1);
    if (isNew && sc !== 'broad' && leaks(j.question, j.answer)) j = await ask('\n\nYour last question gave away its own answer. Write a different question that does not contain the answer.');
    const dup = () => isNew && isDup(j.question, j.answer, qz.qs, qz.as || []);
    if (dup()) j = await ask('\n\nYour last question repeats an earlier one (same fact, reworded). Write a question about a DIFFERENT fact or verse that is not covered by any earlier question.');
    if (dup()) throw new Error('I couldn’t make a fresh question just now. Tap the arrow to try again.');
    if (isNew && sc !== 'broad' && leaks(j.question, j.answer)) throw new Error('I couldn’t make a good question just now. Tap the arrow to try again.');
  }
  const res = start ? 'none' : String(j.result || 'none').toLowerCase();
  const fb = String(j.feedback || '').trim(), nq = String(j.question || '').trim();
  const next = { ...qz, qs: [...qz.qs], as: [...(qz.as || [])] };
  const graded = ['correct', 'partly', 'wrong', 'skip'].includes(res);
  if (graded) { next.asked++; next.score += res === 'correct' ? 1 : res === 'partly' ? 0.5 : 0; }
  const last = next.asked >= next.N;
  if (!last && !nq && !(res === 'none' && next.cur)) throw new Error('The quiz didn’t get a question. Tap the arrow to try again.');
  const parts = [];
  if (fb && !start) parts.push((res === 'correct' ? '✓ ' : res === 'partly' ? '◐ ' : res === 'wrong' ? '✗ ' : '') + fb);
  if (graded) parts.push(`Score: **${fmtScore(next.score)} of ${next.asked}**`);
  if (last) {
    next.done = true; next.choices = [];
    const pct = next.score / next.N;
    parts.push(`That’s the quiz on ${lab}: **${fmtScore(next.score)} of ${next.N}**. ${pct >= 0.8 ? 'Wonderful, you know this chapter well.' : pct >= 0.5 ? 'A good start. Reading the chapter once more will make it stick.' : 'Worth another look at the chapter, then try again.'} Say “quiz me on ${lab}” to go again.`);
  } else {
    const ch = Array.isArray(j.choices) ? j.choices.map((x) => String(x).trim()).filter(Boolean).slice(0, 4) : [];
    const useCh = nq && ch.length >= 3 && typeFor(next, next.asked) === 'mc' ? ch : [];
    if (nq && (start || graded)) { next.qs.push(nq.slice(0, 200)); next.as.push(String(j.answer || '').slice(0, 120)); next.cur = nq; next.choices = useCh; next.curCh = chFor(next.asked); next.ans = String(j.answer || '').slice(0, 300); }
    parts.push(`**Question ${next.asked + 1} of ${next.N}${qz.ch2 > qz.ch ? ` · ${getBook(qz.book).name} ${next.curCh}` : ''}:** ${next.cur}${start ? `\n\n(${STYLE_NAME[next.style]}. Type your answer. Say “hint”, “skip” or “stop quiz” any time.)` : ''}`);
  }
  am.quiz = next; am.src = src; am.text = parts.join('\n\n');
  return true;
}
// Voice mode wraps send(): when an answer lands it is read aloud, then the mic opens again
let voice = null;
async function send(again) {
  const n = conv.length;
  await sendText(again);
  if (voice?.on && conv.length > n) voice.answered(conv[conv.length - 1]);
}
async function sendText(again) {
  if (busy) { busy.abort(); return; }
  const q = (typeof again === 'string' ? again : input.value).trim().replace(/\b(?:live|life|lief|lifestudy)[\s-]*stud(?:y|ies)\b/gi, 'Life-study');
  if (!q || !getKey()) { if (!getKey()) { conv.length || paint(); } return; }
  if (typeof again !== 'string') { input.value = ''; autosize(); }
  // Memory that stays cheap on the free limit: the last 3 exchanges; older answers shortened, citations and follow-up lines dropped
  const hist = conv.filter((m) => !m.err && m.text).slice(-6).map((m) => ({ role: m.role, text: m.role === 'user' ? m.text : clip(splitFollow(m.text).body.replace(/\s*\[(?:[A-Z]:[^\]]+)\]/g, '').trim(), 700) }));
  const um = { role: 'user', text: q }, am = { role: 'assistant', text: '', src: [], q, id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) };
  conv.push(um, am);
  body.querySelectorAll('.chat-follow').forEach((x) => x.remove());
  $('.chat-empty', body)?.remove();
  paint(um); paint(am); scrollEnd(true);
  const ac = new AbortController();
  busy = ac; sendBtn.classList.add('stop'); sendBtn.setAttribute('aria-label', 'Stop');
  try {
    if (await quizTurn(q, am, ac.signal)) {
      busy = null; sendBtn.classList.remove('stop'); sendBtn.setAttribute('aria-label', 'Send');
      paint(am); scrollEnd(); saveSession(); return;
    }
    am.src = await gather(ctx, q, hist, ac.signal);
    am.note = am.src.note;
    if (ac.signal.aborted) throw new DOMException('x', 'AbortError');
    const inPlan = !!conv[conv.length - 3]?.plan; // answering a plan question
    if (cfg.cats.act !== false && (inPlan || looksLikeAction(q))) {
      let plan = null;
      try {
        const raw = await complete(ACTION_SYSTEM, `${hereLine()}Today is ${new Date().toISOString().slice(0, 10)}. Current settings: ${JSON.stringify(ctx.act.snapshot())}.\n\nMATERIAL:\n${asMaterial(am.src)}\n\n${inPlan || /plan/i.test(q) ? `CONVERSATION SO FAR:\n${conv.slice(0, -2).filter((m) => !m.err && m.text).slice(-16).map((m) => `${m.role === 'user' ? 'Person' : 'You'}: ${clip((m.role === 'user' ? m.text : m.plan ? m.text : splitFollow(m.text).body).trim(), 500)}`).join('\n')}\n\n` : ''}COMMAND: ${q}`, ac.signal, 1500);
        plan = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
        if (!Array.isArray(plan.actions)) plan.actions = [];
      } catch (e) { if (e.name === 'AbortError') throw e; plan = null; }
      const finish = () => { busy = null; sendBtn.classList.remove('stop'); sendBtn.setAttribute('aria-label', 'Send'); paint(am); scrollEnd(); saveSession(); };
      if (plan?.actions.length) {
        const res = await runActions(plan, { mentioned: (t) => mentioned(t, null), rows: () => biblePlain(ctx), duration: durationOf(q) }, ctx.act);
        if (res.lines.length || res.buttons.length) {
          // what is shown comes from what the app actually did, never from the AI's own words about it
          am.card = res; am.text = 'Here’s what happened:';
          const only = res.buttons.length === 1 && !res.buttons[0].once && !res.buttons[0].label.startsWith('▶') && res.undo.length === 0 && plan.actions.length === 1;
          if (only) { am.text = 'Opening it now.'; setTimeout(() => res.buttons[0].run(), 350); }
          finish(); return;
        }
      }
      if (plan && !plan.actions.length && String(plan.say || '').trim()) { if (plan.planning || inPlan) am.plan = true; am.text = String(plan.say).trim(); finish(); return; } // the AI is asking what it needs to know
      if (!plan || plan.actions.length) { // it was meant as a command but nothing could be carried out: say so honestly
        am.text = 'I couldn’t carry that out, so nothing was changed. Try saying it plainly, for example “Mark Life-study of Revelation message 12 as read” or “Open John 6”.';
        finish(); return;
      }
    }
    const msgs = [...hist.map((m) => ({ role: m.role, content: m.text })), { role: 'user', content: `${hereLine()}${modeLine(am.src.mode)}MATERIAL:\n${asMaterial(am.src)}\n\nQUESTION: ${q}${isCont(q) && hist.length ? '\n\n(This continues your previous answer: go on from where it stopped using the material, and do not repeat what you already said.)' : ''}\n\n(Format reminder: ${am.src.mode === 'lsx' ? 'use the bold-label layout described; ' : 'no headings; '}cite with ids like [V:Jhn.1.1]; the very last line must be exactly FOLLOWUPS: first question | second question)` }];
    // the API wants the turns to alternate, starting with the person
    const fixed = [];
    for (const m of msgs) { if (fixed.length && fixed[fixed.length - 1].role === m.role) fixed[fixed.length - 1].content += '\n\n' + m.content; else fixed.push(m); }
    while (fixed.length && fixed[0].role !== 'user') fixed.shift();
    for await (const t of stream(fixed, ac.signal)) { am.text += t; paint(am); scrollEnd(); }
    // Safety net: if the AI still brushed the question off, show the verses the app found instead.
    if (am.text && /\b(cannot|can't|can not|unable to) (answer|provide|find)|does not (contain|include|have)|not (contain|include) (any )?information/i.test(splitFollow(am.text).body) && !/\[[VFLCSO]:/.test(am.text)) {
      const vs = (am.src || []).filter((x) => x.kind === 'V').slice(0, 6);
      if (am.note) { am.text = 'The AI search didn’t go through just now, so I couldn’t find the right passages. Please ask again in a moment.'; paint(am); }
      else if (vs.length) {
        const fu = splitFollow(am.text).qs;
        am.text = 'The app has no passage that answers this head-on, but these verses are the closest it found:\n\n' + vs.map((x) => `- [${x.id}]`).join('\n') + (fu.length ? '\n\nFOLLOWUPS: ' + fu.join(' | ') : '');
        paint(am);
      }
    }
    if (!am.text) am.err = 'No answer came back.';
  } catch (e) {
    if (e.name === 'AbortError') { if (!am.text) am.err = 'Stopped.'; }
    else if (/high demand|overloaded|\(503\)|\(500\)|unavailable/i.test(e.message || '')) am.err = 'The AI service is busy right now. Tap the arrow to try again in a moment.';
    else am.err = e.message === 'Failed to fetch' ? 'Could not reach the provider. Check your connection.' : e.message || 'Something went wrong.';
  }
  busy = null; sendBtn.classList.remove('stop'); sendBtn.setAttribute('aria-label', 'Send');
  paint(am); scrollEnd();
  saveSession();
}
const autosize = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 130) + 'px'; $('#chat-clear').hidden = !input.value; };
export function renderChat() {
  body.replaceChildren();
  conv.forEach((m) => { m.el = null; });
  paint();
  scrollEnd(true);
}
export function initChat(c) {
  ctx = c;
  panel = $('#chat-panel');
  body = $('#chat-body');
  input = $('#chat-input');
  sendBtn = $('#chat-send');
  sendBtn.onclick = send;
  const mic = $('#chat-mic'), vnote = h('div', 'chat-vnote'); vnote.hidden = true;
  $('.chat-bar', panel).before(vnote);
  voice = createVoice({
    send: (q) => { input.value = q; autosize(); send(); },
    speak: (t, done) => ctx.voice.speak(t, done),
    cancelSpeech: () => ctx.voice.cancel(),
    onState: (st, d) => {
      mic.classList.toggle('on', st !== 'off');
      mic.setAttribute('aria-label', st === 'off' ? 'Talk to Chat' : 'Stop voice');
      panel.classList.toggle('voicing', st !== 'off');
      vnote.hidden = st === 'off' && !d;
      vnote.textContent = st === 'listening' ? (d ? '“' + d + '”' : 'Listening…') : st === 'thinking' ? 'Thinking…' : st === 'speaking' ? 'Speaking… tap the mic to stop, or the text to interrupt' : d || '';
      vnote.classList.toggle('off', st === 'off');
      if (st === 'off' && d) setTimeout(() => { if (!voice.on) vnote.hidden = true; }, 6000);
    },
  });
  if (!voiceSupported()) mic.classList.add('dim');
  mic.onclick = () => { if (voice.on) voice.stop(); else { if (!getKey()) return; ctx.audioPause?.(); input.blur(); voice.start(); } };
  vnote.onclick = () => voice.interrupt();
  body.addEventListener('click', (e) => { if (e.target.closest('a.xref')) ctx.xrefClick(e); const l = e.target.closest('.chat-lsl'); if (l) ctx.peekMessage(l.dataset.slug, +l.dataset.n); });
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } });
  $('#chat-new').onclick = (e) => { tapFx(e.currentTarget); newSession(); };
  $('#chat-hist').onclick = (e) => {
    tapFx(e.currentTarget);
    const row = pastRow(() => ctx.closePeek());
    const box = h('div', 'chat-hist-box');
    if (row) box.append(row); else box.append(h('p', 'chat-hist-none', 'No earlier chats yet'));
    ctx.openPeek(box, h('div', 'peek-foot'));
  };
  const clr = $('#chat-clear');
  clr.addEventListener('pointerdown', (e) => e.preventDefault()); // keep the keyboard up
  clr.onclick = () => { input.value = ''; autosize(); input.focus(); };
  // keep the panel exactly the visible area so the input bar sits above the keyboard and the list scrolls
  const vv = window.visualViewport;
  if (vv) {
    const fit = () => { panel.style.height = vv.height + 'px'; panel.style.bottom = 'auto'; panel.style.top = vv.offsetTop + 'px'; if (stick) scrollEnd(); };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
  }
  body.addEventListener('scroll', () => { stick = body.scrollHeight - body.scrollTop - body.clientHeight < 90; }, { passive: true });
  autosize();
}
