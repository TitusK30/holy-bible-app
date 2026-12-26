// On-device user data: highlights, notes, reading tracker. Stored in localStorage.
const KEYS = { hl: 'u.highlights', notes: 'u.notes', read: 'u.read', lsread: 'u.lsread', topics: 'u.topics', lshl: 'u.lshl', lswhl: 'u.lswhl', prayers: 'u.prayers', plans: 'u.plans', lsprog: 'u.lsprog', vprog: 'u.vprog', streak: 'u.streak', together: 'u.together', fnhl: 'u.fnhl', xnotes: 'u.xnotes', lsfix: 'u.lsfix', vhl: 'u.vhl', bm: 'u.bm', lsbm: 'u.lsbm', songfav: 'u.songfav', chatfb: 'u.chatfb', chats: 'u.chats', themeedits: 'u.themeedits' };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
const store = { hl: load(KEYS.hl), notes: load(KEYS.notes), read: load(KEYS.read), lsread: load(KEYS.lsread), topics: load(KEYS.topics), lshl: load(KEYS.lshl), lswhl: load(KEYS.lswhl), prayers: load(KEYS.prayers), plans: load(KEYS.plans), lsprog: load(KEYS.lsprog), vprog: load(KEYS.vprog), streak: load(KEYS.streak), together: load(KEYS.together), fnhl: load(KEYS.fnhl), xnotes: load(KEYS.xnotes), lsfix: load(KEYS.lsfix), vhl: load(KEYS.vhl), bm: load(KEYS.bm), lsbm: load(KEYS.lsbm), songfav: load(KEYS.songfav), chatfb: load(KEYS.chatfb), chats: load(KEYS.chats), themeedits: load(KEYS.themeedits) };
// plans.js keeps its data here too, so Back up / Restore covers them
export const getStore = (k) => store[k];
export const saveStore = (k) => save(k);
const listeners = new Set();
export const onReadChange = (fn) => listeners.add(fn);
const marked = () => { try { window.dispatchEvent(new CustomEvent('reading-marked')); } catch {} };
const readChanged = () => listeners.forEach((fn) => { try { fn(); } catch {} });
// another tab or window of the app changed the reading data: pick it up and refresh
window.addEventListener('storage', (e) => {
  const k = Object.keys(KEYS).find((x) => KEYS[x] === e.key);
  if (!k) return;
  store[k] = load(KEYS[k]);
  if (k === 'read' || k === 'lsread' || k === 'lsprog' || k === 'vprog' || k === 'plans' || k === 'streak') readChanged();
});
const save = (k) => localStorage.setItem(KEYS[k], JSON.stringify(store[k]));

export const COLORS = ['yellow', 'green', 'blue', 'pink', 'violet'];
export const vkey = (book, ch, v) => `${book}.${ch}.${v}`;

// Highlights
export const getHL = (book, ch, v) => store.hl[vkey(book, ch, v)] || null;
export function setHL(book, ch, v, color) {
  const k = vkey(book, ch, v);
  if (!color || store.hl[k] === color) delete store.hl[k];
  else store.hl[k] = color;
  save('hl');
  return store.hl[k] || null;
}

// Bible-text highlights, word by word in each verse: { "Jhn.3.16": { n: wordsInVerse, w: { wordIndex: color } } }
// n is how many words the verse had when it was marked; in a text where the verse has another
// number of words (another translation), the marks are spread over it in proportion.
export function getVerseHL(book, ch, v, n) {
  const e = store.vhl[vkey(book, ch, v)];
  if (!e) return {};
  if (!e.n || e.n === n) return e.w || {};
  const out = {};
  for (let j = 0; j < n; j++) { const c = e.w[Math.floor((j * e.n) / n)]; if (c) out[j] = c; }
  return out;
}
// parts: [{ v, n, a, b }] word ranges inside verses of one chapter
export function setVerseHL(book, ch, parts, color) {
  for (const p of parts) {
    const k = vkey(book, ch, p.v);
    const w = { ...getVerseHL(book, ch, p.v, p.n) };
    for (let i = p.a; i <= p.b; i++) { if (color) w[i] = color; else delete w[i]; }
    if (Object.keys(w).length) store.vhl[k] = { n: p.n, w }; else delete store.vhl[k];
  }
  save('vhl');
}
// A whole-verse highlight from before words could be picked becomes a highlight on all of its words.
export function migrateVerseHL(book, ch, v, n) {
  const k = vkey(book, ch, v), c = store.hl[k];
  if (!c || !n) return;
  if (!store.vhl[k]) { const w = {}; for (let i = 0; i < n; i++) w[i] = c; store.vhl[k] = { n, w }; save('vhl'); }
  delete store.hl[k]; save('hl');
}

