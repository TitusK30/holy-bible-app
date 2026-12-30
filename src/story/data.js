// The Timeline page's data: places, events, kings and prophets, the Gospel harmony, journeys,
// kingdoms and lifelines. The life of Jesus is in gospel-events.js. Facts come from the Bible text itself; coordinates and outside dates are common knowledge.
// Refs are written "Gen 12:1-9" with the app's book ids.
import { GOSPEL_SRC } from './gospel-events.js';
import { toP, toYear } from './where.js';

// straight quotes in the lists below come out as proper ones
const curl = (s) => s.replace(/(\w)'/g, '$1’').replace(/"([^"]*)"/g, '“$1”');
export const lines = (s) => curl(s).trim().split('\n').map((x) => x.split('|').map((y) => y.trim()));
export function parseRefs(s) {
  return (s || '').split(';').map((x) => {
    const m = /^(\w{3}) (\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?|-(\d+))?$/.exec(x.trim());
    if (!m) return null;
    const c1 = +m[2], v1 = m[3] ? +m[3] : null;
    return { book: m[1], c1, v1, c2: m[4] ? +m[4] : m[6] ? +m[6] : c1, v2: m[5] ? +m[5] : v1 };
  }).filter(Boolean);
}

// name | lat | lon | size (1 shows first) | verses | ? = the exact spot is not certain
export const PLACES = Object.fromEntries(lines(`
Jerusalem|31.777|35.235|1|2Sa 5:6-9; 1Ki 8:1-11; Psa 122:1-9; Luk 19:41-44; Act 2:1-13
Bethlehem|31.704|35.207|2|Rut 1:19; 1Sa 16:4-13; Mic 5:2; Luk 2:4-15
Bethany|31.771|35.262|4|Jhn 11:1-44; Mrk 14:3-9; Luk 24:50
Bethphage|31.777|35.250|5|Mat 21:1-7
Emmaus|31.839|34.989|4|Luk 24:13-35|?
Hebron|31.525|35.103|2|Gen 13:18; Gen 23:19; Num 13:22; Jos 14:13-14; 2Sa 5:1-5
Beer-sheba|31.245|34.841|2|Gen 21:31-33; Gen 26:23-25; Gen 28:10; 1Ki 19:3
Gerar|31.39|34.61|4|Gen 20:1-2; Gen 26:1-6|?
Gaza|31.503|34.466|3|Jdg 16:1-3; Jdg 16:21-31; Act 8:26
Ashdod|31.754|34.660|4|1Sa 5:1-7; Act 8:40
Ashkelon|31.665|34.546|4|Jdg 14:19; 2Sa 1:20
Gath|31.700|34.847|4|1Sa 17:4; 1Sa 21:10-15; 1Sa 27:1-4
Ekron|31.779|34.850|5|1Sa 5:10-12; 2Ki 1:2
Beth-shemesh|31.751|34.975|4|1Sa 6:9-15; 2Ki 14:11-13
Kiriath-jearim|31.808|35.100|4|1Sa 7:1-2; 1Ch 13:5-8
Valley of Elah|31.690|34.963|4|1Sa 17:1-54
Zorah|31.777|34.985|5|Jdg 13:2-25; Jdg 16:31
Lachish|31.565|34.849|4|Jos 10:31-32; 2Ki 18:14-17
Adullam|31.650|35.002|4|1Sa 22:1-2; 2Sa 23:13
Keilah|31.614|35.003|5|1Sa 23:1-13
Ziph|31.476|35.133|5|1Sa 23:14-24; 1Sa 26:1-12
En-gedi|31.461|35.392|3|1Sa 24:1-7; Sng 1:14
Ziklag|31.38|34.87|4|1Sa 27:5-7; 1Sa 30:1-20|?
Nob|31.795|35.245|5|1Sa 21:1-9; 1Sa 22:9-19|?
Gibeah|31.823|35.231|4|Jdg 19:14; 1Sa 10:26; 1Sa 15:34
Ramah|31.854|35.232|4|1Sa 7:17; 1Sa 19:18
Mizpah|31.885|35.216|4|1Sa 7:5-12; 1Sa 10:17; Jer 40:6-8
Gibeon|31.848|35.185|3|Jos 9:3-15; Jos 10:12-13; 1Ki 3:4-15
Michmash|31.873|35.277|5|1Sa 13:5; 1Sa 14:1-15
Ai|31.917|35.261|4|Jos 7:2-5; Jos 8:1-29|?
Bethel|31.930|35.221|2|Gen 12:8; Gen 28:10-22; Gen 35:1-15; 1Ki 12:28-29; Amo 7:10-13
Shiloh|32.055|35.289|3|Jos 18:1; 1Sa 1:3; 1Sa 3:21; Jer 7:12
Aphek|32.105|34.930|5|1Sa 4:1-11; 1Sa 29:1
Shechem|32.214|35.281|2|Gen 12:6-7; Gen 33:18-20; Jos 24:1-28; 1Ki 12:1
Sychar|32.209|35.289|4|Jhn 4:5-42
Samaria|32.276|35.190|2|1Ki 16:24; 2Ki 17:5-6; Act 8:5-8
Tirzah|32.287|35.338|4|1Ki 14:17; 1Ki 16:8-18
Dothan|32.413|35.240|4|Gen 37:17-28; 2Ki 6:13-17
Jezreel|32.558|35.328|3|1Ki 21:1-16; 2Ki 9:30-37
Ophrah|32.607|35.289|5|Jdg 6:11-24|?
Shunem|32.606|35.334|5|2Ki 4:8-37
En-dor|32.635|35.386|5|1Sa 28:7
Mount Gilboa|32.46|35.40|4|1Sa 31:1-6; 2Sa 1:21
Mount Tabor|32.687|35.390|4|Jdg 4:6-15
Mount Carmel|32.73|35.03|3|1Ki 18:19-46; 2Ki 4:25
Nain|32.631|35.349|5|Luk 7:11-17
Nazareth|32.702|35.297|2|Luk 1:26-38; Mat 2:23; Luk 4:16-30
Cana|32.822|35.303|4|Jhn 2:1-11; Jhn 4:46-54|?
Capernaum|32.881|35.575|2|Mat 4:13; Mrk 1:21-34; Mrk 2:1-12; Jhn 6:59
Bethsaida|32.910|35.631|4|Mrk 8:22-26; Luk 9:10-17; Jhn 1:44|?
Gennesaret|32.866|35.520|5|Mat 14:34-36
Gergesa|32.826|35.650|4|Mrk 5:1-20; Luk 8:26-39|?
Sea of Galilee|32.80|35.59|3|Mat 4:18-22; Mat 14:22-33; Mrk 4:35-41; Jhn 21:1-14
Caesarea Philippi|33.248|35.694|3|Mat 16:13-20
Dan|33.249|35.652|3|Jdg 18:27-29; 1Ki 12:29
Hazor|33.017|35.568|3|Jos 11:1-11; Jdg 4:2
Jericho|31.871|35.444|2|Jos 6:1-21; 2Ki 2:4-22; Luk 18:35-43; Luk 19:1-10
Gilgal|31.86|35.49|4|Jos 4:19-24; Jos 5:9-10; 1Sa 11:14-15|?
Bethany beyond the Jordan|31.837|35.549|4|Mat 3:13-17; Jhn 1:28; Jhn 10:40
Plains of Moab|31.84|35.66|3|Num 22:1; Deu 1:1-5; Jos 3:1
Mount Nebo|31.768|35.725|3|Deu 32:48-52; Deu 34:1-6
Heshbon|31.801|35.809|4|Num 21:25-26; Sng 7:4
Arnon|31.46|35.70|5|Num 21:13; Deu 2:24
Mahanaim|32.20|35.75|5|Gen 32:1-2; 2Sa 17:24-29|?
Penuel|32.185|35.695|4|Gen 32:22-32|?
Gilead|32.45|35.80|4|Gen 31:23-25; Gen 37:25; Jer 8:22
Moab|31.35|35.75|4|Rut 1:1-7; 2Ki 3:4-27|?
Lydda|31.951|34.888|5|Act 9:32-35
Jabesh-gilead|32.40|35.62|5|1Sa 11:1-11; 1Sa 31:11-13|?
Ramoth-gilead|32.57|36.01|4|1Ki 22:29-37; 2Ki 9:1-6|?
Brook Cherith|32.36|35.60|5|1Ki 17:2-7|?
Joppa|32.053|34.751|3|Jon 1:3; Act 9:36-43; Act 10:9-23
Caesarea|32.500|34.892|2|Act 10:1-48; Act 23:33; Act 25:4-12
Ptolemais|32.921|35.069|5|Act 21:7
Tyre|33.271|35.196|2|1Ki 5:1-10; Ezk 26:1-6; Mat 15:21-28; Act 21:3-6
Zarephath|33.458|35.296|4|1Ki 17:8-24; Luk 4:26
Sidon|33.563|35.369|3|Mat 11:21-22; Act 27:3
Damascus|33.511|36.306|1|Gen 15:2; 2Ki 5:12; Act 9:1-25
Riblah|34.46|36.55|5|2Ki 23:33; 2Ki 25:6-7
Hamath|35.135|36.753|4|2Sa 8:9-10; 2Ki 17:24
Antioch|36.200|36.160|1|Act 11:19-26; Act 13:1-3; Gal 2:11
Seleucia|36.123|35.922|5|Act 13:4
Aleppo|36.199|37.163|9|
Haran|36.864|39.032|1|Gen 11:31-32; Gen 12:4-5; Gen 28:10; Gen 29:4
Carchemish|36.830|38.016|4|2Ch 35:20; Jer 46:2
Gozan|36.827|40.040|4|2Ki 17:6; 2Ki 18:11
Nineveh|36.36|43.153|1|Gen 10:11; Jon 3:1-10; Nam 1:1; 2Ki 19:36
Mari|34.549|40.890|9|
Babylon|32.542|44.421|1|Gen 11:1-9; 2Ki 25:7-13; Dan 1:1-7; Psa 137:1
Ur|30.963|46.103|1|Gen 11:28-31; Gen 15:7; Neh 9:7
Susa|32.189|48.258|1|Est 1:2; Neh 1:1; Dan 8:2
Ecbatana|34.80|48.52|3|Ezr 6:2
Ararat|39.70|44.30|2|Gen 8:4
Mount Seir|30.45|35.55|3|Gen 36:8; Deu 2:1-5
Punon|30.63|35.49|5|Num 33:42-43
Mount Hor|30.70|34.95|4|Num 20:22-29|?
Kadesh-barnea|30.648|34.422|2|Num 13:26; Num 14:26-35; Num 20:1-13
Ezion-geber|29.547|34.98|3|Num 33:35; 1Ki 9:26
Hazeroth|28.92|34.42|5|Num 11:35; Num 12:1-16|?
Mount Sinai|28.539|33.975|1|Exo 3:1-6; Exo 19:16-25; Exo 34:1-8; 1Ki 19:8-18|?
Rephidim|28.72|33.62|4|Exo 17:1-16|?
Wilderness of Sin|28.95|33.30|5|Exo 16:1-36|?
Elim|29.30|32.95|5|Exo 15:27|?
Marah|29.55|32.80|5|Exo 15:22-26|?
Red Sea|30.05|32.57|2|Exo 14:1-31; Exo 15:1-21|?
Succoth|30.55|32.10|5|Exo 12:37; Exo 13:20|?
Rameses|30.800|31.83|3|Exo 1:11; Exo 12:37
Goshen|30.72|31.65|3|Gen 45:10; Gen 47:1-6; Exo 8:22
Egypt|29.85|31.25|1|Gen 12:10; Gen 41:41-46; Mat 2:13-15
Tahpanhes|30.861|32.171|4|Jer 43:7-9
Midian|28.4|35.3|3|Exo 2:15-22; Exo 3:1
Salamis|35.185|33.900|4|Act 13:5
Paphos|34.757|32.407|3|Act 13:6-12
Perga|36.961|30.854|4|Act 13:13-14; Act 14:25
Attalia|36.885|30.704|5|Act 14:25-26
Pisidian Antioch|38.306|31.189|3|Act 13:14-52
Iconium|37.871|32.485|3|Act 14:1-6
Lystra|37.602|32.337|3|Act 14:8-20; Act 16:1-3
Derbe|37.35|33.36|4|Act 14:20-21
Tarsus|36.917|34.893|2|Act 9:30; Act 11:25; Act 22:3
Troas|39.752|26.159|3|Act 16:8-11; Act 20:6-12
Neapolis|40.936|24.412|5|Act 16:11
Philippi|41.013|24.287|2|Act 16:12-40; Php 1:1
Macedonia|40.75|23.60|3|Act 16:9-10; 2Co 7:5; 2Co 8:1-5
Amphipolis|40.82|23.84|5|Act 17:1
Thessalonica|40.640|22.944|2|Act 17:1-9; 1Th 1:1-10
Berea|40.523|22.203|4|Act 17:10-14
Athens|37.972|23.726|2|Act 17:15-34
Corinth|37.906|22.878|2|Act 18:1-18; 1Co 1:2
Cenchrea|37.885|22.988|5|Act 18:18; Rom 16:1
Ephesus|37.940|27.341|1|Act 19:1-20; Act 20:17; Eph 1:1; Rev 2:1-7
Assos|39.49|26.337|5|Act 20:13-14
Mitylene|39.107|26.555|5|Act 20:14
Miletus|37.530|27.278|4|Act 20:15-38
Colossae|37.787|29.260|3|Col 1:2
Laodicea|37.836|29.107|4|Col 4:13-16; Rev 3:14-22
Hierapolis|37.925|29.126|5|Col 4:13
Smyrna|38.419|27.139|4|Rev 2:8-11
Pergamos|39.132|27.184|4|Rev 2:12-17
Thyatira|38.919|27.836|4|Act 16:14; Rev 2:18-29
Sardis|38.488|28.040|4|Rev 3:1-6
Philadelphia|38.350|28.517|4|Rev 3:7-13
Patmos|37.309|26.548|2|Rev 1:9-11
Cos|36.89|27.29|5|Act 21:1
Rhodes|36.44|28.225|4|Act 21:1
Patara|36.26|29.316|5|Act 21:1-2
Myra|36.259|29.985|4|Act 27:5-6
Cnidus|36.686|27.375|5|Act 27:7
Crete|35.21|24.91|3|Act 27:7-13; Tit 1:5
Fair Havens|34.93|24.80|4|Act 27:8-12
Malta|35.90|14.43|2|Act 28:1-10
Syracuse|37.066|15.287|4|Act 28:12
Rhegium|38.111|15.650|5|Act 28:13
Puteoli|40.826|14.122|4|Act 28:13-14
Rome|41.893|12.483|1|Act 28:14-31; Rom 1:7; Php 4:22
Nicopolis|39.01|20.73|4|Tit 3:12
Galatia|39.4|32.7|3|Gal 1:2; Act 16:6
Arabia|32.3|37.0|4|Gal 1:17|?
Mount of Olives|31.7785|35.2455|4|2Sa 15:30-32; Mat 21:1; Mat 24:3; Luk 24:50-51; Act 1:12
Gethsemane|31.7795|35.2395|5|Mat 26:36-46; Jhn 18:1-2|?
Golgotha|31.7785|35.2300|5|Mat 27:33-50; Jhn 19:17-18|?
Galilee|32.85|35.45|4|Mat 28:7; Mat 28:16-20; Mrk 16:7|?
Abel-meholah|32.42|35.52|5|1Ki 19:16-21|?
Timnah|31.78|34.92|5|Jdg 14:1-10|?
Valley of Sorek|31.77|34.95|5|Jdg 16:4-20|?
Bahurim|31.795|35.265|5|2Sa 16:5-14; 2Sa 17:18|?
Valley of Eshcol|31.57|35.10|5|Num 13:23-24; Deu 1:24-25|?
Entrance of Hamath|34.18|36.35|5|Num 13:21; 1Ki 8:65|?
`).map(([n, la, lo, s, r, q]) => [n, { n, la: +la, lo: +lo, s: +s, refs: parseRefs(r), q: q === '?' }]));

// ---------- The life of Jesus ----------
// PHASES: its parts, each with its events (on the line, in the list). HARMONY: the same events for the Gospels tab,
// in one run with a { part } before each phase; g holds each Gospel's passage, all every passage when there is more than one.
export const PHASES = [];
for (const r of lines(GOSPEL_SRC)) {
  if (r[0][0] === '#') { PHASES.push({ i: PHASES.length, name: r[0].slice(2), y0: +r[1], y1: +r[2], events: [] }); continue; }
  const [t, , , , , pl, s, when = '', also] = r, all = ['Mat', 'Mrk', 'Luk', 'Jhn'].map((b, i) => (r[i + 1] ? parseRefs(r[i + 1].split(';').map((x) => `${b} ${x.trim()}`).join(';')) : []));
  const ph = PHASES[PHASES.length - 1], pin = /^-?[\d.]+$/.test(when);
  ph.events.push({ t, pl: pl || null, s: +s, y: pin ? +when : null, d: pin ? '' : when, refs: [...all.flat(), ...parseRefs(also)], ph, all, g: all.map((x) => x[0] || null) });
}
// events without a year of their own are spaced evenly along the line between their neighbours
for (const { y0, y1, events } of PHASES) {
  const n = events.length, pins = [[-0.5, toP(y0)], ...events.flatMap((e, i) => (e.y == null ? [] : [[i, toP(e.y)]])), [n - 0.5, toP(y1 - 1e-7)]];
  events.forEach((e, i) => { if (e.y != null) return; const k = pins.findIndex(([x]) => x > i), [a, pa] = pins[k - 1], [b, pb] = pins[k]; e.y = toYear(pa + ((pb - pa) * (i - a)) / (b - a)); });
}
export const HARMONY = PHASES.flatMap((ph) => [{ part: ph.name }, ...ph.events.filter((e) => e.g.some(Boolean))]);

// year | title | refs | place | size (1 = biggest moments) | short date override
// The life of Jesus is not here: it comes from gospel-events.js, just before Pentecost.
const OTHERS = lines(`
-2951|God creates the heavens and the earth|Gen 1:1-31|| 1
-2860|The garden in Eden|Gen 2:8-25|| 2
-2768|The fall|Gen 3:1-24|| 1
-2677|Cain and Abel|Gen 4:1-16|| 3
-2585|Enoch walks with God|Gen 5:21-24|| 3
-2480|Noah builds the ark|Gen 6:9-22|| 2
-2390|The flood|Gen 7:11-24; 1Pe 3:20|| 1
-2290|The rainbow covenant|Gen 9:8-17|Ararat| 2
-2060|The tower of Babel|Gen 11:1-9|Babylon| 1
-1921|God calls Abram|Gen 12:1-9; Act 7:2-4|Haran| 1
-1915|The covenant with Abram|Gen 15:1-21|Hebron| 2
-1910|Ishmael is born|Gen 16:1-16|Hebron| 3
-1897|Circumcision; a new name|Gen 17:1-14|Hebron| 3
-1896.6|Sodom is destroyed|Gen 19:1-29|| 2
-1896|Isaac is born|Gen 21:1-7|Beer-sheba| 1
-1880|Abraham offers Isaac|Gen 22:1-19; Heb 11:17-19|Jerusalem| 1
-1856|Isaac marries Rebekah|Gen 24:1-67|Haran| 3
-1836|Jacob and Esau are born|Gen 25:19-34|| 2
-1759.88|Jacob's ladder at Bethel|Gen 28:10-22|Bethel| 1
-1750|Jacob's sons are born|Gen 29:31-30:24|Haran| 3
-1739.6|Jacob wrestles; becomes Israel|Gen 32:22-32|Penuel| 2
-1728|Joseph is sold|Gen 37:12-36|Dothan| 1
-1715|Joseph rules Egypt|Gen 41:37-57|Egypt| 1
-1706|Israel moves to Egypt|Gen 46:1-27; Exo 12:40|Goshen| 2
-1689|Jacob blesses his sons|Gen 49:1-33|Goshen| 3
-1612|Slavery in Egypt|Exo 1:8-22|Rameses| 2|After 1635 BC
-1571|Moses is born|Exo 2:1-10|Egypt| 1
-1531|Moses flees to Midian|Exo 2:11-25|Midian| 3
-1491.95|The burning bush|Exo 3:1-22|Mount Sinai| 1
-1491.4|The ten plagues|Exo 7:14-25; Exo 11:1-10|Egypt| 2
-1491.03|The Passover|Exo 12:1-42; 1Co 5:7|Rameses| 1
-1490.965|Crossing the Red Sea|Exo 14:1-31|Red Sea| 1
-1490.89|Manna from heaven|Exo 16:1-36; Jhn 6:31-35|Wilderness of Sin| 2
-1490.85|Water from the rock|Exo 17:1-7; 1Co 10:4|Rephidim| 3
-1490.76|The law at Sinai|Exo 19:1-25; Exo 20:1-21|Mount Sinai| 1
-1490.45|The golden calf|Exo 32:1-35|Mount Sinai| 2|c. 1491 BC
-1490.06|God's glory fills the tabernacle|Exo 40:17-38|Mount Sinai| 1
-1490.02|The day of Atonement|Lev 16:1-34|Mount Sinai| 3
-1489.95|The camp is numbered|Num 1:1-54|Mount Sinai| 3
-1489.6|Twelve spies|Num 13:1-33; Num 14:1-38|Kadesh-barnea| 1
-1471|Forty years of wandering|Num 14:33-34; Deu 8:2-4|Kadesh-barnea| 2|c. 1490–1452 BC
-1452.423|Moses strikes the rock|Num 20:1-13|Kadesh-barnea| 3
-1452.369|The bronze serpent|Num 21:4-9; Jhn 3:14-15|| 2
-1452.315|Balaam blesses Israel|Num 22:1-41; Num 24:1-19|Plains of Moab| 3
-1452.076|Moses speaks to Israel|Deu 1:1-8; Deu 6:4-9|Plains of Moab| 2
-1452.01|Moses dies on Nebo|Deu 34:1-12|Mount Nebo| 1
-1451.9|Crossing the Jordan|Jos 3:1-17; Jos 4:1-24|Gilgal| 1
-1451.85|Jericho falls|Jos 6:1-27|Jericho| 1
-1451.3|The sun stands still|Jos 10:1-15|Gibeon| 3
-1445|The land is divided|Jos 14:1-5; Jos 18:1-10|Shiloh| 2
-1426|"As for me and my house"|Jos 24:14-28|Shechem| 2
-1394|Judges begin; Othniel|Jdg 2:11-19; Jdg 3:7-11|| 3
-1312|Ruth and Boaz|Rut 1:16-22; Rut 4:13-22|Bethlehem| 1
-1285|Deborah and Barak|Jdg 4:1-24|Mount Tabor| 2
-1245|Gideon's three hundred|Jdg 7:1-25|Jezreel| 1
-1171|Hannah's son Samuel|1Sa 1:9-28|Shiloh| 2
-1141|The ark is captured|1Sa 4:1-22|Aphek| 3
-1120|Samson's last day|Jdg 16:23-31|Gaza| 2
-1096|Saul becomes king|1Sa 10:17-27|Mizpah| 1
-1065|Samuel anoints David|1Sa 16:1-13|Bethlehem| 2
-1064|David and Goliath|1Sa 17:1-54|Valley of Elah| 1
-1061.75|David flees from Saul|1Sa 22:1-5; Psa 57:1-11|Adullam| 3
-1056|David becomes king|2Sa 2:1-4; 2Sa 5:1-5|Hebron| 1
-1048|Jerusalem; the ark comes home|2Sa 5:6-10; 2Sa 6:12-19|Jerusalem| 2
-1045|God's covenant with David|2Sa 7:1-29|Jerusalem| 1
-1035|David and Bathsheba|2Sa 11:1-27; Psa 51:1-19|Jerusalem| 3
-1023|Absalom's revolt|2Sa 15:1-37|Jerusalem| 3
-1014.6|Solomon asks for wisdom|1Ki 3:4-15|Gibeon| 2
-1005|The temple is finished|1Ki 6:1-38; 1Ki 8:1-11|Jerusalem| 1
-992|The queen of Sheba|1Ki 10:1-13|Jerusalem| 3
-975|The kingdom splits|1Ki 12:1-24|Shechem| 1
-974|Two golden calves|1Ki 12:25-33|Bethel| 3
-910|Elijah and the ravens|1Ki 17:1-24|Zarephath| 3
-906|Fire on Mount Carmel|1Ki 18:20-46|Mount Carmel| 1
-896|Elijah taken up to heaven|2Ki 2:1-14|Jericho| 1
-893|Naaman washes in the Jordan|2Ki 5:1-19|Samaria| 3
-878|The boy king Joash|2Ki 11:1-21|Jerusalem| 3
-862|Jonah goes to Nineveh|Jon 1:1-17; Jon 3:1-10|Nineveh| 1
-758|Isaiah sees the Lord|Isa 6:1-13; Jhn 12:41|Jerusalem| 1
-726|Hezekiah restores the temple|2Ch 29:1-36|Jerusalem| 3
-721.2|Assyria takes Israel away|2Ki 17:5-23|Samaria| 1
-713|Jerusalem is delivered from Assyria|2Ki 19:14-37; Isa 37:14-38|Jerusalem| 1
-697|Manasseh's evil reign|2Ki 21:1-18; 2Ch 33:10-13|Jerusalem| 3|c. 698–643 BC
-629|Jeremiah is called|Jer 1:1-19|Jerusalem| 2
-624|The book of the law is found|2Ki 22:8-20|Jerusalem| 2
-606|Daniel is taken to Babylon|Dan 1:1-21|Babylon| 2
-595|Ezekiel sees God's glory|Ezk 1:1-28|Babylon| 2
-588.2|Jerusalem and the temple fall|2Ki 25:1-21; Lam 1:1-5|Jerusalem| 1
-580|The fiery furnace|Dan 3:1-30|Babylon| 2
-574|Ezekiel's temple vision|Ezk 40:1-4; Ezk 43:1-7|Babylon| 3
-562|Jehoiachin is lifted up|2Ki 25:27-30|Babylon| 3
-538|The writing on the wall|Dan 5:1-31|Babylon| 1|538 BC
-536.4|Cyrus sends the captives home|Ezr 1:1-11; Isa 44:28|Babylon| 1
-535.8|The altar and foundation are laid|Ezr 3:1-13|Jerusalem| 2
-520|Haggai and Zechariah stir them up|Hag 1:1-15; Zec 1:1-6; Ezr 5:1-2|Jerusalem| 2
-515.4|The second temple is finished|Ezr 6:13-22|Jerusalem| 1
-479|Esther becomes queen|Est 2:15-18|Susa| 2
-474|Esther saves her people|Est 7:1-10; Est 9:20-22|Susa| 1
-457.709|Ezra comes to Jerusalem|Ezr 7:1-10; Ezr 8:31-32|Jerusalem| 2
-444.8|Nehemiah rebuilds the wall|Neh 2:11-20; Neh 6:15-16|Jerusalem| 1
-444.6|The law is read aloud|Neh 8:1-12|Jerusalem| 2
-430.1|Malachi, the last prophet|Mal 1:1; Mal 4:1-6|Jerusalem| 2
-332|Alexander takes the land||Jerusalem| 2
-165|The temple is rededicated|Jhn 10:22|Jerusalem| 2
-63|Rome takes Jerusalem||Jerusalem| 2
-20|Herod rebuilds the temple|Jhn 2:20|Jerusalem| 3
33.5|Pentecost|Act 2:1-47|Jerusalem| 1
34.6|Stephen is stoned|Act 7:54-60|Jerusalem| 2
35.5|Saul meets the Lord|Act 9:1-19|Damascus| 1
40|Peter goes to Cornelius|Act 10:1-48|Caesarea| 2
43|First called Christians|Act 11:19-26|Antioch| 2
47.3|Paul's first journey|Act 13:1-12|Antioch| 1
51|The conference in Jerusalem|Act 15:1-29|Jerusalem| 2
52.3|The gospel reaches Europe|Act 16:9-40|Philippi| 2
54|Paul in Corinth|Act 18:1-17|Corinth| 3
57|Three years in Ephesus|Act 19:1-20; Act 20:31|Ephesus| 2
60.28|Paul is arrested|Act 21:27-40|Jerusalem| 2
61.823|Shipwreck at Malta|Act 27:13-44; Act 28:1-10|Malta| 2
63|Paul in Rome|Act 28:16-31|Rome| 1
67|Paul's last letter|2Ti 4:6-8|Rome| 2
70|The temple is destroyed|Mat 24:1-2; Luk 21:20-24|Jerusalem| 1
90|John on Patmos|Rev 1:9-20|Patmos| 1
105|The throne in heaven|Rev 4:1-11; Rev 5:1-14|| 1
116|The seven seals|Rev 6:1-17; Rev 8:1|| 2
127|The seven trumpets|Rev 8:2-13; Rev 11:15-19|| 2
141|The woman, the man-child, the dragon|Rev 12:1-17|| 3
158|The seven bowls|Rev 16:1-21|| 3
172|The marriage of the Lamb|Rev 19:6-10|| 2
179|Christ comes with His army|Rev 19:11-21|| 1
183|The thousand years|Rev 20:1-6|| 2
190|New heaven and new earth|Rev 21:1-8|| 2
196|New Jerusalem|Rev 21:9-27; Rev 22:1-5|| 1
`).map(([y, t, r, pl, s, d]) => ({ y: +y, t, refs: parseRefs(r), pl: pl || null, s: +s || 3, d }));
const PENTECOST = OTHERS.findIndex((e) => e.t === 'Pentecost');
export const EVENTS = [...OTHERS.slice(0, PENTECOST), ...PHASES.flatMap((ph) => ph.events), ...OTHERS.slice(PENTECOST)];
EVENTS.forEach((e, i) => { e.i = i; });

// ---------- Kings and prophets ----------
// name | from | to | years as printed | g right, e evil, m mixed (the Bible's own word on them) | chapters | verdict verse
const king = (side) => ([n, a, b, d, v, r, vv]) => ({ n, a: +a, b: +b, d, v, side, refs: parseRefs(r), vv: parseRefs(vv)[0] });
export const KINGS = [
  ...lines(`
Saul|-1096|-1056|c. 1096–1056 BC|m|1Sa 9-31|1Sa 15:26
David|-1056|-1015|c. 1056–1015 BC|g|2Sa 1-24; 1Ch 11-29|1Ki 15:5
Solomon|-1015|-975|c. 1015–975 BC|g|1Ki 1-11; 2Ch 1-9|1Ki 3:3`).map(king('U')),
  ...lines(`
Jeroboam I|-975|-954|975–954 BC|e|1Ki 12-14|1Ki 14:9
Nadab|-954|-953|954–953 BC|e|1Ki 15|1Ki 15:26
Baasha|-953|-930|953–930 BC|e|1Ki 15-16|1Ki 15:34
Elah|-930|-929.02|930–929 BC|e|1Ki 16|1Ki 16:13
Zimri|-929.02|-929|7 days, 929 BC|e|1Ki 16|1Ki 16:19
Omri|-929|-918|929–918 BC|e|1Ki 16|1Ki 16:25
Ahab|-918|-897|918–897 BC|e|1Ki 16-22|1Ki 16:30
Ahaziah|-897|-896|897–896 BC|e|1Ki 22; 2Ki 1|1Ki 22:52
Jehoram|-896|-884|896–884 BC|e|2Ki 3-9|2Ki 3:2
Jehu|-884|-856|884–856 BC|m|2Ki 9-10|2Ki 10:30
Jehoahaz|-856|-839|856–839 BC|e|2Ki 13|2Ki 13:2
Jehoash|-839|-825|841–825 BC|e|2Ki 13-14|2Ki 13:11
Jeroboam II|-825|-784|825–784 BC|e|2Ki 14|2Ki 14:24
Zechariah|-773.6|-773|6 months, 773 BC|e|2Ki 15|2Ki 15:9
Shallum|-773|-772.9|1 month, 772 BC|e|2Ki 15|2Ki 15:13
Menahem|-772.9|-761|772–761 BC|e|2Ki 15|2Ki 15:18
Pekahiah|-761|-759|761–759 BC|e|2Ki 15|2Ki 15:24
Pekah|-759|-739|759–739 BC|e|2Ki 15-16|2Ki 15:28
Hoshea|-730|-721|730–721 BC|e|2Ki 17|2Ki 17:2`).map(king('I')),
  ...lines(`
Rehoboam|-975|-958|975–958 BC|e|1Ki 12-14; 2Ch 10-12|2Ch 12:14
Abijah|-958|-955|958–955 BC|e|1Ki 15; 2Ch 13|1Ki 15:3
Asa|-955|-914|955–914 BC|g|1Ki 15; 2Ch 14-16|1Ki 15:11
Jehoshaphat|-914|-889|914–889 BC|g|1Ki 22; 2Ch 17-20|1Ki 22:43
Jehoram|-889|-885|892–885 BC|e|2Ki 8; 2Ch 21|2Ki 8:18
Ahaziah|-885|-884|885–884 BC|e|2Ki 8-9; 2Ch 22|2Ki 8:27
Athaliah|-884|-878|884–878 BC|e|2Ki 11; 2Ch 22-23|2Ch 22:10
Joash|-878|-839|878–839 BC|m|2Ki 11-12; 2Ch 24|2Ch 24:2
Amaziah|-839|-810|839–810 BC|m|2Ki 14; 2Ch 25|2Ch 25:2
Uzziah|-810|-758|810–758 BC|m|2Ki 15; 2Ch 26|2Ch 26:4
Jotham|-758|-742|758–742 BC|g|2Ki 15; 2Ch 27|2Ch 27:2
Ahaz|-742|-726|742–726 BC|e|2Ki 16; 2Ch 28|2Ki 16:2
Hezekiah|-726|-698|726–698 BC|g|2Ki 18-20; 2Ch 29-32|2Ki 18:3
Manasseh|-698|-643|698–643 BC|e|2Ki 21; 2Ch 33|2Ki 21:2
Amon|-643|-641|643–641 BC|e|2Ki 21; 2Ch 33|2Ki 21:20
Josiah|-641|-610.2|641–610 BC|g|2Ki 22-23; 2Ch 34-35|2Ki 22:2
Jehoahaz|-610.2|-610|3 months, 610 BC|e|2Ki 23; 2Ch 36|2Ki 23:32
Jehoiakim|-610|-599|610–599 BC|e|2Ki 23-24; 2Ch 36|2Ki 23:37
Jehoiachin|-599|-598.7|3 months, 599 BC|e|2Ki 24; 2Ch 36|2Ki 24:9
Zedekiah|-598.7|-588|599–588 BC|e|2Ki 24-25; 2Ch 36|2Ki 24:19`).map(king('J')),
];
// name | from | to | spoke to: I Israel, J Judah, N Nineveh, B the captives | where to read
export const PROPHETS = lines(`
Samuel|-1096|-1060|I|1Sa 7-16
Nathan|-1047|-1012|J|2Sa 7; 2Sa 12; 1Ki 1
Ahijah|-978|-954|I|1Ki 11; 1Ki 14
Shemaiah|-975|-971|J|1Ki 12; 2Ch 12
Azariah|-941|-935|J|2Ch 15
Hanani|-920|-914|J|2Ch 16
Elijah|-910|-896|I|1Ki 17-19; 1Ki 21; 2Ki 1-2
Micaiah|-900|-897|I|1Ki 22
Elisha|-896|-838|I|2Ki 2-9; 2Ki 13
Jonah|-862|-856|N|Jon 1-4; 2Ki 14
Amos|-787|-784|I|Amo 1-9
Hosea|-785|-725|I|Hos 1-14
Isaiah|-760|-696|J|Isa 1-66; 2Ki 19-20
Micah|-750|-710|J|Mic 1-7
Nahum|-713|-708|N|Nam 1-3
Zephaniah|-630|-625|J|Zep 1-3
Jeremiah|-629|-587|J|Jer 1-52; Lam 1-5
Huldah|-624|-621|J|2Ki 22
Habakkuk|-626|-620|J|Hab 1-3
Daniel|-606|-580|B|Dan 1-12
Ezekiel|-595|-580|B|Ezk 1-48
`).map(([n, a, b, to, r]) => ({ n, a: +a, b: +b, to, refs: parseRefs(r) }));

// ---------- Journeys ----------
// Stops: "Place | year | what happened | verses". "~lat,lon" lines only bend the road.
const jr = (id, name, hue, group, src) => ({ id, name, hue, group, pts: lines(src).map((r) => (r[0][0] === '~'
  ? { via: r[0].slice(1).split(',').map(Number) } : { pl: r[0], y: +r[1], t: r[2], refs: parseRefs(r[3]) })) });
export const JOURNEYS = [
  jr('abraham', 'Abraham', 32, 'OT', `
Ur|-1930|Called out of Ur|Gen 11:31; Act 7:2-3
~31.9,45.4
Babylon|-1929
~33.3,43.9
Mari|-1928
~35.6,39.9
Haran|-1921|Terah dies; Abram sets out|Gen 11:32; Gen 12:1-5
Aleppo|-1920.8
~34.9,36.9
Damascus|-1920.5
Shechem|-1920.3|"To your seed I will give this land"|Gen 12:6-7
Bethel|-1920|An altar and a tent|Gen 12:8
~31.0,34.4
~30.95,33.0
Egypt|-1919|Down to Egypt in a famine|Gen 12:10-20
~31.02,33.0
~31.1,34.5
Bethel|-1917|Lot chooses the plain|Gen 13:1-12
Hebron|-1915|The oaks of Mamre; God's covenant|Gen 13:18; Gen 15:1-21
Gerar|-1897|Abimelech takes Sarah|Gen 20:1-18
Beer-sheba|-1896|Isaac is born; a well and a tree|Gen 21:1-7; Gen 21:31-33
Jerusalem|-1880|Moriah: Isaac on the altar|Gen 22:1-19
Hebron|-1859|Sarah is buried|Gen 23:1-20`),
  jr('jacob', 'Jacob', 300, 'OT', `
Beer-sheba|-1760|Leaves home, fleeing Esau|Gen 28:10
Bethel|-1759.8|The ladder set up to heaven|Gen 28:11-22
~33.4,36.2
~35.2,37.0
Haran|-1759.6|Twenty years with Laban|Gen 29:1-30; Gen 31:38
~35.0,37.2
~33.4,36.4
Gilead|-1740|A covenant with Laban|Gen 31:43-55
Penuel|-1739.5|Wrestles till daybreak|Gen 32:22-32
Shechem|-1739|Buys a piece of ground|Gen 33:18-20
Bethel|-1733.479|Back to the house of God|Gen 35:1-15
Bethlehem|-1732.375|Rachel dies; Benjamin is born|Gen 35:16-20
Hebron|-1730.167|Home to Isaac|Gen 35:27-29
Beer-sheba|-1706.5|"Do not be afraid to go down to Egypt"|Gen 46:1-4
~31.05,34.0
~30.9,32.7
Goshen|-1706|Sees Joseph again|Gen 46:28-34`),
  jr('joseph', 'Joseph', 170, 'OT', `
Hebron|-1728.4|Sent to find his brothers|Gen 37:12-14
Shechem|-1728.3|They have moved on|Gen 37:14-17
Dothan|-1728.2|Thrown in a pit, sold|Gen 37:18-28
~32.0,34.85
~31.3,34.2
~31.0,33.0
Egypt|-1728|From slave to ruler|Gen 39:1-6; Gen 41:37-46`),
  jr('moses', 'Moses in Midian', 25, 'OT', `
Egypt|-1531|Moses flees from Pharaoh|Exo 2:11-15; Act 7:23-29
~30.0,32.5
~29.6,34.3
~29.6,35.0
Midian|-1530.9|A well, and Zipporah|Exo 2:15-22
~28.45,34.7
Mount Sinai|-1491.1|The bush that burns and is not consumed|Exo 3:1-12; Act 7:30-34
~28.45,34.7
Midian|-1491.08|Takes leave of Jethro|Exo 4:18-20
~28.45,34.7
Mount Sinai|-1491.06|Meets Aaron at the mountain of God|Exo 4:27-28
~29.6,34.3
~30.0,32.5
Egypt|-1491.04|"Let My people go"|Exo 4:29-31; Exo 5:1`),
  jr('exodus', 'The Exodus', 12, 'OT', `
Rameses|-1491.03|Passover night|Exo 12:29-37
Succoth|-1491|First camp|Exo 13:20
Red Sea|-1490.97|Through on dry ground|Exo 14:21-31
Marah|-1490.94|Bitter water made sweet|Exo 15:22-26
Elim|-1490.92|Twelve springs, seventy palms|Exo 15:27
Wilderness of Sin|-1490.89|Manna|Exo 16:1-21
Rephidim|-1490.85|Water from the rock|Exo 17:1-7
Mount Sinai|-1490.8|The law and the tabernacle|Exo 19:1-6; Exo 40:33-38`),
  jr('wilderness', 'The Wilderness', 44, 'OT', `
Mount Sinai|-1489.9|The cloud lifts|Num 10:11-13
Hazeroth|-1489.75|Miriam and Aaron speak against Moses|Num 12:1-16
~29.6,34.6
Kadesh-barnea|-1489.6|The spies; unbelief|Num 13:25-33; Num 14:26-35
~30.0,34.5
Ezion-geber|-1469.974|Years of wandering|Num 33:35; Deu 2:1
~30.0,34.7
Kadesh-barnea|-1452.423|Moses strikes the rock|Num 20:1-13
Mount Hor|-1452.396|Aaron dies|Num 20:22-29
~29.9,35.0
~29.7,35.3
~30.3,35.75
~31.0,35.95
Arnon|-1452.342|Into the land of the Amorites|Num 21:13-15
Heshbon|-1452.315|Sihon is defeated|Num 21:21-26
Plains of Moab|-1452.181|Deuteronomy|Deu 1:1-5
Mount Nebo|-1452.01|Moses sees the land and dies|Deu 34:1-6`),
  jr('spies', 'The twelve spies', 62, 'OT', `
Kadesh-barnea|-1489.72|Twelve men are sent to search the land|Num 13:1-20; Deu 1:22-23
~31.1,34.9
Hebron|-1489.7|The sons of Anak|Num 13:21-22
Valley of Eshcol|-1489.69|One cluster of grapes, carried on a pole|Num 13:23-24
~32.2,35.35
~33.0,35.6
Entrance of Hamath|-1489.65|The far north of the land|Num 13:21
~33.0,35.5
~32.0,35.3
~31.2,35.0
Kadesh-barnea|-1489.6|Ten fear; Caleb and Joshua say go up|Num 13:25-33; Num 14:6-10`),
  jr('conquest', 'Joshua', 96, 'OT', `
Plains of Moab|-1452|"Rise up, go across this Jordan"|Jos 1:1-9
Gilgal|-1451.9|Twelve stones; the manna stops|Jos 4:19-24; Jos 5:10-12
Jericho|-1451.85|The wall falls|Jos 6:12-21
Ai|-1451.8|Defeat, then victory|Jos 7:2-12; Jos 8:18-29
Shechem|-1451.6|Blessings and curses read|Jos 8:30-35
Gilgal|-1451.45|The Gibeonites' trick|Jos 9:3-15
Gibeon|-1451.3|The sun stands still|Jos 10:6-14
Lachish|-1451.15|The southern campaign|Jos 10:31-33
Hebron|-1451|Hebron is taken|Jos 10:36-37
~31.9,35.4
~32.5,35.52
Hazor|-1447|The northern campaign|Jos 11:1-11
Shiloh|-1445|The tent of meeting set up|Jos 18:1-10
Shechem|-1426|"We will serve Jehovah"|Jos 24:14-28`),
  jr('ruth', 'Ruth', 330, 'OT', `
Bethlehem|-1322|A famine; Elimelech's family leaves|Rut 1:1-2
~31.76,35.42
~31.75,35.62
Moab|-1321.5|Ten years; three widows|Rut 1:3-14
~31.75,35.64
~31.77,35.42
Bethlehem|-1312|"Your God will be my God"|Rut 1:16-22; Rut 4:13-17`),
  jr('ark', 'The Ark', 50, 'OT', `
Shiloh|-1142|Carried out to battle|1Sa 4:3-5
Aphek|-1141|Captured by the Philistines|1Sa 4:10-11
~31.9,34.75
Ashdod|-1140.9|Dagon falls|1Sa 5:1-7
Gath|-1140.8|Sent away|1Sa 5:8-9
Ekron|-1140.7|"Send it back"|1Sa 5:10-12
Beth-shemesh|-1140.5|Two cows bring it home|1Sa 6:10-15
Kiriath-jearim|-1140|In Abinadab's house|1Sa 7:1-2
Jerusalem|-1048|David dances before it|2Sa 6:12-19`),
  jr('samson', 'Samson', 85, 'OT', `
Zorah|-1140|A Nazarite; the Spirit begins to move him|Jdg 13:24-25
Timnah|-1139.5|A Philistine woman; the riddle|Jdg 14:1-18
Ashkelon|-1139.4|Thirty men struck down|Jdg 14:19
Gaza|-1130|Carries off the city gates|Jdg 16:1-3
Hebron|-1129.99|Up to the hill that faces Hebron|Jdg 16:3
Valley of Sorek|-1122|Delilah, and his hair|Jdg 16:4-20
Gaza|-1120|Dagon's house falls|Jdg 16:21-31`),
  jr('david', 'David', 210, 'OT', `
Bethlehem|-1065|Anointed among his brothers|1Sa 16:1-13
Valley of Elah|-1064|Goliath falls|1Sa 17:40-51
Gibeah|-1063.4|In Saul's court|1Sa 18:5-16
Nob|-1063|The bread of the Presence|1Sa 21:1-9
Gath|-1062.75|Acts insane before Achish|1Sa 21:10-15
Adullam|-1062.375|Four hundred gather to him|1Sa 22:1-2
Keilah|-1061.75|Saves the city|1Sa 23:1-13
Ziph|-1061.125|Jonathan strengthens him|1Sa 23:14-18
En-gedi|-1060.5|Spares Saul in the cave|1Sa 24:1-15
Ziklag|-1058|Among the Philistines|1Sa 27:1-7
Hebron|-1056|King of Judah|2Sa 2:1-4
Jerusalem|-1048|King of all Israel|2Sa 5:1-10`),
  jr('absalom', 'David and Absalom', 230, 'OT', `
Jerusalem|-1023|David leaves the city|2Sa 15:13-18
Mount of Olives|-1022.99|Weeping, barefoot, with his head covered|2Sa 15:23-37
Bahurim|-1022.98|Shimei curses him|2Sa 16:5-14
~31.85,35.5
~32.0,35.6
Mahanaim|-1022.95|Safe across the Jordan; Absalom falls in the forest|2Sa 17:24-29; 2Sa 18:6-33
~32.0,35.6
Gilgal|-1022.8|Judah brings him back over the Jordan|2Sa 19:11-15
Jerusalem|-1022.75|The king returns|2Sa 19:39-43; 2Sa 20:1-3`),
  jr('elijah', 'Elijah', 18, 'OT', `
Brook Cherith|-910|Fed by ravens|1Ki 17:2-7
~32.9,35.55
Zarephath|-908|The widow's flour and oil|1Ki 17:8-24
~33.0,35.15
Mount Carmel|-906|Fire from heaven|1Ki 18:20-40
Jezreel|-905.9|Runs before Ahab|1Ki 18:44-46
~31.9,35.15
Beer-sheba|-905.8|Flees from Jezebel|1Ki 19:1-3
~30.2,34.5
Mount Sinai|-905.6|A gentle, quiet voice|1Ki 19:8-18
~29.8,35.0
~31.5,35.9
~32.2,35.65
Jericho|-896|Taken up in a whirlwind|2Ki 2:4-12`),
  jr('elisha', 'Elisha', 40, 'OT', `
Abel-meholah|-905.5|Elijah throws his mantle on him|1Ki 19:16-21
~32.0,35.4
Bethel|-896.05|"As Jehovah lives, I will not leave you"|2Ki 2:1-3
Jericho|-896.03|Fifty sons of the prophets watch from afar|2Ki 2:4-7
~31.86,35.6
~31.87,35.55
Jericho|-896|Elijah is taken up; a double portion|2Ki 2:8-22
Bethel|-895.95|Mocked on the road|2Ki 2:23-24
Mount Carmel|-895.9|Passes by on his way|2Ki 2:25
Shunem|-895|The Shunammite's son is raised|2Ki 4:8-37
Samaria|-893|Naaman is sent to him|2Ki 5:1-19
Dothan|-890|Horses and chariots of fire|2Ki 6:8-17
Samaria|-889|The siege is lifted|2Ki 6:24-7:20
Damascus|-885|Hazael is told he will be king|2Ki 8:7-15
Ramoth-gilead|-884|Sends a young prophet to anoint Jehu|2Ki 9:1-10`),
  jr('jonah', 'Jonah', 190, 'OT', `
Joppa|-862.4|Boards a ship for Tarshish|Jon 1:1-3
~32.7,33.6
~33.6,32.9
~34.6,33.9
~35.9,35.75
Aleppo|-862.133
Haran|-862.08
~36.9,41.2
Nineveh|-862|The whole city repents|Jon 3:1-10`),
  jr('israelexile', 'Israel to Assyria', 280, 'OT', `
Samaria|-721|The city falls after three years|2Ki 17:5-6
Damascus|-720.8
Hamath|-720.6
Aleppo|-720.5
Haran|-720.3
Gozan|-720.1|Settled by the river of Gozan|2Ki 17:6; 2Ki 18:11
Nineveh|-720|The land of Assyria|2Ki 17:23`),
  jr('exile', 'Judah to Babylon', 255, 'OT', `
Jerusalem|-588.3|The temple is burned|2Ki 25:8-12
~32.6,35.45
Damascus|-588.1
Riblah|-588|Zedekiah is judged|2Ki 25:6-7
Aleppo|-587.9
~35.8,39.0
Mari|-587.8
~33.5,43.0
Babylon|-587.6|By the rivers of Babylon|Psa 137:1-6; Jer 29:4-14`),
  jr('return', 'The Return', 150, 'OT', `
Babylon|-536.4|Cyrus: "Let him go up"|Ezr 1:1-6
~33.5,43.0
Mari|-536.28
~35.8,39.0
Aleppo|-536.2
Hamath|-536.16
Damascus|-536.12
~32.6,35.5
Jerusalem|-536|The altar, then the temple|Ezr 3:1-13; Ezr 6:14-16`),
  jr('nehemiah', 'Nehemiah', 120, 'OT', `
Susa|-445.4|Cupbearer to the king|Neh 1:1-11; Neh 2:1-8
Babylon|-445.32
Mari|-445.24
Aleppo|-445.16
Damascus|-445.08
~32.6,35.5
Jerusalem|-445|The wall in fifty-two days|Neh 2:11-18; Neh 6:15`),
  jr('birth', 'Jesus as a child', 340, 'NT', `
Nazareth|-2.45|Gabriel comes to Mary|Luk 1:26-38
~32.4,35.45
Jericho|-1.85
Bethlehem|-1.8|Born and laid in a manger|Luk 2:1-7
Jerusalem|-1.7|Presented in the temple|Luk 2:22-38
Bethlehem|-1.55|The wise men|Mat 2:1-12
~31.3,34.4
~31.0,33.3
Egypt|-1.4|Safe from Herod|Mat 2:13-15
~31.05,33.3
~31.7,34.65
~32.4,34.95
Nazareth|-0.9|Home|Mat 2:19-23`),
  jr('ministry', 'The Ministry of Jesus', 350, 'NT', `
Nazareth|29.7|Leaves home|Mrk 1:9
Bethany beyond the Jordan|29.8|Baptized|Mat 3:13-17
Cana|30.1|Water into wine|Jhn 2:1-11
Capernaum|30.2|A few days there|Jhn 2:12
Jerusalem|30.3|The temple; Nicodemus|Jhn 2:13-22; Jhn 3:1-21
Sychar|30.6|Living water|Jhn 4:5-26
Nazareth|30.8|Rejected|Luk 4:16-30
Capernaum|31|His own city|Mat 4:13-17; Mrk 2:1-12
Nain|31.5|"Young man, arise"|Luk 7:11-17
Sea of Galilee|31.9|"Be silent! Be still!"|Mrk 4:35-41
Gergesa|31.95|Legion is set free|Mrk 5:1-20
Bethsaida|32.27|Five loaves, two fish|Luk 9:10-17
Tyre|32.4|A mother's faith|Mat 15:21-28
Caesarea Philippi|32.5|"You are the Christ"|Mat 16:13-20
Capernaum|32.65|The tax money in the fish|Mat 17:24-27
Jerusalem|32.8|"I am the light of the world"|Jhn 7:14; Jhn 8:12
Bethany beyond the Jordan|33|Beyond the Jordan|Jhn 10:40-42
Bethany|33.05|"Lazarus, come out!"|Jhn 11:17-44
Jericho|33.2|Bartimaeus and Zaccheus|Mrk 10:46-52; Luk 19:1-10
Bethany|33.23|Mary's ointment|Jhn 12:1-8
Jerusalem|33.32|Crucified and risen|Jhn 19:16-30; Jhn 20:1-18`),
  jr('lastweek', 'The Lord’s last week', 5, 'NT', `
Bethany|33.2|Sat: Mary pours out the ointment|Jhn 12:1-8; Mat 26:6-13
Bethphage|33.215|Sun: the colt is brought|Mat 21:1-7; Mrk 11:1-7
Mount of Olives|33.218|Sun: "Hosanna!" on the way down|Luk 19:37-40
Jerusalem|33.22|Sun: He enters, weeps, looks around|Mat 21:8-11; Luk 19:41-44; Mrk 11:11
Bethany|33.23|Sun night: He stays here|Mat 21:17; Mrk 11:11
Jerusalem|33.24|Mon: the temple is cleansed|Mat 21:12-17; Mrk 11:12-19
Bethany|33.245|Mon night: out of the city again|Mrk 11:19-21
Jerusalem|33.25|Tue: all day teaching in the temple|Mat 21:23-23:39; Mrk 12:41-44
Mount of Olives|33.27|Tue evening: "Watch!"|Mat 24:1-3; Mrk 13:1-3; Luk 21:37
Jerusalem|33.285|Thu evening: Passover, feet, the table|Mrk 14:12-26; Jhn 13:1-17:26
Gethsemane|33.3|Thu night: "Not what I will"|Mrk 14:32-42; Jhn 18:1-12
Jerusalem|33.315|Fri dawn: council, denial, Pilate|Mat 26:57-27:31; Jhn 18:13-19:16
Golgotha|33.33|Fri 9 AM to 3 PM: the cross|Mrk 15:22-37; Jhn 19:17-30
Jerusalem|33.345|Fri evening: the new tomb, sealed|Jhn 19:38-42; Mat 27:57-66`),
  jr('risen', 'After the resurrection', 140, 'NT', `
Jerusalem|33.35|Sun dawn: the empty tomb|Jhn 20:1-18; Mat 28:1-10
Emmaus|33.352|Sun afternoon: the road to Emmaus|Luk 24:13-35
Jerusalem|33.355|Sun evening; a week later, Thomas|Luk 24:36-49; Jhn 20:19-29
Sea of Galilee|33.37|Breakfast by the sea; "Do you love Me?"|Jhn 21:1-23
Galilee|33.38|On the mountain: "Disciple the nations"|Mat 28:16-20; Mrk 16:7
Jerusalem|33.395|"Wait for the promise of the Father"|Luk 24:49; Act 1:3-8
Bethany|33.4|Taken up while He blesses them|Luk 24:50-53; Act 1:9-12`),
  jr('philip', 'Philip', 60, 'ACTS', `
Jerusalem|34.7|One of the seven|Act 6:5; Act 8:1
Samaria|34.9|Great joy in that city|Act 8:5-8
~31.8,35.1
Gaza|35.1|The Ethiopian eunuch, on the desert road|Act 8:26-39
Ashdod|35.15|Found at Azotus, preaching|Act 8:40
Caesarea|35.2|Preaches in every city on the way|Act 8:40; Act 21:8`),
  jr('peter', 'Peter', 186, 'ACTS', `
Jerusalem|34.95|Sent down with John|Act 8:14
Samaria|35|They receive the Holy Spirit|Act 8:14-17
Jerusalem|35.05|Gospel in the villages on the way|Act 8:25
Lydda|39|Aeneas is healed|Act 9:32-35
Joppa|39.3|Dorcas is raised; the great sheet|Act 9:36-43; Act 10:9-16
Caesarea|40|Cornelius: the door opens to the nations|Act 10:24-48
Jerusalem|40.2|Tells the brothers what God did|Act 11:1-18`),
  jr('barnabasmark', 'Barnabas and Mark', 108, 'ACTS', `
Antioch|51.6|A sharp contention; they part|Act 15:36-40
Seleucia|51.65|Sail for Cyprus|Act 15:39
Salamis|51.7|Barnabas's own island, with Mark|Act 4:36; Act 15:39`),
  jr('paul0', 'Paul’s early years', 220, 'PAUL', `
Jerusalem|34.8|Saul ravages the church|Act 8:1-3
~32.7,35.55
Damascus|35.5|A light from heaven|Act 9:1-19
Arabia|36.1|Into Arabia|Gal 1:15-17
Damascus|38.3|Let down in a basket|Act 9:23-25
~32.7,35.55
Jerusalem|38.5|Fifteen days with Peter|Gal 1:18; Act 9:26-28
Caesarea|38.6|Sent off to Tarsus|Act 9:30
~34.5,34.9
Tarsus|38.8|Home for some years|Act 9:30; Gal 1:21
Antioch|43|Barnabas brings him|Act 11:25-26
~34.5,36.2
Jerusalem|44|Relief for the famine|Act 11:27-30
~34.5,36.2
Antioch|44.5|Back with Mark|Act 12:25`),
  jr('paul1', 'Paul’s first journey', 200, 'PAUL', `
Antioch|47|Set apart by the Holy Spirit|Act 13:1-3
Seleucia|47.05|Sail for Cyprus|Act 13:4
Salamis|47.1|The word in the synagogues|Act 13:5
Paphos|47.3|The proconsul believes|Act 13:6-12
~36.0,31.2
Perga|47.45|Mark turns back|Act 13:13
Pisidian Antioch|47.6|"We turn to the Gentiles"|Act 13:14-52
Iconium|47.8|A long time there|Act 14:1-6
Lystra|48|Stoned and left for dead|Act 14:8-20
Derbe|48.2|Many disciples|Act 14:20-21
Lystra|48.3|Strengthening the disciples|Act 14:21-22
Iconium|48.35
Pisidian Antioch|48.4|Elders in every church|Act 14:23
Perga|48.5|The word in Perga|Act 14:24-25
Attalia|48.55|Sail home|Act 14:25-26
~36.0,31.5
~35.95,34.0
Seleucia|48.62
Antioch|48.7|A door of faith opened|Act 14:26-28`),
  jr('paul2', 'Paul’s second journey', 150, 'PAUL', `
Antioch|51.6|With Silas|Act 15:36-41
Tarsus|51.717
~37.3,34.75
Derbe|51.833|Back to Derbe|Act 16:1
Lystra|51.95|Timothy joins|Act 16:1-3
~38.6,31.3
Troas|52.183|"Come over into Macedonia"|Act 16:8-10
~40.45,25.6
Neapolis|52.242|Europe|Act 16:11
Philippi|52.3|Lydia; the jailer|Act 16:12-34
Amphipolis|52.54
Thessalonica|52.7|Three Sabbaths|Act 17:1-9
Berea|52.9|Examining the Scriptures daily|Act 17:10-14
~39.9,22.85
~38.6,23.6
~37.65,24.1
Athens|53.1|The unknown God|Act 17:16-34
Corinth|53.3|A year and six months|Act 18:1-11
Cenchrea|54.8|Sail for Syria|Act 18:18
~37.5,25.2
Ephesus|54.88|A first visit|Act 18:19-21
~36.3,27.6
~34.6,31.5
Caesarea|55|Lands at Caesarea|Act 18:22
Jerusalem|55.04|Greets the church|Act 18:22
~34.0,36.1
Antioch|55.2|Home again|Act 18:22`),
  jr('paul3', 'Paul’s third journey', 28, 'PAUL', `
Antioch|55.7|Sets out again|Act 18:23
Tarsus|55.783
~37.3,34.75
Derbe|55.867
Iconium|55.95
Pisidian Antioch|56.033|Through Galatia and Phrygia|Act 18:23
~38.2,29.4
Ephesus|56.2|Three years|Act 19:1-20; Act 20:31
Troas|59.4|An open door|2Co 2:12-13
~40.45,25.6
Philippi|59.525|Macedonia|Act 20:1-2
Thessalonica|59.65
~39.8,22.7
~38.5,23.0
Corinth|59.9|Three months in Greece|Act 20:2-3
~38.6,22.95
~39.8,22.6
Thessalonica|60.125
Philippi|60.2|After Unleavened Bread|Act 20:6
~40.45,25.6
Troas|60.24|Eutychus raised|Act 20:7-12
Assos|60.256
Mitylene|60.264
~38.2,26.1
Miletus|60.28|Farewell to the elders|Act 20:17-38
Cos|60.296
Rhodes|60.304
Patara|60.312
~35.0,31.6
Tyre|60.328|Prayer on the beach|Act 21:3-6
Ptolemais|60.344
Caesarea|60.36|Agabus and the belt|Act 21:8-14
Jerusalem|60.4|Arrested in the temple|Act 21:17-36`),
  jr('paul4', 'Paul’s voyage to Rome', 268, 'PAUL', `
Jerusalem|60.433|"Take courage"|Act 23:11
Caesarea|60.5|Two years in custody|Act 23:33; Act 24:27
Sidon|61.6|Friends care for him|Act 27:3
~34.6,34.9
~35.75,34.6
~36.05,32.3
Myra|61.645|A ship of Alexandria|Act 27:5-6
Cnidus|61.716|Slow sailing|Act 27:7
~35.6,26.75
~34.95,26.1
Fair Havens|61.779|Paul's warning|Act 27:8-12
~34.7,23.9
~34.9,20.5
~35.4,17.2
Malta|61.85|Shipwreck; all are safe|Act 27:39-44; Act 28:1-10
Syracuse|62.05|Three days|Act 28:12
Rhegium|62.08
~38.7,15.2
Puteoli|62.1|Brothers there|Act 28:13-14
Rome|62.2|Two years, preaching unhindered|Act 28:16-31`),
  jr('seven', 'The seven churches', 240, 'ACTS', `
Patmos|90|"What you see write in a scroll"|Rev 1:9-11
~37.75,27.05
Ephesus|90.1|The first love|Rev 2:1-7
Smyrna|90.2|Faithful unto death|Rev 2:8-11
Pergamos|90.3|The hidden manna|Rev 2:12-17
Thyatira|90.4|The morning star|Rev 2:18-29
Sardis|90.5|Be watchful|Rev 3:1-6
Philadelphia|90.6|An open door|Rev 3:7-13
Laodicea|90.7|He stands at the door|Rev 3:14-22`),
];

// ---------- Kingdoms (soft shapes, only roughly to scale) ----------
// id | name | hue | from | to | outline lat,lon ...
export const REALMS = lines(`
kingdom|Israel under David and Solomon|42|-1048|-975|34.9,35.8 35.2,37.2 35.4,39.0 34.2,38.4 33.2,37.2 32.2,36.6 31.2,36.4 30.4,36.0 29.5,35.1 30.4,34.3 31.0,34.0 31.75,34.55 32.6,34.8 33.1,35.05 33.2,35.35 34.2,36.0
israel|Israel|20|-975|-721|33.3,35.45 33.3,36.1 32.7,36.4 31.95,36.0 31.5,35.75 31.6,35.5 31.85,35.5 31.88,35.0 31.95,34.7 32.5,34.8 32.8,34.9 33.05,35.05
judah|Judah|225|-975|-588|31.88,35.0 31.85,35.5 31.5,35.45 31.0,35.4 30.7,35.0 30.6,34.45 31.0,34.35 31.4,34.6 31.7,34.75
assyria|Assyria|0|-771|-612|37.3,36.0 38.4,38.5 38.6,42.0 37.8,45.0 36.0,46.4 34.0,46.8 32.2,47.4 30.2,48.3 29.9,46.8 31.4,44.0 33.0,41.6 34.4,39.0 33.4,37.0 31.6,36.2 30.6,35.5 30.9,33.8 31.7,34.4 33.2,35.0 34.6,35.7 36.0,35.6
babylon|Babylon|268|-606|-538|36.9,35.2 37.6,38.0 37.2,41.5 36.2,44.2 34.6,45.6 33.0,47.2 30.6,49.0 29.4,48.4 29.4,46.2 30.8,43.2 31.6,40.0 30.4,38.0 29.5,35.2 30.6,34.0 31.6,34.3 33.2,35.0 34.6,35.7 36.0,35.6
persia|Persia|172|-538|-333|41.8,24.0 41.4,28.6 41.3,32.0 42.0,35.0 41.3,38.5 41.8,42.0 40.6,48.0 39.0,49.2 37.0,50.2 37.0,56.0 24.0,56.0 26.8,52.0 29.8,48.5 29.4,46.6 31.0,43.0 31.8,39.5 30.0,36.5 28.2,34.6 27.4,33.6 24.0,35.2 22.0,33.5 23.0,31.5 27.0,29.5 29.6,27.0 31.6,24.6 33.0,28.0 34.2,32.0 35.6,32.0 36.0,30.0 36.6,27.6 38.6,26.0 40.3,25.6
greece|Alexander's Greece|205|-333|-200|42.6,20.0 42.8,27.8 41.4,29.6 40.4,33.0 39.6,38.0 38.8,43.0 38.2,48.0 37.2,50.4 37.0,56.0 24.0,56.0 26.8,52.0 29.8,48.5 29.4,46.6 31.0,43.0 31.8,39.5 30.0,36.5 28.2,34.6 27.4,33.6 24.0,35.2 23.0,32.0 27.0,29.5 29.6,26.0 31.8,24.6 33.6,28.0 34.6,32.0 35.6,32.0 36.0,29.0 34.8,26.0 34.8,23.2 36.2,22.0 38.0,20.2 40.0,19.2
rome|Rome|352|-63|100|48.0,6.0 46.6,14.0 45.4,19.0 44.0,23.0 44.2,28.8 42.0,28.2 41.4,31.0 42.0,35.0 41.0,38.6 38.8,39.2 37.2,38.0 35.6,38.4 33.4,37.0 31.4,36.2 30.8,34.6 28.0,34.0 24.0,35.6 23.6,32.6 27.0,30.0 29.6,28.0 30.6,24.0 29.6,19.0 32.0,13.0 32.6,10.5 34.0,6.0
`).map(([id, n, hue, a, b, pts]) => ({ id, n, hue: +hue, a: +a, b: +b, pts: pts.split(' ').map((x) => x.split(',').map(Number)) }));

// ---------- Lifelines, Adam to Jesus ----------
// Genesis 5 and 11 count the years from Adam; every number there is added up from the chapters themselves (Terah was
// 130 at Abraham's birth: Gen 11:32, 12:4, Acts 7:4). From Abraham on, years are BC, on the same dates as the rest of the page.
// name | from | to | how sure | verses | one line
//   L = the text gives the ages   A = close   W = only the years of his work are known, not his birth or death
const AM = 4004; // Abraham was born 2008 years from Adam and c. 1996 BC
const early = lines(`
Adam|0|930|L|Gen 5:3-5|The first man
Seth|130|1042|L|Gen 5:6-8|Another seed in place of Abel
Enosh|235|1140|L|Gen 4:26; Gen 5:9-11|Men began to call on the name of Jehovah
Kenan|325|1235|L|Gen 5:12-14|
Mahalalel|395|1290|L|Gen 5:15-17|
Jared|460|1422|L|Gen 5:18-20|
Enoch|622|987|L|Gen 5:21-24; Heb 11:5|Walked with God, and God took him
Methuselah|687|1656|L|Gen 5:25-27|The longest life of all
Lamech|874|1651|L|Gen 5:28-31|Father of Noah
Noah|1056|2006|L|Gen 6:8-9; Gen 9:28-29|Built the ark
Shem|1558|2158|L|Gen 9:26; Gen 11:10-11|Born before the flood, alive in Isaac's days
Arpachshad|1658|2096|L|Gen 11:12-13|Born two years after the flood
Shelah|1693|2126|L|Gen 11:14-15|
Eber|1723|2187|L|Gen 11:16-17|The Hebrews are named after him
Peleg|1757|1996|L|Gen 10:25; Gen 11:18-19|In his days the earth was divided
Reu|1787|2026|L|Gen 11:20-21|
Serug|1819|2049|L|Gen 11:22-23|
Nahor|1849|1997|L|Gen 11:24-25|
Terah|1878|2083|L|Gen 11:26-32|Left Ur, and stopped at Haran
`).map((r) => [r[0], r[1] - AM, r[2] - AM, ...r.slice(3)]);
const later = lines(`
Abraham|-1996|-1821|L|Gen 12:1-4; Gen 25:7|Called out by the God of glory
Sarah|-1986|-1859|L|Gen 17:17; Gen 23:1|Mother of Isaac at ninety
Isaac|-1896|-1716|L|Gen 21:5; Gen 35:28-29|The promised son
Jacob|-1836|-1689|L|Gen 25:26; Gen 47:28|Became Israel
Joseph|-1745|-1635|L|Gen 41:46; Gen 50:26|From the pit to ruling Egypt
Aaron|-1574|-1452|L|Exo 7:7; Num 33:39|The first high priest
Moses|-1571|-1452|L|Exo 7:7; Deu 34:7|Led Israel out and saw the land
Joshua|-1536|-1426|A|Jos 1:1-2; Jos 24:29|Brought Israel into the land
Caleb|-1530|-1444|A|Jos 14:7-14|Followed fully; still strong at eighty-five
Othniel|-1405|-1354|W|Jdg 3:9-11|The first judge
Ehud|-1336|-1296|W|Jdg 3:15-30|The left-handed judge
Boaz|-1325|-1295|W|Rut 2:1-12; Rut 4:21-22|Redeemer of Ruth
Ruth|-1322|-1290|W|Rut 1:16-17; Mat 1:5|From Moab into the line of Christ
Deborah|-1285|-1245|W|Jdg 4:4-9; Jdg 5:7|A prophetess who judged Israel
Gideon|-1245|-1205|W|Jdg 6:11-16; Jdg 8:28|Won with three hundred men
Eli|-1239|-1141|A|1Sa 1:9; 1Sa 4:15-18|Priest at Shiloh, dead at ninety-eight
Hannah|-1185|-1165|W|1Sa 1:10-20; 1Sa 2:1-10|Prayed for a son and gave him back
Samuel|-1171|-1060|A|1Sa 3:19-21; 1Sa 25:1|The last judge
Samson|-1140|-1120|W|Jdg 13:24-25; Jdg 16:30-31|A Nazarite from birth
Saul|-1126|-1056|A|1Sa 9:1-2; 1Sa 31:1-6|Israel's first king
Jonathan|-1106|-1056|A|1Sa 18:1-4; 1Sa 31:2|Loved David as his own soul
David|-1086|-1015|L|2Sa 5:4; 1Ki 2:10-11|The shepherd king
Nathan|-1047|-1012|W|2Sa 7:2-17; 2Sa 12:1-7|"You are the man"
Solomon|-1035|-975|A|1Ki 3:5-12; 1Ki 11:42-43|Built the temple
Rehoboam|-1016|-958|L|1Ki 14:21|Lost ten tribes
Asa|-955|-914|W|1Ki 15:9-15|Took away the idols
Jehoshaphat|-949|-889|L|1Ki 22:42; 2Ch 20:3-12|Set himself to seek Jehovah
Ahab|-918|-897|W|1Ki 16:29-33|Israel's most wicked king
Elijah|-910|-896|W|1Ki 17:1; 2Ki 2:11|Taken up in a whirlwind
Elisha|-905|-838|W|1Ki 19:19-21; 2Ki 13:20|Received a double portion
Joash|-885|-839|L|2Ki 11:21; 2Ch 24:1-2|The hidden boy king
Jonah|-862|-856|W|2Ki 14:25; Jon 1:1-3|Three days in the fish
Uzziah|-826|-758|L|2Ch 26:3-5; 2Ch 26:21|Sixteen when he became king
Amos|-787|-784|W|Amo 1:1; Amo 7:14-15|A herdsman sent to Israel
Hosea|-785|-725|W|Hos 1:1-2|Married to show God's love
Isaiah|-760|-696|W|Isa 6:1-8|"Here am I; send me"
Micah|-750|-710|W|Mic 1:1; Mic 5:2|Named Bethlehem as His birthplace
Hezekiah|-751|-698|L|2Ki 18:2-5; 2Ki 20:5-6|Given fifteen more years
Manasseh|-710|-643|L|2Ki 21:1; 2Ch 33:10-13|Judah's longest reign
Josiah|-649|-610|L|2Ki 22:1-2; 2Ki 23:25|Turned to Jehovah with all his heart
Habakkuk|-626|-620|W|Hab 1:1; Hab 2:4|Learned to live by faith
Jeremiah|-629|-587|W|Jer 1:4-10; Lam 3:22-23|Wept over Jerusalem
Ezekiel|-625|-573|A|Ezk 1:1-3; Ezk 29:17|Saw the glory leave, and return
Daniel|-621|-534|A|Dan 1:6-8; Dan 10:1|Faithful through two empires
Zerubbabel|-536|-515|W|Ezr 3:8; Zec 4:6-10|Laid and finished the second temple
Haggai|-520|-519|W|Hag 1:1-8|"Consider your ways"
Zechariah|-520|-518|W|Zec 1:1; Zec 9:9|Saw the coming King
Esther|-479|-474|W|Est 2:17; Est 4:14-16|For such a time as this
Ezra|-458|-444|W|Ezr 7:6-10; Neh 8:1-2|Taught the law to the returned
Nehemiah|-445|-433|W|Neh 1:1-4; Neh 6:15|Rebuilt the wall in fifty-two days
Malachi|-433|-430|W|Mal 1:1; Mal 3:1|The last prophet before Christ
Herod the Great|-37|-1|W|Mat 2:1-3; Mat 2:16-19|King when Jesus was born
Mary|-3|33.5|W|Luk 1:26-38; Act 1:14|Mother of Jesus
John the Baptist|-2.1|32|A|Luk 1:57-66; Mrk 6:27-29|Prepared the way of the Lord
Jesus|-1.8|33.4|A|Luk 2:7; Mrk 15:37; Rev 1:18|Died, rose, and is living forever
`).map((r) => [r[0], +r[1], +r[2], ...r.slice(3)]);
export const LIVES = [...early, ...later].map(([n, a, b, k, r, line], i) => ({ i, n, a, b, k, refs: parseRefs(r), line, early: i < early.length, taken: n === 'Enoch' || n === 'Elijah', ever: n === 'Jesus' }));
// Ages the text adds up itself (years at the start of the reign plus the reign); reigns that share a year with the next king make the dates one off.
export const AGES = { Aaron: 123, Moses: 120, David: 70, Rehoboam: 58, Jehoshaphat: 60, Joash: 47, Hezekiah: 54 };
export const fromAdam = (y) => y + AM;
export const FLOOD = 1656 - AM;
