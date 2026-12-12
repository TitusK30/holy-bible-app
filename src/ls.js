// Life-study: message text and the Bible-chapter <-> message map (files are fetched lazily, one per message).
import { dataFetch } from './offline.js';
let mapP;
let msgCache = {};
export const lsMap = () => (mapP ||= dataFetch('ls-map.json').then((r) => (r.ok ? r.json() : null)).catch(() => null));
export const lsBook = (m, slug) => m?.books.find((b) => b.slug === slug);
export async function lsForChapter(book, ch) {
  const m = await lsMap();
  const list = m?.chap?.[book]?.[String(ch)];
  return list ? list.map(([slug, n]) => ({ slug, n, title: lsBook(m, slug)?.titles[n] || '' })) : [];
}
export function loadMessage(slug, n) {
  const k = slug + '/' + n;
  return (msgCache[k] ||= dataFetch(`ls/${slug}/${n}.json`).then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); }));
}
// Books with a single chapter: "Jude 6" means verse 6.
export const ONE_CHAPTER = new Set(['Oba', 'Phm', '2Jn', '3Jn', 'Jud']);
export function parseRef(m, path) { // "slug/3/16" -> { book, ch, v }
  const [slug, ch, v] = path.split('/');
  const book = m?.slugs?.[slug];
  if (!book) return null;
  // a one-chapter book linked as "chapter N" really means verse N
  if (ONE_CHAPTER.has(book) && +ch > 1) return { book, ch: 1, v: !v || +v === 1 ? +ch : +v };
  return { book, ch: +ch || 1, v: v ? +v : null };
}
export function parseMsg(m, path) { // "life-study-of-john/3/" -> { slug, n }
  const x = /^life-study-of-([^/]+)\/(\d+)/.exec(path);
  return x && lsBook(m, x[1]) ? { slug: x[1], n: +x[2] } : null;
}
// Every sentence is wrapped in <span class="s" data-i="n"> so ranges can be held, highlighted and saved.
export function renderBlocks(msg) {
  let i = 0;
  const sentences = (html) => {
    let depth = 0, out = `<span class="s" data-i="${i++}">`;
    for (const t of html.split(/(<[^>]+>)/)) {
      if (t.startsWith('<')) {
        if (t.startsWith('</')) depth = Math.max(0, depth - 1); else if (!/^<br/i.test(t)) depth++;
        out += t; continue;
      }
      const re = /([.!?]["”’)]*)(\s+)(?=["“‘(]?[A-Z])/g;
      let last = 0, m;
      while ((m = re.exec(t))) {
        if (depth) continue;
        out += t.slice(last, m.index + m[0].length) + `</span><span class="s" data-i="${i++}">`;
        last = m.index + m[0].length;
      }
      out += t.slice(last);
    }
    return out + '</span>';
  };
  // one element per block (plan sections count blocks). Title-area types from scripts/clean_ls_headers.py:
  // hs = subtitle heading, k = section line above the title, s = short line under the title.
  const one = (html) => `<span class="s" data-i="${i++}">${html}</span>`;
  return msg.b.map(([t, html]) => (
    t === 'h' ? `<h3>${one(html)}</h3>`
      : t === 'hs' ? `<h3 class="ls-st">${one(html)}</h3>`
        : t === 'k' ? `<p class="ls-kick">${one(html)}</p>`
          : `<p${t === 's' ? ' class="ls-sub"' : ''}>${sentences(html)}</p>`)).join('');
}
// e.g. "John 1:1–5" style chapter spans: [{book, c1, c2}]
export const spans = (m, slug, n) => (m?.rng?.[slug]?.[String(n)] || []).map(([book, c1, c2]) => ({ book, c1, c2 }));

// Reading sections of every message (built by scripts/build_ls_sections.py), for plan pacing:
// { slug: { n: [startBlock, lenInHundredsOfChars, ...] } }
let secP;
export const lsSec = () => (secP ||= dataFetch('ls-sec.json').then((r) => (r.ok ? r.json() : null)).catch(() => { secP = null; return null; }));
export function secsOf(sec, slug, n) {
  const a = sec?.[slug]?.[String(n)];
  if (!a) return null;
  const out = [];
  for (let i = 0; i < a.length; i += 2) out.push({ start: a[i], len: a[i + 1] });
  return out;
}
// Drop what's loaded, after newer copies of data files arrived.
export const forgetLs = () => { mapP = null; secP = null; msgCache = {}; };
export const lsShort = (title) => String(title || '').replace(/^Life-Study of /i, '');

// What a reference link in a message points at, from its path ("slug/ch/v") and its text
// ("Lev. 1:1", "27:34", "3:13-14", "1:1-2:3", "Esth. 1", "13-14"):
// { book, c1, v1, c2, v2, whole } where whole = whole chapter(s), v2 = null means to the end of c2.
export function refSpec(m, path, label) {
  const r = parseRef(m, path);
  if (!r) return null;
  const t = String(label || '').replace(/ /g, ' ').replace(/[–—]/g, '-').trim();
  const lead = /^((?:[1-3]\s*)?[A-Za-z][A-Za-z.]*(?:\s+of\s+[A-Za-z.]+)?\.?)\s*(?=\d)/.exec(t);
  const rest = lead ? t.slice(lead[0].length) : t;
  const v = r.v || 1;
  let x = /^(\d+):(\d+)[a-z]?(?:\s*-\s*(\d+)(?::(\d+))?)?/.exec(rest);
  if (x) {
    if (x[4]) return { book: r.book, c1: r.ch, v1: v, c2: Math.max(r.ch, +x[3]), v2: +x[4], whole: false };
    return { book: r.book, c1: r.ch, v1: v, c2: r.ch, v2: x[3] && +x[3] > v ? +x[3] : v, whole: false };
  }
  x = /^(\d+)[a-z]?(?:\s*-\s*(\d+))?/.exec(rest);
  if (x && ONE_CHAPTER.has(r.book)) { // "Jude 4-19", "2 John 7": verses of the only chapter
    const a = +x[1], b = x[2] ? +x[2] : a;
    return { book: r.book, c1: 1, v1: a, c2: 1, v2: Math.max(a, b), whole: false };
  }
  if (x) {
    const a = +x[1], b = x[2] ? +x[2] : a;
    const chapters = lead || (a !== r.v && a === r.ch);
    if (chapters) return { book: r.book, c1: r.ch, v1: 1, c2: Math.max(r.ch, b), v2: null, whole: true };
    return { book: r.book, c1: r.ch, v1: v, c2: r.ch, v2: b > v ? b : v, whole: false };
  }
  return { book: r.book, c1: r.ch, v1: v, c2: r.ch, v2: v, whole: false };
}
