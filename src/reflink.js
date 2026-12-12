// Turn plain-text Bible references in a book's introduction ("(9:9; Luke 5:27)", "v. 1 and note 2",
// "see note 31 in Luke 1", "cf. Acts 23:33; 24:27") into the same tappable links the footnotes use:
//   <a data-r="Luk.5.27">Luke 5:27</a>     a verse (or range: the range is read from the link text)
//   <a data-r="2Pe.2">2 Pet. 2</a>          a whole chapter
//   <a data-n="Luk..1_3_1">note 31</a>      a footnote (book . . chapter_verse_note)
//   <a data-intro="1Sa">1 Samuel</a>        another book's introduction ("see introductory material in 1 Samuel")
// Bare refs ("9:10", "ch. 2", "v. 5") belong to `book`. Only text outside HTML tags is touched,
// and the visible text never changes. Works on any book's intro, so future ones link themselves.
import { getBooks } from './data.js';

// Short forms used by the Recovery Version (full names come from books.json)
const ALIASES = {
  Gen: ['Gen'], Exo: ['Exo', 'Exod'], Lev: ['Lev'], Num: ['Num'], Deu: ['Deut'], Jos: ['Josh'], Jdg: ['Judg'],
  '1Sa': ['1 Sam'], '2Sa': ['2 Sam'], '1Ki': ['1 Kgs'], '2Ki': ['2 Kgs'], '1Ch': ['1 Chron', '1 Chr'], '2Ch': ['2 Chron', '2 Chr'],
  Neh: ['Neh'], Est: ['Esth'], Psa: ['Psa', 'Psalm', 'Ps'], Pro: ['Prov'], Ecc: ['Eccl', 'Eccles'], Sng: ['S.S', 'Song'],
  Isa: ['Isa'], Jer: ['Jer'], Lam: ['Lam'], Ezk: ['Ezek'], Dan: ['Dan'], Hos: ['Hosea', 'Hos'], Oba: ['Obad'],
  Mic: ['Micah', 'Mic'], Nam: ['Nahum', 'Nah'], Hab: ['Hab'], Zep: ['Zeph'], Hag: ['Hag'], Zec: ['Zech'], Mal: ['Mal'],
  Mat: ['Matt'], Mrk: ['Mark'], Luk: ['Luke'], Jhn: ['John'], Act: ['Acts'], Rom: ['Rom'],
  '1Co': ['1 Cor'], '2Co': ['2 Cor'], Gal: ['Gal'], Eph: ['Eph'], Php: ['Phil'], Col: ['Col'],
  '1Th': ['1 Thes', '1 Thess'], '2Th': ['2 Thes', '2 Thess'], '1Ti': ['1 Tim'], '2Ti': ['2 Tim'], Tit: ['Titus'],
  Phm: ['Philem'], Heb: ['Heb'], Jas: ['James', 'Jas'], '1Pe': ['1 Pet'], '2Pe': ['2 Pet'],
  '1Jn': ['1 John'], '2Jn': ['2 John'], '3Jn': ['3 John'], Jud: ['Jude'], Rev: ['Rev'],
};