// Notes: { "Jhn.1.1": [{ id, text, at, edited? }] }
export const getNotes = (book, ch, v) => store.notes[vkey(book, ch, v)] || [];
export function addNote(book, ch, v, text) {
  const k = vkey(book, ch, v);
  (store.notes[k] ||= []).push({ id: Date.now().toString(36), text, at: new Date().toISOString() });
  save('notes');
}
export function editNote(book, ch, v, id, text) {
  const n = getNotes(book, ch, v).find((x) => x.id === id);
  if (n) { n.text = text; n.edited = new Date().toISOString(); save('notes'); }
}
export function deleteNote(book, ch, v, id) {
  const k = vkey(book, ch, v);
  store.notes[k] = getNotes(book, ch, v).filter((x) => x.id !== id);
  if (!store.notes[k].length) delete store.notes[k];
  save('notes');
}
// put a deleted verse note back (Undo)
export function restoreNote(book, ch, v, n) {
  if (!n?.id) return;
  const list = (store.notes[vkey(book, ch, v)] ||= []);
  if (!list.some((x) => x.id === n.id)) { list.push(n); list.sort((a, b) => a.at.localeCompare(b.at)); }
  save('notes');
}
export function allNotes() {
  const out = [];
  for (const [k, list] of Object.entries(store.notes)) {
    const [book, ch, v] = k.split('.');
    for (const n of list) out.push({ book, ch: +ch, v: +v, ...n });
  }
  return out.sort((a, b) => (b.edited || b.at).localeCompare(a.edited || a.at));
}

// Reading tracker: { "Jhn.3": isoDate }
export const readDate = (book, ch) => store.read[`${book}.${ch}`] || null;
export function toggleRead(book, ch, on) {
  const k = `${book}.${ch}`;
  const next = on ?? !store.read[k];
  if (next) store.read[k] = new Date().toISOString();
  else { delete store.read[k]; if (store.vprog[k]) { delete store.vprog[k]; save('vprog'); } }
  save('read');
  readChanged();
  if (next) marked();
  return next;
}
// Mark a whole list of chapters read (keeping dates already there) or clear them, in one save
export function setReadMany(book, chs, on, at) {
  const now = at || new Date().toISOString(); // `at`: a chosen date replaces the old one
  for (const ch of chs) { const k = `${book}.${ch}`; if (on) { if (at) store.read[k] = now; else store.read[k] ||= now; } else delete store.read[k]; }
  save('read');
  readChanged();
  if (on) marked();
}
export function recentReads(n = 6) {
  return Object.entries(store.read).sort((a, b) => b[1].localeCompare(a[1])).slice(0, n)
    .map(([k, at]) => { const [book, ch] = k.split('.'); return { book, ch: +ch, at }; });
}
export const readCount = (book) => Object.keys(store.read).filter((k) => k.startsWith(book + '.')).length;

