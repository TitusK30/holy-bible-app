// Data access: books, English text sources (pluggable), original-language words, lexicon.
const BASE = import.meta.env.BASE_URL + 'data/';
const cache = new Map();

async function getJSON(path) {
  if (cache.has(path)) return cache.get(path);
  const p = fetch(BASE + path).then((r) => {
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json();
  });
  cache.set(path, p);
  p.catch(() => cache.delete(path));
  return p;
}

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

export async function loadText(sourceId, bookId) {
  const key = `text:${sourceId}/${bookId}`;
  if (cache.has(key)) return cache.get(key);
  let p;
  if (sourceId === 'kjv') p = getJSON(`text/kjv/${bookId}.json`);
  else {
    p = tx('books', 'readonly', (s) => s.get(`${sourceId}/${bookId}`)).then(async (d) => d || getJSON(`text/kjv/${bookId}.json`));
  }
  cache.set(key, p);
  return p;
}

// ---------- Original language ----------
// word: [text, translit, english, strong, morph, flag, altStrongs?]
// flag: 0 = in NA & TR (Greek) / Hebrew, 1 = NA only, 2 = TR only, 3 = Aramaic
export const loadOrig = (bookId) => getJSON(`orig/${bookId}.json`);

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
  return esc(s).replace(/&lt;(\/?)(em|i)&gt;/g, '<$1em>');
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
  return verse.replace(/\[[GH]\d+\]/g, '').replace(/<\/?(em|i)>/g, '');
}
