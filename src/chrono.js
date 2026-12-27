// Chronological order of the Bible: whole books, each one placed by the year it was written. Nothing is split or interleaved.
// Dates are the app's own Recovery Version-based "written" dates (src/story/books.js). Job comes first (c. 2000 BC).
// Books written in the same period keep Bible order, except Song of Songs, Proverbs, Ecclesiastes (Solomon's youth, middle and old age).
const ORDER = ('Job Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa Psa Sng Pro Ecc Jon Jol Amo Hos Mic Nam Isa Zep Jer Hab Lam Oba Ezk 1Ki 2Ki Dan Hag Zec Est 1Ch 2Ch Ezr Neh Mal '
  + 'Mat Jas Gal 1Th 2Th 1Co Luk 2Co Rom Eph Php Col Phm 1Pe 1Ti Tit Mrk Act 2Ti Heb 2Pe Jud Jhn 1Jn 2Jn 3Jn Rev').split(' ');
export const CHRONO_BOOKS = ORDER;

// [[book, chapter], ...] for a list of books [{id, chapters}] (the 66 books, in Bible order)
export function chronoChapters(books) {
  const by = Object.fromEntries(books.map((b) => [b.id, b.chapters]));
  const rest = books.map((b) => b.id).filter((id) => !ORDER.includes(id)); // a book this list doesn't know goes last
  return [...ORDER, ...rest].filter((id) => by[id]).flatMap((id) => Array.from({ length: by[id] }, (_, i) => [id, i + 1]));
}
