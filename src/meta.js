// Book sections (with a calm color for each) and the verse-of-the-day list.
export const SECTIONS = [
  { id: 'law', name: 'Pentateuch', color: '#b08a4f', books: 'Gen Exo Lev Num Deu' },
  { id: 'hist', name: 'History', color: '#8a9a6b', books: 'Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est' },
  { id: 'poetry', name: 'Poetry & Wisdom', color: '#a27a9c', books: 'Job Psa Pro Ecc Sng' },
  { id: 'major', name: 'Major Prophets', color: '#5f8aa6', books: 'Isa Jer Lam Ezk Dan' },
  { id: 'minor', name: 'Minor Prophets', color: '#6f9c9a', books: 'Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal' },
  { id: 'gospels', name: 'Gospels', color: '#b0605a', books: 'Mat Mrk Luk Jhn' },
  { id: 'acts', name: 'Acts', color: '#c08a5b', books: 'Act' },
  { id: 'pauline', name: "Paul's Epistles", color: '#7a7fae', books: 'Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm' },
  { id: 'general', name: 'General Epistles', color: '#8f8a7a', books: 'Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud' },
  { id: 'rev', name: 'Revelation', color: '#9c6b8a', books: 'Rev' },
].map((s) => ({ ...s, books: s.books.split(' ') }));
const bySection = {};
SECTIONS.forEach((s) => s.books.forEach((b) => { bySection[b] = s; }));
export const sectionOf = (bookId) => bySection[bookId];