let cache = null;
function tables() {
  const books = getBooks();
  if (cache?.books === books) return cache;
  const byName = new Map(), chapters = {}, all = [];
  for (const b of books) {
    chapters[b.id] = b.chapters;
    for (const n of [b.name, ...(ALIASES[b.id] || [])]) { byName.set(n.toLowerCase(), b.id); all.push(n); }
  }
  const names = all.sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s'));
  const D = '[-\u2013]'; // hyphen or en dash
  const rx = new RegExp(
    `(?<intro>\\bintro(?:ductory material in|duction to)\\s)(?<ib>${names.join('|')})\\b(?!\\.?\\s\\d)` +
    `|(?<cov>\\b(?:${names.join('|')})\\b)(?=\\scovers\\b)` +
    `|(?<notes>\\b[Nn]otes?\\s\\d+(?:(?:\\s?,\\s|,?\\sand\\s)\\d+)*)` +
    `|(?<bk>\\b(?:${names.join('|')})\\b\\.?)\\s(?<bc>\\d+)(?::(?<bv>\\d+)(?:${D}\\d+(?::\\d+)?|\\s?\u2014\\s?\\d+:\\d+)?[a-c]?|(?<bcr>(?:${D}|\\s?\u2014\\s?)\\d+))?(?![\\d:])` +
    `|\\b(?:[Cc]hs?\\.|[Cc]hapters?)\\s(?<ch>\\d+)(?:(?:${D}|\\s?\u2014\\s?)\\d+)?(?![\\d:])` +
    `|\\b[Vv]v?\\.\\s(?<vv>\\d+)(?:${D}\\d+)?[a-c]?(?:(?:,\\s|,?\\sand\\s)\\d+(?:${D}\\d+)?[a-c]?)*(?![\\d:])` +
    `|(?<![\\d.:])(?<c>\\d+):(?<v>\\d+)(?:${D}\\d+(?::\\d+)?|\\s?\u2014\\s?\\d+:\\d+)?[a-c]?(?![\\d:])` +
    `|(?<![\\w.:\u2013-])(?<num>\\d+)(?:${D}\\d+|\\s?\u2014\\s?\\d+)?[a-c]?(?![\\d:.\\w])`, 'g');
  return (cache = { books, byName, chapters, rx });
}

