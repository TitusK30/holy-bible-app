// Where a chapter sits in the Bible's story: its era, year and place. Small, so the reader can use it right away;
// the bigger data (events, routes, kings) is in data.js and loads with the Timeline page.
//
// Years are astronomical-style numbers: negative = BC, positive = AD. Dates follow the common conservative
// chronology (Exodus 1446 BC from 1 Kings 6:1; kings after Thiele) and are shown as "c.".
// The first and last eras carry no dates; their numbers only set the order.

// k: [year, position 0..1 inside the era]. Busy years get more room, so chapters come out about equally wide.
export const ERAS = [
  { id: 'begin', name: 'Beginnings', w: 1.6, hue: 262, undated: true, k: [[-3166, 0], [-2166, 1]] },
  { id: 'fathers', name: 'The Patriarchs', w: 2.7, hue: 32, k: [[-2166, 0], [-2091, .04], [-2080, .15], [-2067, .16], [-2060, .28], [-2050, .29], [-2026, .36], [-2006, .37], [-1960, .42], [-1929, .43], [-1909, .55], [-1899, .66], [-1898, .665], [-1886, .76], [-1885, .765], [-1877, .875], [-1876, .88], [-1805, 1]] },
  { id: 'exodus', name: 'The Exodus', w: 2.9, hue: 12, k: [[-1805, 0], [-1526, .06], [-1486, .1], [-1447, .11], [-1446, .33], [-1445.8, .47], [-1445.05, .8], [-1445, 1]] },
  { id: 'wild', name: 'The Wilderness', w: 2.2, hue: 44, k: [[-1445, 0], [-1444.9, .16], [-1444.5, .23], [-1407.5, .33], [-1406.2, .64], [-1406, 1]] },
  { id: 'land', name: 'The Good Land', w: 1.3, hue: 96, k: [[-1406, 0], [-1400, .5], [-1375, 1]] },
  { id: 'judges', name: 'The Judges', w: 1.8, hue: 150, k: [[-1375, 0], [-1100, .74], [-1050, 1]] },
  { id: 'united', name: 'The United Kingdom', w: 2.6, hue: 42, k: [[-1050, 0], [-1010, .4], [-970, .8], [-931, 1]] },
  { id: 'divided', name: 'The Divided Kingdom', w: 2.6, hue: 210, k: [[-931, 0], [-853, .4], [-782, .78], [-722, 1]] },
  { id: 'judah', name: 'Judah Alone', w: 1.7, hue: 236, k: [[-722, 0], [-609, .6], [-586, 1]] },
  { id: 'exile', name: 'The Exile', w: 1.4, hue: 280, k: [[-586, 0], [-538, 1]] },
  { id: 'return', name: 'The Return', w: 2.1, hue: 170, k: [[-538, 0], [-515, .3], [-483, .32], [-473, .56], [-458, .58], [-457, .68], [-445, .7], [-430, 1]] },
  { id: 'between', name: 'Between the Testaments', w: 1.1, hue: 215, k: [[-430, 0], [-6, 1]] },
  { id: 'christ', name: 'The Life of Christ', w: 4.8, hue: 350, k: [[-6, 0], [-4, .09], [8, .11], [26.7, .12], [27.9, .19], [28.5, .32], [29.2, .42], [29.75, .52], [30, .62], [30.2, .73], [30.28, .83], [30.31, .88], [30.35, .95], [30.4, 1]] },
  { id: 'church', name: 'The Early Church', w: 3.4, hue: 200, k: [[30.4, 0], [34, .16], [44, .27], [47, .31], [49, .39], [52, .51], [57, .66], [62, .82], [70, .92], [100, 1]] },
  { id: 'come', name: 'Things to Come', w: 1.6, hue: 46, undated: true, k: [[100, 0], [200, 1]] },
];
let at = 0;
ERAS.forEach((e, i) => { e.i = i; e.p0 = at; at += e.w; e.p1 = at; e.y0 = e.k[0][0]; e.y1 = e.k[e.k.length - 1][0]; });
export const TOTAL = at;
export const eraOfYear = (y) => ERAS.find((e) => y < e.y1) || ERAS[ERAS.length - 1];
export const eraOfP = (p) => ERAS.find((e) => p < e.p1) || ERAS[ERAS.length - 1];
export function toP(y) {
  const e = eraOfYear(y), k = e.k;
  y = Math.max(ERAS[0].y0, Math.min(ERAS[ERAS.length - 1].y1, y));
  let i = 1; while (i < k.length - 1 && y > k[i][0]) i++;
  const [a, fa] = k[i - 1], [b, fb] = k[i];
  return e.p0 + e.w * (fa + (fb - fa) * (y - a) / (b - a));
}
export function toYear(p) {
  const e = eraOfP(p), f = Math.max(0, Math.min(1, (p - e.p0) / e.w)), k = e.k;
  let i = 1; while (i < k.length - 1 && f > k[i][1]) i++;
  const [a, fa] = k[i - 1], [b, fb] = k[i];
  return a + (b - a) * (f - fa) / (fb - fa);
}
export function fmtYear(y, c = true) {
  if (y < -2166 || y > 100) return '';
  const n = Math.max(1, Math.abs(y < 0 ? Math.round(y - 1e-6) : Math.floor(y + 1e-6)));
  return (c ? 'c. ' : '') + (y < 0 ? `${n} BC` : `AD ${n}`);
}
export const eraDates = (e) => (e.undated ? '' : e.y0 > 0 ? `AD ${Math.floor(e.y0)} – ${Math.floor(e.y1)}` : `${Math.abs(Math.round(e.y0))}${e.y0 < 0 && e.y1 > 0 ? ' BC' : ''} – ${e.y1 > 0 ? 'AD ' : ''}${Math.abs(Math.floor(e.y1))}${e.y1 < 0 ? ' BC' : ''}`);