// Life-study tracker: { "john.3": isoDate }
export const lsReadDate = (slug, n) => store.lsread[`${slug}.${n}`] || null;
export function toggleLsRead(slug, n, on) {
  const k = `${slug}.${n}`;
  const next = on ?? !store.lsread[k];
  if (next) store.lsread[k] = new Date().toISOString();
  else delete store.lsread[k];
  save('lsread');
  if (!next && store.lsprog[k]) { delete store.lsprog[k]; save('lsprog'); }
  readChanged();
  if (next) marked();
  return next;
}
export function setLsReadMany(slug, nums, on, at) {
  const now = at || new Date().toISOString();
  let prog = false;
  for (const n of nums) {
    const k = `${slug}.${n}`;
    if (on) { if (at) store.lsread[k] = now; else store.lsread[k] ||= now; }
    else { delete store.lsread[k]; if (store.lsprog[k]) { delete store.lsprog[k]; prog = true; } }
  }
  save('lsread');
  if (prog) save('lsprog');
  readChanged();
  if (on) marked();
}
// Sections of a message read so far (for plans that split long messages): { "john.3": { sectionIndex: isoDate } }
export const lsSecDates = (slug, n) => store.lsprog[`${slug}.${n}`] || {};
export const lsSecDone = (slug, n, i) => store.lsprog[`${slug}.${n}`]?.[i] || store.lsread[`${slug}.${n}`] || null;
// Mark sections a..b of a message (of `total`) read or not. When every section is read, the whole
// message counts as read in the tracker; un-marking a section of a read message makes it partly read.
export function setLsSections(slug, n, a, b, total, on) {
  const k = `${slug}.${n}`;
  const now = new Date().toISOString();
  const m = (store.lsprog[k] ||= {});
  if (on) {
    for (let i = a; i <= b; i++) m[i] ||= now;
    let all = true;
    for (let i = 0; i < total; i++) if (!m[i]) { all = false; break; }
    if (all && !store.lsread[k]) { store.lsread[k] = now; save('lsread'); }
  } else {
    const was = store.lsread[k];
    if (was) {
      for (let i = 0; i < total; i++) m[i] ||= was;
      delete store.lsread[k]; save('lsread');
    }
    for (let i = a; i <= b; i++) delete m[i];
  }
  if (!Object.keys(m).length) delete store.lsprog[k];
  save('lsprog');
  readChanged();
  if (on) marked();
}
// Verses of a chapter read so far (for plans that read a few verses a day): { "Php.1": { verse: isoDate } }
export const verseDone = (book, ch, v) => store.vprog[`${book}.${ch}`]?.[v] || store.read[`${book}.${ch}`] || null;
// Mark verses a..b of a chapter (of `total`) read or not. When every verse is read the chapter counts as read
// in the tracker; un-marking a verse of a read chapter makes it partly read.
export function setVerses(book, ch, a, b, total, on) {
  const k = `${book}.${ch}`;
  const now = new Date().toISOString();
  const m = (store.vprog[k] ||= {});
  if (on) {
    for (let i = a; i <= b; i++) m[i] ||= now;
    let all = true;
    for (let i = 1; i <= total; i++) if (!m[i]) { all = false; break; }
    if (all && !store.read[k]) { store.read[k] = now; save('read'); }
  } else {
    const was = store.read[k];
    if (was) {
      for (let i = 1; i <= total; i++) m[i] ||= was;
      delete store.read[k]; save('read');
    }
    for (let i = a; i <= b; i++) delete m[i];
  }
  if (!Object.keys(m).length) delete store.vprog[k];
  save('vprog');
  readChanged();
  if (on) marked();
}
export const lsPartly = (slug, n) => !store.lsread[`${slug}.${n}`] && !!store.lsprog[`${slug}.${n}`];
export const lsReadCount = (slug) => Object.keys(store.lsread).filter((k) => k.startsWith(slug + '.')).length;
export const lsReadTotal = () => Object.keys(store.lsread).length;

