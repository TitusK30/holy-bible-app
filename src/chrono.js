// Chronological order of the Bible: every chapter once, in the order it was lived or written.
// Dates follow the app's Recovery Version-based Story dates (src/story/books.js): Job in the patriarchal age,
// the Psalms among David's and Solomon's history, the prophets beside the kings they served, the books of the
// New Testament by the year each was written. Chapters of Kings and Chronicles run side by side by reign.
// A segment is "Book", "Book 3", or "Book 3-9"; a bare Book is the whole book.
const rg = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SAUL = [34, 52, 54, 56, 57, 59, 63, 142]; // written while David fled from Saul
const SIN = [51, 32]; // after David's sin
const SOLOMON = [72, 127];
const MOSES = [90];
const DAVID = [...rg(1, 89), 101, 103, 108, 109, 110, 138, 139, 140, 141, 143, 144, 145].filter((n) => ![...SAUL, ...SIN, ...SOLOMON, ...MOSES].includes(n));
const LATE = rg(91, 150).filter((n) => ![...DAVID, ...SOLOMON, ...MOSES, ...SAUL, ...SIN].includes(n)); // return from exile and after
const psa = (list) => list.map((n) => `Psa ${n}`);

const SRC = [
  'Gen 1-11', 'Job', 'Gen 12-50', 'Exo', 'Lev', 'Num', ...psa(MOSES), 'Deu', 'Jos', 'Jdg', 'Rut',
  '1Sa 1-24', ...psa(SAUL), '1Sa 25-31', '2Sa 1-4', '1Ch 1-12', '2Sa 5-6', '1Ch 13-16', '2Sa 7', '1Ch 17', '2Sa 8-10', '1Ch 18-19',
  '2Sa 11-12', ...psa(SIN), '2Sa 13-24', '1Ch 20-29', ...psa(DAVID),
  '1Ki 1-4', '2Ch 1', ...psa(SOLOMON), 'Sng', 'Pro 1-24', '1Ki 5-8', '2Ch 2-7', '1Ki 9-10', '2Ch 8-9', '1Ki 11', 'Ecc',
  '1Ki 12-14', '2Ch 10-12', '1Ki 15-16', '2Ch 13-16', '1Ki 17-22', '2Ch 17-20', '2Ki 1-8', '2Ch 21', '2Ki 9-11', '2Ch 22-23',
  'Jon', 'Jol', '2Ki 12-13', '2Ch 24', '2Ki 14', '2Ch 25', 'Amo', 'Hos', '2Ki 15', '2Ch 26-27', 'Isa 1-35', 'Mic',
  '2Ki 16-17', '2Ch 28', '2Ki 18-20', '2Ch 29-32', 'Nam', 'Isa 36-66', 'Pro 25-31',
  '2Ki 21', '2Ch 33', 'Zep', '2Ki 22-23', '2Ch 34-35', 'Jer 1-39', 'Hab', 'Jer 40-52', '2Ki 24-25', '2Ch 36', 'Lam', 'Oba', 'Ezk', 'Dan',
  'Ezr 1-6', 'Hag', 'Zec', ...psa(LATE), 'Est', 'Ezr 7-10', 'Neh', 'Mal',
  'Mat', 'Jas', 'Gal', '1Th', '2Th', '1Co', '2Co', 'Luk', 'Rom', 'Eph', 'Col', 'Phm', 'Php', '1Pe', '1Ti', 'Tit', 'Mrk', 'Act', '2Ti', 'Heb', '2Pe', 'Jud', 'Jhn', '1Jn', '2Jn', '3Jn', 'Rev',
];

// [[book, chapter], ...] for a list of books [{id, chapters}] (the 66 books, in Bible order)
export function chronoChapters(books) {
  const by = Object.fromEntries(books.map((b) => [b.id, b.chapters]));
  const out = [], seen = new Set();
  const add = (id, ch) => { const k = id + '.' + ch; if (by[id] && ch <= by[id] && !seen.has(k)) { seen.add(k); out.push([id, ch]); } };
  for (const s of SRC) {
    const m = /^(\w{3})(?: (\d+)(?:-(\d+))?)?$/.exec(s);
    const id = m[1], a = m[2] ? +m[2] : 1, z = m[3] ? +m[3] : m[2] ? a : by[id];
    for (let ch = a; ch <= z; ch++) add(id, ch);
  }
  // anything a future edit leaves out still gets read, after the rest
  for (const b of books) for (let ch = 1; ch <= b.chapters; ch++) add(b.id, ch);
  return out;
}