// book: [first chapter, last chapter, year from, year to, options]. n: chapters follow the story (they get their own
// places on the line). Otherwise the whole book covers the span. q: scholars differ on the date.
const N = 1;
export const SPANS = {
  Gen: [[1, 11, -3166, -2180, N], [12, 16, -2091, -2080, N], [17, 21, -2067, -2060, N], [22, 24, -2050, -2026, N], [25, 26, -2006, -1960, N], [27, 31, -1929, -1909, N], [32, 36, -1909, -1899, N], [37, 40, -1898, -1886, N], [41, 45, -1885, -1877, N], [46, 50, -1876, -1805, N]],
  Exo: [[1, 1, -1700, -1527, N], [2, 2, -1526, -1486, N], [3, 12, -1447, -1446, N], [13, 18, -1446, -1445.8, N], [19, 40, -1445.8, -1445.05, N]],
  Lev: [[1, 27, -1445.05, -1445, N]],
  Num: [[1, 10, -1445, -1444.9, N], [11, 14, -1444.9, -1444.5, N], [15, 19, -1444.5, -1407.5, N], [20, 36, -1407.5, -1406.2, N]],
  Deu: [[1, 34, -1406.2, -1406, N]],
  Jos: [[1, 12, -1406, -1400, N], [13, 24, -1400, -1375, N]],
  Jdg: [[1, 21, -1375, -1075, N]],
  Rut: [[1, 4, -1130, -1100, N]],
  '1Sa': [[1, 8, -1105, -1050, N], [9, 31, -1050, -1010, N]],
  '2Sa': [[1, 24, -1010, -971, N]],
  '1Ki': [[1, 11, -970, -931, N], [12, 22, -931, -853, N]],
  '2Ki': [[1, 13, -853, -782, N], [14, 17, -782, -722, N], [18, 25, -715, -586, N]],
  '1Ch': [[10, 29, -1010, -970, N]],
  '2Ch': [[1, 9, -970, -931, N], [10, 20, -931, -848, N], [21, 28, -848, -723, N], [29, 36, -715, -586, N]],
  Ezr: [[1, 6, -538, -515, N], [7, 10, -458, -457, N]],
  Neh: [[1, 13, -445, -432, N]],
  Est: [[1, 10, -483, -473, N]],
  Psa: [[1, 150, -1010, -971]], Pro: [[1, 31, -970, -931]], Ecc: [[1, 12, -945, -931]], Sng: [[1, 8, -970, -950]],
  Isa: [[1, 66, -740, -681]], Jer: [[1, 52, -627, -580]], Lam: [[1, 5, -586, -584]], Ezk: [[1, 48, -593, -571]], Dan: [[1, 12, -605, -536]],
  Hos: [[1, 14, -755, -715]], Amo: [[1, 9, -765, -755]], Jon: [[1, 4, -782, -760]], Mic: [[1, 7, -735, -700]],
  Nam: [[1, 3, -660, -640]], Zep: [[1, 3, -632, -625]], Hab: [[1, 3, -609, -603]], Hag: [[1, 2, -520, -519]], Zec: [[1, 14, -520, -516]], Mal: [[1, 4, -440, -430]],
  Mat: [[1, 2, -6, -4, N], [3, 4, 26.7, 27.9, N], [5, 13, 27.9, 29.2, N], [14, 18, 29.2, 29.8, N], [19, 20, 29.8, 30.2, N], [21, 28, 30.2, 30.4, N]],
  Mrk: [[1, 1, 26.7, 27.9, N], [2, 5, 27.9, 29.2, N], [6, 9, 29.2, 29.8, N], [10, 10, 29.8, 30.2, N], [11, 16, 30.2, 30.4, N]],
  Luk: [[1, 2, -6, -4, N], [3, 4, 26.7, 27.9, N], [5, 8, 27.9, 29.2, N], [9, 9, 29.2, 29.8, N], [10, 18, 29.8, 30.2, N], [19, 24, 30.2, 30.4, N]],
  Jhn: [[1, 4, 26.7, 27.9, N], [5, 5, 28, 29.1, N], [6, 6, 29.2, 29.5, N], [7, 11, 29.75, 30.2, N], [12, 21, 30.2, 30.4, N]],
  Act: [[1, 7, 30.4, 34, N], [8, 12, 34, 44, N], [13, 14, 47, 48.6, N], [15, 15, 48.6, 49.4, N], [16, 18, 49.4, 52, N], [19, 20, 53, 57, N], [21, 26, 57, 59.4, N], [27, 28, 59.4, 62, N]],
  Jas: [[1, 5, 45, 49]], Gal: [[1, 6, 48.5, 54]], '1Th': [[1, 5, 50.5, 51.5]], '2Th': [[1, 3, 51, 52]], '1Co': [[1, 16, 55, 56]], '2Co': [[1, 13, 56, 56.8]], Rom: [[1, 16, 56.8, 57.4]],
  Eph: [[1, 6, 60, 62]], Php: [[1, 4, 61, 62]], Col: [[1, 4, 60, 62]], Phm: [[1, 1, 60, 62]], '1Ti': [[1, 6, 62.5, 65]], Tit: [[1, 3, 63, 65]], '2Ti': [[1, 4, 65, 67.5]],
  '1Pe': [[1, 5, 62, 65]], '2Pe': [[1, 3, 65, 68]], Heb: [[1, 13, 64, 69]], Jud: [[1, 1, 66, 70]], '1Jn': [[1, 5, 85, 95]], '2Jn': [[1, 1, 85, 95]], '3Jn': [[1, 1, 85, 95]],
  Rev: [[1, 3, 94, 96], [4, 22, 104, 198, N]],
};
// Dates that are really open: drawn dashed and said so. Books with no safe date at all (Job, Joel, Obadiah) stay off the line.
export const DEBATED = new Set(['Gal', 'Jas', 'Jon', 'Nam', 'Heb', '2Pe', 'Jud']);