// Life-study highlights, word by word: { "john.3": { wordIndex: color } }
export const getLsHL = (slug, n) => store.lswhl[`${slug}.${n}`] || {};
export function setLsHL(slug, n, a, b, color) {
  const k = `${slug}.${n}`;
  const m = (store.lswhl[k] ||= {});
  for (let i = a; i <= b; i++) { if (color) m[i] = color; else delete m[i]; }
  if (!Object.keys(m).length) delete store.lswhl[k];
  save('lswhl');
}
// A message whose title area was tidied (scripts/clean_ls_headers.py) says how its word and sentence
// numbers moved: fix = { v, w: [old, new, ...], s: [old, new, ...] } (runs; new -1 = dropped).
// What this device saved in that message is moved once, before anything else reads it.
const lsAt = (runs, i) => {
  let k = -1;
  for (let j = 0; j < runs.length; j += 2) { if (runs[j] <= i) k = j; else break; }
  return k < 0 ? i : runs[k + 1] < 0 ? -1 : runs[k + 1] + (i - runs[k]);
};
export function remapLs(slug, n, fix) {
  const k = `${slug}.${n}`;
  if (!fix?.v || (store.lsfix[k] || 0) >= fix.v) return;
  const move = (m, runs) => {
    const out = {};
    for (const [i, c] of Object.entries(m)) { const j = lsAt(runs, +i); if (j >= 0 && out[j] == null) out[j] = c; }
    return out;
  };
  // a range keeps the words that are still there; if none are, it sits on the next one
  const range = (x, runs) => {
    let a = -1, b = -1;
    for (let i = x.a; i <= x.b; i++) { const j = lsAt(runs, i); if (j >= 0) { if (a < 0) a = j; b = Math.max(b, j); } }
    if (a < 0) { for (let i = x.b + 1; i < x.b + 400 && a < 0; i++) a = lsAt(runs, i); a = Math.max(0, a); b = a; }
    x.a = a; x.b = b;
  };
  if (store.lswhl[k]) { store.lswhl[k] = move(store.lswhl[k], fix.w); save('lswhl'); }
  if (store.lshl[k]) { store.lshl[k] = move(store.lshl[k], fix.s); save('lshl'); }
  const mine = (x) => x.type === 'ls' && x.slug === slug && +x.n === +n;
  const xs = Object.values(store.xnotes).filter(mine);
  xs.forEach((x) => range(x, x.w ? fix.w : fix.s));
  if (xs.length) save('xnotes');
  const ts = Object.values(store.topics).flatMap((t) => t.items || []).filter(mine);
  ts.forEach((x) => range(x, x.w ? fix.w : fix.s));
  if (ts.length) save('topics');
  store.lsfix[k] = fix.v; save('lsfix');
}

// Highlights, notes and topic passages saved before words could be picked counted whole sentences
// (u.lshl, and notes/topic items without w). When a message opens, its own are turned into word ranges.
// sr: [firstWord, lastWord] of each sentence of that message.
export function migrateLs(slug, n, sr) {
  const k = `${slug}.${n}`;
  const old = store.lshl[k];
  if (old) {
    const m = (store.lswhl[k] ||= {});
    for (const [i, c] of Object.entries(old)) { const r = sr[i]; if (r) for (let j = r[0]; j <= r[1]; j++) m[j] ||= c; }
    if (!Object.keys(m).length) delete store.lswhl[k];
    delete store.lshl[k];
    save('lswhl'); save('lshl');
  }
  const mine = (x) => x.type === 'ls' && x.slug === slug && +x.n === +n && !x.w;
  const conv = (x) => {
    const ra = sr[x.a] || sr.slice(x.a).find(Boolean), rb = sr[x.b] || sr.slice(0, x.b + 1).reverse().find(Boolean);
    if (ra && rb) { x.a = ra[0]; x.b = Math.max(ra[0], rb[1]); }
    x.w = 1;
  };
  const xs = Object.values(store.xnotes).filter(mine);
  if (xs.length) { xs.forEach(conv); save('xnotes'); }
  const ts = Object.values(store.topics).flatMap((t) => t.items || []).filter(mine);
  if (ts.length) { ts.forEach(conv); save('topics'); }
}

// Footnote highlights, word by word: { "Gen.1.26.3d": { wordIndex: color } }
export const fnKey = (book, ch, v, m) => `${book}.${ch}.${v}.${m}`;
export const getFnHL = (key) => store.fnhl[key] || {};
export function setFnHL(key, a, b, color) {
  const m = (store.fnhl[key] ||= {});
  for (let i = a; i <= b; i++) { if (color) m[i] = color; else delete m[i]; }
  if (!Object.keys(m).length) delete store.fnhl[key];
  save('fnhl');
}

