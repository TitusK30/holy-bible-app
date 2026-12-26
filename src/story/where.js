// Where a chapter sits in the Bible's story: its era, year and place. Small, so the reader can use it right away;
// the bigger data (events, routes, kings) is in data.js and loads with the Timeline page.
//
// Years are astronomical-style numbers: negative = BC, positive = AD. Dates follow the Recovery Version
// (its book introductions and footnotes: Exodus 1491 BC, David 1056, the fall 588); years it does not give are
// filled in from the same older count, so that they agree with it. The crucifixion, AD 33, is worked out: thirty-three
// and a half years, Pilate AD 26-35, and the church in Jerusalem by about 34 (Life-study of Philemon 2). Shown as "c.".
// The first and last eras carry no dates; their numbers only set the order.

// k: [year, position 0..1 inside the era]. Busy years get more room, so chapters come out about equally wide.
export const ERAS = [
  { id: 'begin', name: 'Beginnings', w: 1.6, hue: 262, undated: true, k: [[-2996, 0], [-1996, 1]] },
  { id: 'fathers', name: 'The Patriarchs', w: 2.7, hue: 32, k: [[-1996, 0], [-1921, .04], [-1910, .15], [-1897, .16], [-1890, .28], [-1880, .29], [-1856, .36], [-1836, .37], [-1790, .42], [-1760, .43], [-1740, .55], [-1729, .66], [-1728, .665], [-1716, .76], [-1715, .765], [-1707, .875], [-1706, .88], [-1635, 1]] },
  { id: 'exodus', name: 'The Exodus', w: 2.9, hue: 12, k: [[-1635, 0], [-1571, .06], [-1531, .1], [-1492, .11], [-1491, .33], [-1490.8, .47], [-1490.05, .8], [-1490, 1]] },
  { id: 'wild', name: 'The Wilderness', w: 2.2, hue: 44, k: [[-1490, 0], [-1489.9, .16], [-1489.5, .23], [-1452.45, .33], [-1452.1, .64], [-1452, 1]] },
  { id: 'land', name: 'The Good Land', w: 1.3, hue: 96, k: [[-1452, 0], [-1445.4, .5], [-1425, 1]] },
  { id: 'judges', name: 'The Judges', w: 1.8, hue: 150, k: [[-1425, 0], [-1171, .66], [-1096, 1]] },
  { id: 'united', name: 'The United Kingdom', w: 2.6, hue: 42, k: [[-1096, 0], [-1056, .4], [-1015, .8], [-975, 1]] },
  { id: 'divided', name: 'The Divided Kingdom', w: 2.6, hue: 210, k: [[-975, 0], [-896, .4], [-862, .72], [-758, .84], [-726, .93], [-721, 1]] },
  { id: 'judah', name: 'Judah Alone', w: 1.7, hue: 236, k: [[-721, 0], [-610, .6], [-588, 1]] },
  { id: 'exile', name: 'The Exile', w: 1.4, hue: 280, k: [[-588, 0], [-536, 1]] },
  { id: 'return', name: 'The Return', w: 2.1, hue: 170, k: [[-536, 0], [-515, .3], [-484, .32], [-474, .56], [-458, .58], [-457, .68], [-445.5, .7], [-430, 1]] },
  { id: 'between', name: 'Between the Testaments', w: 1.1, hue: 215, k: [[-430, 0], [-3, 1]] },
  { id: 'christ', name: 'The Life of Christ', w: 4.8, hue: 350, k: [[-3, 0], [-.9, .09], [12.3, .11], [29.7, .12], [30.9, .19], [31.5, .32], [32.2, .42], [32.75, .52], [33, .62], [33.2, .73], [33.28, .83], [33.31, .88], [33.35, .95], [33.4, 1]] },
  { id: 'church', name: 'The Early Church', w: 3.4, hue: 200, k: [[33.4, 0], [36, .16], [43, .27], [47, .31], [51, .39], [55, .51], [60, .66], [64, .82], [70, .92], [100, 1]] },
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
  if (y < -1996 || y > 100) return '';
  const n = Math.max(1, Math.abs(y < 0 ? Math.round(y - 1e-6) : Math.floor(y + 1e-6)));
  return (c ? 'c. ' : '') + (y < 0 ? `${n} BC` : `AD ${n}`);
}
export const eraDates = (e) => (e.undated ? '' : e.y0 > 0 ? `AD ${Math.floor(e.y0)} – ${Math.floor(e.y1)}` : `${Math.abs(Math.round(e.y0))}${e.y0 < 0 && e.y1 > 0 ? ' BC' : ''} – ${e.y1 > 0 ? 'AD ' : ''}${Math.abs(Math.floor(e.y1))}${e.y1 < 0 ? ' BC' : ''}`);