// Psalms whose own title (or words) name the moment
const PSA = { 3: -979, 7: -1014, 18: -1000, 34: -1014, 51: -992, 52: -1014, 54: -1013, 56: -1014, 57: -1013, 59: -1015, 60: -998, 63: -1013, 90: -1420, 137: -580, 142: -1013 };
const PSA_AT = { 34: 'Gath', 51: 'Jerusalem', 52: 'Nob', 54: 'Ziph', 56: 'Gath', 57: 'Adullam', 59: 'Gibeah', 137: 'Babylon', 142: 'Adullam' };

// "3-5 Gilgal|6 Jericho": the main place of a chapter, only where the text names one
const AT_SRC = {
  Gen: '8 Ararat|11 Babylon|12 Shechem|13 Hebron|14-15 Hebron|17-18 Hebron|20 Gerar|21 Beer-sheba|22 Jerusalem|23 Hebron|24 Haran|25 Hebron|26-27 Beer-sheba|28 Bethel|29-30 Haran|31 Gilead|32 Penuel|33-34 Shechem|35 Bethel|36 Mount Seir|37 Dothan|39-41 Egypt|42-44 Egypt|45-50 Goshen',
  Exo: '1 Rameses|2 Midian|3-4 Mount Sinai|5-11 Egypt|12 Rameses|13 Succoth|14-15 Red Sea|16 Wilderness of Sin|17 Rephidim|18-40 Mount Sinai',
  Lev: '1-27 Mount Sinai',
  Num: '1-10 Mount Sinai|12 Hazeroth|13-14 Kadesh-barnea|20 Kadesh-barnea|21 Heshbon|22-36 Plains of Moab',
  Deu: '1-33 Plains of Moab|34 Mount Nebo',
  Jos: '1-2 Plains of Moab|3-5 Gilgal|6 Jericho|7-8 Ai|9-10 Gibeon|11 Hazor|14 Gilgal|15 Hebron|18-19 Shiloh|21-22 Shiloh|24 Shechem',
  Jdg: '4-5 Mount Tabor|6 Ophrah|7 Jezreel|9 Shechem|13-14 Zorah|16 Gaza|18 Dan|19-20 Gibeah|21 Shiloh',
  Rut: '1-4 Bethlehem',
  '1Sa': '1-3 Shiloh|4 Aphek|5 Ashdod|6 Beth-shemesh|7 Mizpah|8-9 Ramah|10 Mizpah|11 Jabesh-gilead|12 Gilgal|13-14 Michmash|15 Gilgal|16 Bethlehem|17 Valley of Elah|18-20 Gibeah|21 Nob|22 Adullam|23 Keilah|24 En-gedi|26 Ziph|27 Ziklag|28 En-dor|29 Aphek|30 Ziklag|31 Mount Gilboa',
  '2Sa': '1 Ziklag|2-4 Hebron|5-16 Jerusalem|17-19 Mahanaim|20 Jerusalem|22-24 Jerusalem',
  '1Ki': '1-2 Jerusalem|3 Gibeon|4-11 Jerusalem|12 Shechem|13 Bethel|14 Tirzah|15 Jerusalem|16 Samaria|17 Zarephath|18 Mount Carmel|19 Mount Sinai|20 Samaria|21 Jezreel|22 Ramoth-gilead',
  '2Ki': '1 Samaria|2 Jericho|4 Shunem|5 Samaria|6 Dothan|7 Samaria|8 Damascus|9 Jezreel|10 Samaria|11-12 Jerusalem|13 Samaria|14 Jerusalem|15 Samaria|16 Jerusalem|17 Samaria|18-25 Jerusalem',
  '1Ch': '10 Mount Gilboa|11 Jerusalem|13 Kiriath-jearim|14-19 Jerusalem|21-29 Jerusalem',
  '2Ch': '1 Gibeon|2-9 Jerusalem|10 Shechem|11-17 Jerusalem|18 Ramoth-gilead|19-36 Jerusalem',
  Ezr: '1 Babylon|2-6 Jerusalem|7-8 Babylon|9-10 Jerusalem', Neh: '1 Susa|2-13 Jerusalem', Est: '1-10 Susa',
  Isa: '1-66 Jerusalem', Jer: '1-39 Jerusalem|40-41 Mizpah|43-44 Tahpanhes|52 Jerusalem', Lam: '1-5 Jerusalem', Ezk: '1-48 Babylon', Dan: '1-7 Babylon|8 Susa|9 Babylon',
  Hos: '1-14 Samaria', Amo: '1-9 Bethel', Jon: '1 Joppa|3-4 Nineveh', Mic: '1-7 Jerusalem', Nam: '1-3 Nineveh', Zep: '1-3 Jerusalem', Hab: '1-3 Jerusalem', Hag: '1-2 Jerusalem', Zec: '1-14 Jerusalem', Mal: '1-4 Jerusalem',
  Mat: '2 Bethlehem|3 Bethany beyond the Jordan|4 Capernaum|5-7 Sea of Galilee|8-9 Capernaum|11-13 Capernaum|14 Gennesaret|15 Tyre|16 Caesarea Philippi|17-18 Capernaum|20 Jericho|21-28 Jerusalem',
  Mrk: '1-3 Capernaum|4 Sea of Galilee|5 Gergesa|6 Bethsaida|7 Tyre|8 Caesarea Philippi|9 Capernaum|10 Jericho|11-16 Jerusalem',
  Luk: '1 Jerusalem|2 Bethlehem|3 Bethany beyond the Jordan|4 Nazareth|5 Sea of Galilee|6 Capernaum|7 Nain|8 Sea of Galilee|9 Bethsaida|10 Bethany|18-19 Jericho|20-23 Jerusalem|24 Emmaus',
  Jhn: '1 Bethany beyond the Jordan|2 Cana|3 Jerusalem|4 Sychar|5 Jerusalem|6 Capernaum|7-10 Jerusalem|11 Bethany|12-20 Jerusalem|21 Sea of Galilee',
  Act: '1-7 Jerusalem|8 Samaria|9 Damascus|10 Caesarea|11 Antioch|12 Jerusalem|13 Pisidian Antioch|14 Lystra|15 Jerusalem|16 Philippi|17 Athens|18 Corinth|19 Ephesus|20 Miletus|21-23 Jerusalem|24-26 Caesarea|27 Fair Havens|28 Rome',
  Rom: '1-16 Corinth', '1Co': '1-16 Ephesus', '2Co': '1-13 Macedonia', Eph: '1-6 Rome', Php: '1-4 Rome', Col: '1-4 Rome', Phm: '1 Rome',
  '1Th': '1-5 Corinth', '2Th': '1-3 Corinth', '1Ti': '1-6 Macedonia', '2Ti': '1-4 Rome', '1Jn': '1-5 Ephesus', '2Jn': '1 Ephesus', '3Jn': '1 Ephesus', Rev: '1-3 Patmos',
};
const LETTERS = new Set('Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split(' '));
export function placeOf(book, ch) {
  if (book === 'Psa') return PSA_AT[ch] || null;
  for (const part of (AT_SRC[book] || '').split('|')) {
    const m = /^(\d+)(?:-(\d+))? (.+)$/.exec(part);
    if (m && ch >= +m[1] && ch <= +(m[2] || m[1])) return m[3];
  }
  return null;
}
// { p, y, era, date, place, letter } or null when the chapter has no safe place on the line
export function whereIs(book, ch) {
  let y = null, spread = false;
  if (book === 'Psa') { if (PSA[ch] == null) return null; y = PSA[ch]; } else {
    const s = (SPANS[book] || []).find((x) => ch >= x[0] && ch <= x[1]);
    if (!s) return null;
    // chapters that follow the story sit in their own spot; other books sit in the middle of their span
    if (s[4]) { const a = toP(s[2]), b = toP(s[3] - 1e-7); y = toYear(a + (b - a) * (ch - s[0] + 0.5) / (s[1] - s[0] + 1)); } else { y = (s[2] + s[3]) / 2; spread = s[3] - s[2] > 12 ? [s[2], s[3]] : false; }
  }
  const era = eraOfYear(y);
  let date = '';
  if (book === 'Jdg' || book === 'Rut') date = 'Days of the judges';
  else if (era.undated) date = '';
  else if (spread) date = spread[1] < 0 ? `c. ${-spread[0]}–${-spread[1]} BC` : `c. AD ${spread[0]}–${spread[1]}`;
  else if (era.id === 'christ' && y > 26) date = y > 30.19 ? 'c. AD 30–33' : `c. AD ${Math.floor(y)}`;
  else if (book === 'Num' && ch > 14 && ch < 20) date = 'c. 1445–1407 BC';
  else if (era.id === 'fathers') date = fmtYear(Math.round(y / 10) * 10);
  else date = fmtYear(era.id === 'judah' || era.id === 'divided' || era.id === 'united' ? Math.round(y / 5) * 5 : y);
  return { p: toP(y), y, era, date, place: placeOf(book, ch), letter: LETTERS.has(book) && !(book === 'Rev' && ch > 3) };
}