// Notes on part of a footnote or a Life-study message:
// { id: { id, type: 'fn'|'ls'|'v', book, ch, v, m | slug, n, title, a, b | v2, wa, wb (type v), quote, text, at, edited? } }
export const xnotesList = () => Object.values(store.xnotes);
export const getXNote = (id) => store.xnotes[id] || null;
export function addXNote(src, text) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  store.xnotes[id] = { ...src, id, text, at: new Date().toISOString() }; save('xnotes'); return store.xnotes[id];
}
export function editXNote(id, text) {
  const n = store.xnotes[id]; if (!n) return;
  n.text = text; n.edited = new Date().toISOString(); save('xnotes');
}
export function deleteXNote(id) { const n = store.xnotes[id]; delete store.xnotes[id]; save('xnotes'); return n; }
export function restoreXNote(n) { if (n?.id) { store.xnotes[n.id] = n; save('xnotes'); } }
// notes that sit on a footnote (key from fnKey) or a Life-study message ("slug.n")
// (type 'v': notes on words of the Bible text, key "book.ch")
export const xnotesFor = (type, key) => xnotesList().filter((x) => x.type === type && (type === 'fn' ? fnKey(x.book, x.ch, x.v, x.m) : type === 'v' ? `${x.book}.${x.ch}` : `${x.slug}.${x.n}`) === key);

// Topics: { id: { id, title, note, created, updated, items: [{ id, type: 'v'|'ls'|'fn', ... }] } }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const topicsList = () => Object.values(store.topics).sort((a, b) => b.updated.localeCompare(a.updated));
export const getTopic = (id) => store.topics[id] || null;
export function createTopic(title) {
  const t = { id: uid(), title: title.trim() || 'Untitled topic', note: '', created: new Date().toISOString(), updated: new Date().toISOString(), items: [] };
  store.topics[t.id] = t; save('topics'); return t;
}
export function updateTopic(id, patch) {
  const t = store.topics[id]; if (!t) return;
  Object.assign(t, patch, { updated: new Date().toISOString() }); save('topics');
}
export function deleteTopic(id) { const t = store.topics[id]; delete store.topics[id]; save('topics'); return t; }
export function restoreTopic(t) { if (t?.id) { store.topics[t.id] = t; save('topics'); } }
export function addToTopic(id, item) {
  const t = store.topics[id]; if (!t) return false;
  const dup = t.items.some((x) => x.type === item.type && (item.type === 'v'
    ? x.book === item.book && x.ch === item.ch && x.v === item.v && x.v2 === item.v2 && x.wa === item.wa && x.wb === item.wb
    : item.type === 'fn'
      ? x.book === item.book && x.ch === item.ch && x.v === item.v && x.m === item.m && x.a === item.a && x.b === item.b
      : x.slug === item.slug && x.n === item.n && x.a === item.a && x.b === item.b));
  if (dup) return false;
  t.items.push({ id: uid(), at: new Date().toISOString(), ...item });
  t.updated = new Date().toISOString(); save('topics'); return true;
}
export function removeFromTopic(id, itemId) {
  const t = store.topics[id]; if (!t) return;
  t.items = t.items.filter((x) => x.id !== itemId); save('topics');
}

// Prayers: { id: { id, text, at, edited?, amen?: isoDate, notes: [{ id, text, at, edited? }] } }
const now = () => new Date().toISOString();
export const prayersList = () => Object.values(store.prayers).sort((a, b) => b.at.localeCompare(a.at));
export const getPrayer = (id) => store.prayers[id] || null;
export function addPrayer(text) {
  const p = { id: uid(), text: text.trim(), at: now(), notes: [] };
  store.prayers[p.id] = p; save('prayers'); return p;
}
export function editPrayer(id, text) {
  const p = store.prayers[id]; if (!p || p.text === text.trim()) return;
  p.text = text.trim(); p.edited = now(); save('prayers');
}
export function toggleAmen(id) {
  const p = store.prayers[id]; if (!p) return false;
  if (p.amen) delete p.amen; else p.amen = now();
  save('prayers'); return !!p.amen;
}
export function deletePrayer(id) { delete store.prayers[id]; save('prayers'); }
export function addPrayerNote(id, text) {
  const p = store.prayers[id]; if (!p) return;
  (p.notes ||= []).push({ id: uid(), text: text.trim(), at: now() }); save('prayers');
}
export function editPrayerNote(id, nid, text) {
  const n = store.prayers[id]?.notes?.find((x) => x.id === nid); if (!n || n.text === text.trim()) return;
  n.text = text.trim(); n.edited = now(); save('prayers');
}
export function deletePrayerNote(id, nid) {
  const p = store.prayers[id]; if (!p) return;
  p.notes = (p.notes || []).filter((x) => x.id !== nid); save('prayers');
}