// Verse of the day: a new verse every day at 4:00 AM US Central time.
const VOTD = `Jhn.3.16 Jhn.1.1 Jhn.1.14 Jhn.1.12 Jhn.1.16 Jhn.4.24 Jhn.6.35 Jhn.6.57 Jhn.6.63 Jhn.7.38 Jhn.8.12 Jhn.8.32 Jhn.10.10 Jhn.10.28
Jhn.11.25 Jhn.12.24 Jhn.14.6 Jhn.14.19 Jhn.14.20 Jhn.14.23 Jhn.15.4 Jhn.15.5 Jhn.15.7 Jhn.16.13 Jhn.17.3 Jhn.17.21 Jhn.20.22 Jhn.20.31
Rom.1.16 Rom.3.23 Rom.5.1 Rom.5.8 Rom.5.10 Rom.5.17 Rom.6.4 Rom.6.23 Rom.8.1 Rom.8.2 Rom.8.6 Rom.8.10 Rom.8.14 Rom.8.16 Rom.8.28 Rom.8.29
Rom.8.31 Rom.8.37 Rom.8.38 Rom.10.9 Rom.10.13 Rom.11.36 Rom.12.1 Rom.12.2 Rom.12.5 Rom.14.17 Rom.15.13 Rom.16.20
1Co.1.9 1Co.1.30 1Co.2.9 1Co.2.12 1Co.3.11 1Co.3.16 1Co.6.17 1Co.10.13 1Co.12.13 1Co.13.4 1Co.13.13 1Co.15.10 1Co.15.45 1Co.15.58
2Co.3.17 2Co.3.18 2Co.4.6 2Co.4.7 2Co.4.16 2Co.4.17 2Co.5.17 2Co.5.21 2Co.9.8 2Co.12.9 2Co.13.14
Gal.1.15 Gal.1.16 Gal.2.20 Gal.3.26 Gal.4.6 Gal.4.19 Gal.5.16 Gal.5.22 Gal.5.25 Gal.6.15
Eph.1.3 Eph.1.7 Eph.1.17 Eph.1.22 Eph.1.23 Eph.2.8 Eph.2.10 Eph.2.22 Eph.3.16 Eph.3.17 Eph.3.19 Eph.3.20 Eph.4.13 Eph.4.15 Eph.4.32 Eph.5.18 Eph.5.26 Eph.6.10 Eph.6.18
Php.1.6 Php.1.19 Php.1.21 Php.2.5 Php.2.13 Php.3.8 Php.3.10 Php.3.13 Php.3.14 Php.4.4 Php.4.6 Php.4.7 Php.4.8 Php.4.13 Php.4.19
Col.1.13 Col.1.15 Col.1.18 Col.1.27 Col.2.9 Col.3.1 Col.3.2 Col.3.4 Col.3.10 Col.3.11 Col.3.15 Col.3.16 Col.3.23
1Th.5.16 1Th.5.17 1Th.5.18 1Th.5.23 2Th.3.3 1Ti.1.5 1Ti.3.15 1Ti.3.16 1Ti.4.12 1Ti.6.12 2Ti.1.7 2Ti.2.22 2Ti.3.16 2Ti.4.7 2Ti.4.22 Tit.2.11 Tit.3.5
Heb.2.10 Heb.4.12 Heb.4.16 Heb.7.25 Heb.10.24 Heb.11.1 Heb.11.6 Heb.12.1 Heb.12.2 Heb.13.5 Heb.13.8
Jas.1.5 Jas.1.17 Jas.1.22 Jas.4.8 1Pe.1.3 1Pe.1.23 1Pe.2.2 1Pe.2.5 1Pe.2.9 1Pe.4.10 1Pe.5.7 2Pe.1.3 2Pe.1.4 2Pe.3.18
1Jn.1.3 1Jn.1.7 1Jn.1.9 1Jn.2.27 1Jn.3.1 1Jn.3.2 1Jn.4.8 1Jn.4.16 1Jn.4.19 1Jn.5.4 1Jn.5.11 1Jn.5.12 Jud.1.20 Jud.1.21
Rev.1.5 Rev.2.7 Rev.3.20 Rev.3.21 Rev.4.11 Rev.19.7 Rev.21.2 Rev.21.4 Rev.21.5 Rev.22.1 Rev.22.14 Rev.22.17 Rev.22.20 Rev.22.21
Mat.4.4 Mat.5.3 Mat.5.6 Mat.5.8 Mat.5.14 Mat.6.6 Mat.6.33 Mat.6.34 Mat.7.7 Mat.11.28 Mat.11.29 Mat.16.18 Mat.18.20 Mat.22.37 Mat.28.19 Mat.28.20
Mrk.10.45 Mrk.11.24 Mrk.12.30 Luk.1.37 Luk.6.38 Luk.9.23 Luk.10.42 Luk.12.32 Luk.15.20 Luk.19.10 Act.1.8 Act.2.42 Act.2.46 Act.4.12 Act.16.31 Act.20.24
Gen.1.1 Gen.1.26 Gen.2.7 Gen.2.9 Gen.12.2 Gen.28.15 Exo.3.14 Exo.14.14 Exo.15.2 Exo.33.14 Num.6.24 Num.6.25 Num.6.26 Deu.6.5 Deu.31.6 Deu.33.27
Jos.1.8 Jos.1.9 Jos.24.15 1Sa.16.7 2Sa.22.31 1Ch.16.11 1Ch.16.34 2Ch.7.14 Neh.8.10 Job.19.25 Job.42.5
Psa.1.1 Psa.1.2 Psa.1.3 Psa.4.8 Psa.16.11 Psa.18.2 Psa.19.14 Psa.23.1 Psa.23.4 Psa.23.6 Psa.27.1 Psa.27.4 Psa.34.8 Psa.36.8 Psa.36.9 Psa.37.4
Psa.42.1 Psa.46.1 Psa.46.10 Psa.51.10 Psa.55.22 Psa.63.1 Psa.73.25 Psa.73.26 Psa.84.4 Psa.84.11 Psa.90.12 Psa.91.1 Psa.92.12 Psa.103.1 Psa.103.2
Psa.110.3 Psa.118.24 Psa.119.11 Psa.119.105 Psa.119.130 Psa.121.1 Psa.121.2 Psa.133.1 Psa.133.3 Psa.139.14 Psa.139.23 Psa.143.8 Psa.145.18 Psa.147.3 Psa.150.6
Pro.3.5 Pro.3.6 Pro.4.18 Pro.4.23 Pro.16.3 Pro.18.10 Pro.27.17 Ecc.3.11 Sng.1.4 Sng.8.6
Isa.9.6 Isa.12.3 Isa.26.3 Isa.40.31 Isa.41.10 Isa.43.2 Isa.53.5 Isa.55.1 Isa.55.11 Isa.61.10 Jer.15.16 Jer.29.11 Jer.31.3 Jer.33.3
Lam.3.22 Lam.3.23 Ezk.36.26 Ezk.36.27 Dan.12.3 Hos.6.3 Hos.14.5 Joe.2.28 Mic.6.8 Hab.3.17 Hab.3.18 Zep.3.17 Zec.4.6 Mal.3.10 Mal.4.2`
  .replace('Joe.', 'Jol.').split(/\s+/);

export function verseOfTheDay(now = new Date()) {
  // the "day" rolls over at 4 AM in America/Chicago
  const shifted = new Date(now.getTime() - 4 * 3600 * 1000);
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(shifted);
  const day = Math.floor(Date.parse(ymd + 'T00:00:00Z') / 86400000);
  const [book, ch, v] = VOTD[((day * 37) % VOTD.length + VOTD.length) % VOTD.length].split('.');
  return { book, ch: +ch, v: +v, ymd };
}
export const VOTD_REFS = VOTD;