// book: [first chapter, last chapter, year from, year to, options]. n: chapters follow the story (they get their own
// places on the line). Otherwise the whole book covers the span. q: scholars differ on the date.
const N = 1;
export const SPANS = {
  Gen: [[1, 11, -2996, -2010, N], [12, 16, -1921, -1910, N], [17, 21, -1897, -1890, N], [22, 24, -1880, -1856, N], [25, 26, -1836, -1790, N], [27, 31, -1760, -1740, N], [32, 36, -1740, -1729, N], [37, 40, -1728, -1716, N], [41, 45, -1715, -1707, N], [46, 50, -1706, -1635, N]],
  Exo: [[1, 1, -1612, -1572, N], [2, 2, -1571, -1531, N], [3, 12, -1492, -1491, N], [13, 18, -1491, -1490.8, N], [19, 40, -1490.8, -1490.05, N]],
  Lev: [[1, 27, -1490.05, -1490, N]],
  Num: [[1, 10, -1490, -1489.9, N], [11, 14, -1489.9, -1489.5, N], [15, 19, -1489.5, -1452.45, N], [20, 36, -1452.45, -1452.1, N]],
  Deu: [[1, 34, -1452.1, -1452, N]],
  Jos: [[1, 12, -1452, -1445.4, N], [13, 24, -1445.4, -1426, N]],
  Jdg: [[1, 21, -1425, -1120, N]],
  Rut: [[1, 4, -1322, -1312, N]],
  '1Sa': [[1, 8, -1171, -1096, N], [9, 31, -1096, -1056, N]],
  '2Sa': [[1, 24, -1056, -1016, N]],
  '1Ki': [[1, 11, -1015, -975, N], [12, 22, -975, -897, N]],
  '2Ki': [[1, 13, -897, -825, N], [14, 17, -825, -721, N], [18, 25, -721, -588, N]],
  '1Ch': [[10, 29, -1056, -1015, N]],
  '2Ch': [[1, 9, -1015, -975, N], [10, 20, -975, -889, N], [21, 28, -889, -726, N], [29, 36, -726, -588, N]],
  Ezr: [[1, 6, -536, -515, N], [7, 10, -458, -457, N]],
  Neh: [[1, 13, -445.4, -433, N]],
  Est: [[1, 10, -484, -474, N]],
  Psa: [[1, 150, -1056, -1015]], Pro: [[1, 31, -1000, -1000]], Ecc: [[1, 12, -977, -977]], Sng: [[1, 8, -1000, -1000]],
  Isa: [[1, 66, -760, -696]], Jer: [[1, 52, -629, -588]], Lam: [[1, 5, -588, -587.4]], Ezk: [[1, 48, -595, -573]], Dan: [[1, 12, -606, -534]],
  Hos: [[1, 14, -785, -725]], Amo: [[1, 9, -787, -787]], Jon: [[1, 4, -862, -862]], Mic: [[1, 7, -750, -710]],
  Nam: [[1, 3, -713, -713]], Zep: [[1, 3, -630, -630]], Hab: [[1, 3, -626, -626]], Hag: [[1, 2, -520, -520]], Zec: [[1, 14, -520, -518]], Mal: [[1, 4, -430.4, -430.2]],
  Mat: [[1, 2, -3, -.9, N], [3, 4, 29.7, 30.9, N], [5, 13, 30.9, 32.2, N], [14, 18, 32.2, 32.8, N], [19, 20, 32.8, 33.2, N], [21, 28, 33.2, 33.4, N]],
  Mrk: [[1, 1, 29.7, 30.9, N], [2, 5, 30.9, 32.2, N], [6, 9, 32.2, 32.8, N], [10, 10, 32.8, 33.2, N], [11, 16, 33.2, 33.4, N]],
  Luk: [[1, 2, -3, -.9, N], [3, 4, 29.7, 30.9, N], [5, 8, 30.9, 32.2, N], [9, 9, 32.2, 32.8, N], [10, 18, 32.8, 33.2, N], [19, 24, 33.2, 33.4, N]],
  Jhn: [[1, 4, 29.7, 30.9, N], [5, 5, 31, 32.1, N], [6, 6, 32.2, 32.5, N], [7, 11, 32.75, 33.2, N], [12, 21, 33.2, 33.4, N]],
  Act: [[1, 7, 33.4, 34.8, N], [8, 12, 34.8, 44.9, N], [13, 14, 47, 48.6, N], [15, 15, 50.6, 51.4, N], [16, 18, 51.6, 55, N], [19, 20, 56, 60, N], [21, 26, 60, 61.6, N], [27, 28, 61.6, 64, N]],
  Jas: [[1, 5, 50, 50]], Gal: [[1, 6, 54, 54]], '1Th': [[1, 5, 54, 54]], '2Th': [[1, 3, 54, 54]], '1Co': [[1, 16, 59, 59]], '2Co': [[1, 13, 60, 60]], Rom: [[1, 16, 60, 60.2]],
  Eph: [[1, 6, 64, 64]], Php: [[1, 4, 64, 64]], Col: [[1, 4, 64, 64]], Phm: [[1, 1, 64, 64]], '1Ti': [[1, 6, 65, 65]], Tit: [[1, 3, 65, 65]], '2Ti': [[1, 4, 67, 67]],
  '1Pe': [[1, 5, 64, 64]], '2Pe': [[1, 3, 69, 69]], Heb: [[1, 13, 67, 67]], Jud: [[1, 1, 69, 69]], '1Jn': [[1, 5, 90, 95]], '2Jn': [[1, 1, 90, 95]], '3Jn': [[1, 1, 90, 95]],
  Rev: [[1, 3, 90, 90.6], [4, 22, 104, 198, N]],
};