// Bookmarks: { "Jhn.3.16": { at: iso } }, as many as you like
export const hasBM = (book, ch, v) => !!store.bm[vkey(book, ch, v)];
export function setBM(book, ch, v, on) {
  const k = vkey(book, ch, v);
  if (on) store.bm[k] = { at: new Date().toISOString() }; else delete store.bm[k];
  save('bm');
}
export function bookmarksList() {
  return Object.entries(store.bm).map(([k, e]) => { const [book, ch, v] = k.split('.'); return { book, ch: +ch, v: +v, at: e.at || '' }; })
    .sort((a, b) => b.at.localeCompare(a.at));
}

// Life-study bookmarks: { "slug.n.a": { slug, n, a, b, quote, title, at } } (word range in the message)
const lsbmKey = (slug, n, a) => `${slug}.${n}.${a}`;
export const lsBMFor = (slug, n) => Object.values(store.lsbm).filter((x) => x.slug === slug && x.n === n);
export const lsBMAt = (slug, n, a) => store.lsbm[lsbmKey(slug, n, a)] || null;
export function setLsBM(slug, n, a, b, quote, title, on) {
  const k = lsbmKey(slug, n, a);
  if (on) store.lsbm[k] = { slug, n, a, b, quote, title, at: new Date().toISOString() }; else delete store.lsbm[k];
  save('lsbm');
}
export const lsBMList = () => Object.values(store.lsbm);

// Backup
// Plain localStorage keys kept in the backup too (settings, reading position, small "seen" markers)
const EXTRA = { settings: 'settings', pos: 'pos', votdSeen: 'votdSeen', streakSeen: 'streak-seen', songsUi: 'songsUi', chatCfg: 'chatCfg' };  // the AI key ('chatKey') is deliberately NOT here
let restoreHook = null;
export const onRestore = (fn) => { restoreHook = fn; };
export function exportAll() {
  const extra = {};
  for (const [n, k] of Object.entries(EXTRA)) { const v = localStorage.getItem(k); if (v != null) extra[n] = v; }
  return JSON.stringify({ app: 'holy-bible', version: 2, exported: new Date().toISOString(), ...store, extra }, null, 1);
}
export function importAll(json) {
  const d = JSON.parse(json);
  if (d.app !== 'holy-bible') throw new Error('This is not a backup from this app.');
  // a backup made before a kind of data existed leaves that data as it is
  for (const k of Object.keys(KEYS)) { if (k in d) { store[k] = d[k] || {}; save(k); } }
  // a backup from before the Life-study title clean-up holds the old word numbers: move them again
  if (!('lsfix' in d)) { store.lsfix = {}; save('lsfix'); }
  // settings, resume position etc. (backups made before these were saved simply leave them as they are)
  if (d.extra && typeof d.extra === 'object') {
    for (const [n, k] of Object.entries(EXTRA)) { if (typeof d.extra[n] === 'string') localStorage.setItem(k, d.extra[n]); }
  }
  try { restoreHook?.(); } catch {}
  readChanged();
}

export const fmtDate = (iso, long) => new Date(iso).toLocaleDateString(undefined, long
  ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
  : { month: 'short', day: 'numeric', year: 'numeric' });

// ask the browser to keep this data
navigator.storage?.persist?.().catch(() => {});
