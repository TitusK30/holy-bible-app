// Data access: books, English text sources (pluggable), original-language words, lexicon.
import { dataFetch } from './offline.js';
const cache = new Map();

async function getJSON(path) {
  if (cache.has(path)) return cache.get(path);
  const p = dataFetch(path).then((r) => {
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json();
  });
  cache.set(path, p);
  p.catch(() => cache.delete(path));
  return p;
}

// Forget loaded data after the offline fill saved newer copies of some files.
export const forgetData = () => cache.clear();

let books = [];
let bookIndex = {};
export async function loadBooks() {
  books = await getJSON('books.json');
  books.forEach((b, i) => { b.index = i; bookIndex[b.id] = b; });
  return books;
}
export const getBooks = () => books;
export const getBook = (id) => bookIndex[id];

// ---------- Text sources ----------
// A source returns { chapters: [[verseText]], headings?: {"c:v": [..]}, notes?: {"c:v": [{k,t}]}, subject?: string }
// Built-in: KJV (public domain, Strong's-tagged). Imported sources live in IndexedDB on this device only.
const BUILTIN = [{ id: 'kjv', name: 'King James Version', short: 'KJV', builtin: true }];

function idb() {
  return new Promise((res, rej) => {
    const req = indexedDB.open('bible-sources', 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('meta', { keyPath: 'id' });
      req.result.createObjectStore('books');
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
function tx(store, mode, fn) {
  return idb().then((db) => new Promise((res, rej) => {
    const t = db.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => res(out && 'result' in out ? out.result : out);
    t.onerror = () => rej(t.error);
  }));
}

export async function listSources() {
  let imported = [];
  try { imported = await tx('meta', 'readonly', (s) => s.getAll()); } catch { /* private mode */ }
  return [...BUILTIN, ...imported];
}

export async function importSource(file) {
  const json = JSON.parse(await file.text());
  if (!json || typeof json.books !== 'object') throw new Error('File must look like {"name": "...", "books": {"Gen": {"chapters": [["verse 1", ...]]}}}');
  const id = 'user-' + (json.id || json.name || 'text').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const meta = { id, name: json.name || 'Imported text', short: json.short || (json.name || 'Text').slice(0, 6) };
  await tx('books', 'readwrite', (s) => {
    for (const [bid, data] of Object.entries(json.books)) s.put(data, `${id}/${bid}`);
  });
  await tx('meta', 'readwrite', (s) => s.put(meta));
  return meta;
}

export async function removeSource(id) {
  await tx('meta', 'readwrite', (s) => s.delete(id));
  const keys = await tx('books', 'readonly', (s) => s.getAllKeys());
  await tx('books', 'readwrite', (s) => keys.filter((k) => k.startsWith(id + '/')).forEach((k) => s.delete(k)));
}

// The Recovery Version file the user keeps in the repo at public/data/rv/recovery-version.rv.json
const RV_PATH = 'rv/recovery-version.rv.json';
export async function hasRV() {
  try { return !!(await getJSON(RV_PATH)).books; } catch { return false; }
}
export async function loadText(sourceId, bookId) {
  const key = `text:${sourceId}/${bookId}`;
  if (cache.has(key)) return cache.get(key);
  let p;
  if (sourceId === 'kjv') p = getJSON(`text/kjv/${bookId}.json`);
  else if (sourceId === 'rcv') p = getJSON(RV_PATH).then((d) => {
    const b = d.books[bookId];
    if (!b) return getJSON(`text/kjv/${bookId}.json`);
    if (!b._clean) { b.chapters = b.chapters.map((c) => c.map((v) => v.replace(/\s+\/\s+/g, '\n'))); b._clean = true; }
    return b;
  });
  else {
    p = tx('books', 'readonly', (s) => s.get(`${sourceId}/${bookId}`)).then(async (d) => d || getJSON(`text/kjv/${bookId}.json`));
  }
  cache.set(key, p);
  return p;
}

// ---------- Recovery Version footnotes & cross references ----------
// notes/<Book>.json: {"c:v": [{m: "1a", w: "word", r?: refsHtml, t?: noteHtml}]}
// Book outline headings (I. A. 1. a. ...), from scripts/build_outline.py. Books without one give null.
export const loadOutline = (bookId) => getJSON(`outlines/${bookId}.json`).catch(() => null);
// Chapter "Context" pop-ups (public/data/context.json, keyed by book then chapter); null when a book has none.
export const loadContext = (bookId, ch) => getJSON('context.json').then((d) => d[bookId]?.[ch] || null).catch(() => null);
// The whole-book Summary (Bible page), from the same file.
export const loadBookSummary = (bookId) => getJSON('context.json').then((d) => d[bookId]?.book || null).catch(() => null);
export const loadFootnotes = (bookId) => getJSON(`notes/${bookId}.json`).catch(() => ({}));

// ---------- Original language ----------
// word: [text, translit, english, strong, morph, flag, altStrongs?]
// flag: 0 = in NA & TR (Greek) / Hebrew, 1 = NA only, 2 = TR only, 3 = Aramaic
export const loadOrig = (bookId) => getJSON(`orig/${bookId}.json`);

// STEPBible Hebrew transliteration marks syllables with dots and the stressed syllable
// with a capital ("tas.Kil"). Show it as "tas·kíl": middle dots and an accent on the stress.
export function fmtTranslit(t) {
  const syl = String(t || '').split('.');
  let st = -1;
  syl.forEach((x, i) => { if (/[A-Z]/.test(x)) st = i; });
  if (syl.length < 2 && st < 0) return syl[0];
  return syl.map((x, i) => {
    x = x.toLowerCase();
    return i === st && syl.length > 1 ? x.replace(/[aeiou]/, (v) => (v + '\u0301').normalize('NFC')) : x;
  }).join('·');
}

export async function lookupLex(strong) {
  const m = /^([GH])(\d+)([A-Za-z]?)$/.exec(strong);
  if (!m) return null;
  const chunk = await getJSON(`lex/${m[1]}${Math.floor(+m[2] / 500)}.json`).catch(() => ({}));
  const e = chunk[strong] || chunk[m[1] + m[2]];
  if (!e) return null;
  return { lemma: e[0], translit: e[1], pos: e[2], gloss: e[3], def: e[4] };
}

// ---------- Verse token parsing (Strong's-tagged text) ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function safeInline(s) {
  // allow only <em>/<i> from source text
  return esc(s).replace(/&lt;(\/?)(em|i)&gt;/g, '<$1em>').replace(/\n/g, '<br>');
}

export function tokenize(verse) {
  const parts = verse.split(/((?:\[[GH]\d+\])+)/);
  const tokens = [];
  for (let i = 0; i < parts.length; i += 2) {
    const text = parts[i];
    const tags = parts[i + 1] ? parts[i + 1].match(/[GH]\d+/g) : null;
    if (!text) continue;
    if (tags) {
      const lead = text.match(/^\s*/)[0];
      if (lead) tokens.push({ text: lead });
      tokens.push({ text: text.slice(lead.length), strongs: tags });
    } else tokens.push({ text });
  }
  return tokens;
}

const baseOf = (s) => s.replace(/[A-Za-z]$/, '');
export function alignTokens(tokens, words) {
  // map each tagged English phrase to an original-language word index (nth occurrence matching)
  if (!words || !words.length) return tokens;
  const used = new Set();
  const keys = words.map((w) => new Set([baseOf(w[3]), ...(w[6] || []).map(baseOf)]));
  for (const t of tokens) {
    if (!t.strongs) continue;
    for (const s of t.strongs) {
      let idx = keys.findIndex((k, i) => k.has(s) && !used.has(i));
      if (idx < 0) idx = keys.findIndex((k) => k.has(s));
      if (idx >= 0) { t.word = idx; used.add(idx); break; }
    }
  }
  return tokens;
}

export function plainText(verse) {
  return verse.replace(/\[[GH]\d+\]/g, '').replace(/<\/?(em|i)>/g, '').replace(/\n/g, ' ');
}

// ---------- Approximate alignment for texts without Strong's tags ----------
// Matches each English word to an original word using the KJV's tagged phrases and STEP's English glosses.
const ARTICLES = new Set(['the', 'a', 'an']);
const norm = (w) => w.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
function stem(w) {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('eth')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith('est')) return w.slice(0, -3);
  if (w.length > 3 && w.endsWith('es')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s')) return w.slice(0, -1);
  return w;
}
export function approxTokens(verse, kjvVerse, words) {
  const html = verse;
  const parts = html.split(/(\s+)/);
  if (!words || !words.length) return parts.map((text) => ({ text }));
  const kjvMap = new Map();
  const glossMap = new Map();
  const add = (m, k, i) => { if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push(i); };
  if (kjvVerse) {
    alignTokens(tokenize(kjvVerse), words).forEach((t) => {
      if (t.word == null) return;
      for (const w of plainText(t.text).split(/\s+/)) {
        const n = norm(w);
        if (n && !ARTICLES.has(n)) { add(kjvMap, n, t.word); add(kjvMap, stem(n), t.word); }
      }
    });
  }
  words.forEach((w, i) => {
    for (const g of String(w[2]).replace(/[\[\]<>().,;:!?]/g, ' ').split(/[\s/-]+/)) {
      const n = norm(g);
      if (n) { add(glossMap, n, i); add(glossMap, stem(n), i); }
    }
  });
  const used = new Set();
  const pick = (m, n) => {
    const list = m.get(n) || m.get(stem(n));
    if (!list) return null;
    return list.find((i) => !used.has(i)) ?? list[0];
  };
  return parts.map((text) => {
    const n = norm(text.replace(/<[^>]+>/g, ''));
    if (!n) return { text };
    let idx = ARTICLES.has(n) ? null : pick(kjvMap, n);
    if (idx == null) idx = pick(glossMap, n);
    if (idx == null) return { text, strongs: [], approx: true };
    used.add(idx);
    return { text, strongs: [words[idx][3]], word: idx, approx: true };
  });
}