// Psalms whose own title (or words) name the moment
const PSA = { 3: -1023, 7: -1060, 18: -1046, 34: -1060, 51: -1036, 52: -1060, 54: -1059, 56: -1060, 57: -1059, 59: -1062, 60: -1044, 63: -1059, 90: -1470, 137: -580, 142: -1059 };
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
  let y = null, spread = false, s_ = false;
  if (book === 'Psa') { if (PSA[ch] == null) return null; y = PSA[ch]; } else {
    const s = (SPANS[book] || []).find((x) => ch >= x[0] && ch <= x[1]);
    if (!s) return null;
    // chapters that follow the story sit in their own spot; other books sit in the middle of their span
    s_ = !!s[4];
    if (s[4]) { const a = toP(s[2]), b = toP(s[3] - 1e-7); y = toYear(a + (b - a) * (ch - s[0] + 0.5) / (s[1] - s[0] + 1)); } else { y = (s[2] + s[3]) / 2; spread = s[3] - s[2] > 12 ? [s[2], s[3]] : false; }
  }
  const era = eraOfYear(y);
  let date = '';
  if (book === 'Jdg' || book === 'Rut') date = 'Days of the judges';
  else if (era.undated) date = '';
  else if (spread) date = spread[1] < 0 ? `c. ${-spread[0]}–${-spread[1]} BC` : `c. AD ${spread[0]}–${spread[1]}`;
  else if (era.id === 'christ' && y > 29) date = `c. AD ${Math.floor(y + 1e-6)}`;
  else if (book === 'Num' && ch > 14 && ch < 20) date = 'c. 1490–1452 BC';
  else if (era.id === 'fathers') date = fmtYear(Math.round(y / 10) * 10);
  else date = fmtYear(s_ && (era.id === 'judah' || era.id === 'divided' || era.id === 'united') ? Math.round(y / 5) * 5 : y);
  return { p: toP(y), y, era, date, place: placeOf(book, ch), letter: LETTERS.has(book) && !(book === 'Rev' && ch > 3) };
}