const LIST_GAP = /^\s*(?:[,;]\s*)?(?:and\s+)?(?:cf\.\s*)?$/i; // between refs of one list
const attr = (s) => s.replace(/"/g, '&quot;');

// Find the references in one run of plain text. Returns [{ start, end, r | n }].
function scan(text, book) {
  const { byName, chapters, rx } = tables();
  const found = [];
  let last = null;           // previous ref: { end, b, c, v }
  let pendingNotes = [];     // "note 31 in ..." waiting for its place
  const home = book;
  rx.lastIndex = 0;
  for (let m; (m = rx.exec(text));) {
    const g = m.groups, start = m.index, end = start + m[0].length;
    if (g.intro) {
      // "see introductory material in 1 Samuel": the book name opens that book's intro
      const b = byName.get(g.ib.replace(/\s+/g, ' ').toLowerCase());
      if (b) found.push({ start: start + g.intro.length, end, i: b });
      continue;
    }
    if (g.cov) {
      // "2 Kings covers ... (3:1-3)": in a shared intro, bare refs after this belong to that book
      book = byName.get(g.cov.replace(/\s+/g, ' ').toLowerCase()) || home;
      continue;
    }
    const gap = last ? text.slice(last.end, start) : null;
    const inList = gap != null && LIST_GAP.test(gap);
    let cur = inList ? last.b : book;
    let here = null;          // the place this match points at: { b, c, v }
    if (g.notes) {
      const nums = [...m[0].matchAll(/\d+/g)].map((x) => ({ s: start + x.index, e: start + x.index + x[0].length, n: x[0] }));
      nums[0].s = start; // "note 31" is one link
      // "1:1 and note 3", "v. 1 and notes 3 and 4": the notes of that verse
      if (last?.v && /^\s+and\s+$/i.test(gap)) {
        for (const x of nums) found.push({ start: x.s, end: x.e, n: `${last.b}..${last.c}_${last.v}_${x.n}` });
      } else pendingNotes = nums;  // maybe "... in ch. 1" follows
      last = last && { ...last, end };
      if (!last) last = { end, b: book, c: 0, v: 0 };
      continue;
    }
    if (g.bk) {
      const b = byName.get(g.bk.replace(/\.$/, '').replace(/\s+/g, ' ').toLowerCase());
      if (!b) continue;
      const c = +g.bc;
      if (g.bv) here = { b, c, v: +g.bv };
      else if (chapters[b] === 1) here = { b, c: 1, v: c };          // "Philem. 10-12", "Jude 3"
      else if (c <= chapters[b]) here = { b, c, v: 0 };              // "2 Pet. 2", "Acts 20"
    } else if (g.ch) {
      here = { b: book, c: +g.ch, v: 0 };
    } else if (g.vv) {
      const c = inList && last.c ? last.c : 1;
      cur = inList ? last.b : book;
      // "vv. 9, 22": one link per number, like a verse list
      const parts = [...m[0].matchAll(/\d+(?:[-\u2013]\d+)?[a-c]?/g)];
      parts.forEach((x, i) => {
        found.push({ start: i ? start + x.index : start, end: start + x.index + x[0].length, r: `${cur}.${c}.${parseInt(x[0], 10)}` });
      });
      last = { end, b: cur, c, v: parseInt(parts.at(-1)[0], 10) };
      if (pendingNotes.length) pendingNotes = [];
      continue;
    } else if (g.c) {
      here = { b: cur, c: +g.c, v: +g.v };
    } else if (g.num && !(last?.v && /^\s*,\s*$/.test(gap))) {
      // bare chapter numbers: Psalms "(3 — 9; 11 — 32; 89)", or more chapters after "chs. 1 — 9; 12"
      const chList = last?.c && !last.v && /^\s*;\s*$/.test(gap);
      if (!(chList || (book === 'Psa' && text[start - 1] === '('))) { last = null; continue; }
      const b = chList ? last.b : book;
      if (+g.num > chapters[b]) { last = null; continue; }
      here = { b, c: +g.num, v: 0 };
    } else if (g.num) {
      // a bare number only counts right after a verse ref and a comma: "7:3, 11", "Acts 9:3-6, 15-16"
      if (!(last?.v && /^\s*,\s*$/.test(gap))) { last = null; continue; }
      here = { b: last.b, c: last.c, v: +g.num };
    }
    if (!here) continue;
    // "note 31 in Luke 1" / "note 133 in ch. 5" / "note 1 in 1:1"
    if (pendingNotes.length && last && /^\s+in\s+$/i.test(gap)) {
      // Chapter notes are numbered verse + note: "note 31 in ch. 1" is 1:3 note 1, "note 101" is v. 10 note 1.
      // The phrase "note 31 in ch. 1" is ONE link; with several ("notes 31 and 32 in ch. 1") the last
      // number takes the "in ch. 1" with it. The place itself is not linked again.
      pendingNotes.forEach((x, i) => {
        let v = here.v, k = x.n;
        if (!v) { v = x.n.length > 1 ? +x.n.slice(0, -1) : +x.n; k = x.n.length > 1 ? x.n.slice(-1) : '1'; }
        const last1 = i === pendingNotes.length - 1;
        found.push({ start: x.s, end: last1 ? end : x.e, n: `${here.b}..${here.c}_${v}_${k}` });
      });
      pendingNotes = [];
      last = { end, ...here };
      continue;
    }
    pendingNotes = [];
    found.push({ start, end, r: here.v ? `${here.b}.${here.c}.${here.v}` : `${here.b}.${here.c}` });
    last = { end, ...here };
  }
  return found.sort((a, b) => a.start - b.start);
}

// Wrap references in an HTML string (as made by safeInline) without changing its text.
export function linkRefs(html, book) {
  return html.split(/(<[^>]*>)/).map((part, i) => {
    if (i % 2) return part;
    const refs = scan(part, book);
    let out = '', at = 0;
    for (const x of refs) {
      if (x.start < at) continue;
      out += part.slice(at, x.start);
      const a = x.r ? `data-r="${attr(x.r)}"` : x.n ? `data-n="${attr(x.n)}"` : `data-intro="${attr(x.i)}"`;
      out += `<a class="xref" ${a}>${part.slice(x.start, x.end)}</a>`;
      at = x.end;
    }
    return out + part.slice(at);
  }).join('');
}
