// The Timeline page's data: places, events, kings and prophets, the Gospel harmony, journeys,
// kingdoms and lifelines. Facts come from the Bible text itself; coordinates and outside dates are common knowledge.
// Refs are written "Gen 12:1-9" with the app's book ids.

// straight quotes in the lists below come out as proper ones
const curl = (s) => s.replace(/(\w)'/g, '$1’').replace(/"([^"]*)"/g, '“$1”');
const lines = (s) => curl(s).trim().split('\n').map((x) => x.split('|').map((y) => y.trim()));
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
`).map(([n, la, lo, s, r, q]) => [n, { n, la: +la, lo: +lo, s: +s, refs: parseRefs(r), q: q === '?' }]));

// year | title | refs | place | size (1 = biggest moments) | short date override
export const EVENTS = lines(`
-3121|God creates the heavens and the earth|Gen 1:1-31|| 1
-3030|The garden in Eden|Gen 2:8-25|| 2
-2938|The fall|Gen 3:1-24|| 1
-2847|Cain and Abel|Gen 4:1-16|| 3
-2755|Enoch walks with God|Gen 5:21-24|| 3
-2650|Noah builds the ark|Gen 6:9-22|| 2
-2560|The flood|Gen 7:11-24; 1Pe 3:20|| 1
-2460|The rainbow covenant|Gen 9:8-17|Ararat| 2
-2230|The tower of Babel|Gen 11:1-9|Babylon| 1
-2091|God calls Abram|Gen 12:1-9; Act 7:2-4|Haran| 1
-2085|The covenant with Abram|Gen 15:1-21|Hebron| 2
-2080|Ishmael is born|Gen 16:1-16|Hebron| 3
-2067|Circumcision; a new name|Gen 17:1-14|Hebron| 3
-2066.6|Sodom is destroyed|Gen 19:1-29|| 2
-2066|Isaac is born|Gen 21:1-7|Beer-sheba| 1
-2050|Abraham offers Isaac|Gen 22:1-19; Heb 11:17-19|Jerusalem| 1
-2026|Isaac marries Rebekah|Gen 24:1-67|Haran| 3
-2005|Jacob and Esau are born|Gen 25:19-34|| 2
-1928|Jacob's ladder at Bethel|Gen 28:10-22|Bethel| 1
-1918|Jacob's sons are born|Gen 29:31-30:24|Haran| 3
-1907|Jacob wrestles; becomes Israel|Gen 32:22-32|Penuel| 2
-1898|Joseph is sold|Gen 37:12-36|Dothan| 1
-1885|Joseph rules Egypt|Gen 41:37-57|Egypt| 1
-1876|Israel moves to Egypt|Gen 46:1-27; Exo 12:40|Goshen| 2
-1859|Jacob blesses his sons|Gen 49:1-33|Goshen| 3
-1700|Slavery in Egypt|Exo 1:8-22|Rameses| 2
-1526|Moses is born|Exo 2:1-10|Egypt| 1
-1486|Moses flees to Midian|Exo 2:11-25|Midian| 3
-1446.95|The burning bush|Exo 3:1-22|Mount Sinai| 1
-1446.4|The ten plagues|Exo 7:14-25; Exo 11:1-10|Egypt| 2
-1446.03|The Passover|Exo 12:1-42; 1Co 5:7|Rameses| 1
-1445.965|Crossing the Red Sea|Exo 14:1-31|Red Sea| 1
-1445.89|Manna from heaven|Exo 16:1-36; Jhn 6:31-35|Wilderness of Sin| 2
-1445.85|Water from the rock|Exo 17:1-7; 1Co 10:4|Rephidim| 3
-1445.76|The law at Sinai|Exo 19:1-25; Exo 20:1-21|Mount Sinai| 1
-1445.45|The golden calf|Exo 32:1-35|Mount Sinai| 2
-1445.06|God's glory fills the tabernacle|Exo 40:17-38|Mount Sinai| 1
-1445.02|The day of Atonement|Lev 16:1-34|Mount Sinai| 3
-1444.95|The camp is numbered|Num 1:1-54|Mount Sinai| 3
-1444.6|Twelve spies|Num 13:1-33; Num 14:1-38|Kadesh-barnea| 1
-1425|Forty years of wandering|Num 14:33-34; Deu 8:2-4|Kadesh-barnea| 2
-1407.4|Moses strikes the rock|Num 20:1-13|Kadesh-barnea| 3
-1407.2|The bronze serpent|Num 21:4-9; Jhn 3:14-15|| 2
-1407.0|Balaam blesses Israel|Num 22:1-41; Num 24:1-19|Plains of Moab| 3
-1406.15|Moses speaks to Israel|Deu 1:1-8; Deu 6:4-9|Plains of Moab| 2
-1406.01|Moses dies on Nebo|Deu 34:1-12|Mount Nebo| 1
-1405.6|Crossing the Jordan|Jos 3:1-17; Jos 4:1-24|Gilgal| 1
-1404|Jericho falls|Jos 6:1-27|Jericho| 1
-1402|The sun stands still|Jos 10:1-15|Gibeon| 3
-1395|The land is divided|Jos 14:1-5; Jos 18:1-10|Shiloh| 2
-1377|"As for me and my house"|Jos 24:14-28|Shechem| 2
-1330|Judges begin; Othniel|Jdg 2:11-19; Jdg 3:7-11|| 3
-1220|Deborah and Barak|Jdg 4:1-24|Mount Tabor| 2
-1180|Gideon's three hundred|Jdg 7:1-25|Jezreel| 1
-1118|Ruth and Boaz|Rut 1:16-22; Rut 4:13-22|Bethlehem| 1
-1100|Hannah's son Samuel|1Sa 1:9-28|Shiloh| 2
-1078|Samson's last day|Jdg 16:23-31|Gaza| 2
-1070|The ark is captured|1Sa 4:1-22|Aphek| 3
-1050|Saul becomes king|1Sa 10:17-27|Mizpah| 1
-1026|Samuel anoints David|1Sa 16:1-13|Bethlehem| 2
-1023|David and Goliath|1Sa 17:1-54|Valley of Elah| 1
-1015|David flees from Saul|1Sa 22:1-5; Psa 57:1-11|Adullam| 3
-1010|David becomes king|2Sa 2:1-4; 2Sa 5:1-5|Hebron| 1
-1003|Jerusalem; the ark comes home|2Sa 5:6-10; 2Sa 6:12-19|Jerusalem| 2
-999|God's covenant with David|2Sa 7:1-29|Jerusalem| 1
-991|David and Bathsheba|2Sa 11:1-27; Psa 51:1-19|Jerusalem| 3
-979|Absalom's revolt|2Sa 15:1-37|Jerusalem| 3
-969.5|Solomon asks for wisdom|1Ki 3:4-15|Gibeon| 2
-959|The temple is finished|1Ki 6:1-38; 1Ki 8:1-11|Jerusalem| 1
-946|The queen of Sheba|1Ki 10:1-13|Jerusalem| 3
-931|The kingdom splits|1Ki 12:1-24|Shechem| 1
-928|Two golden calves|1Ki 12:25-33|Bethel| 3
-866|Elijah and the ravens|1Ki 17:1-24|Zarephath| 3
-862|Fire on Mount Carmel|1Ki 18:20-46|Mount Carmel| 1
-852|Elijah taken up to heaven|2Ki 2:1-14|Jericho| 1
-845|Naaman washes in the Jordan|2Ki 5:1-19|Samaria| 3
-835|The boy king Joash|2Ki 11:1-21|Jerusalem| 3
-772|Jonah goes to Nineveh|Jon 1:1-17; Jon 3:1-10|Nineveh| 1
-740|Isaiah sees the Lord|Isa 6:1-13; Jhn 12:41|Jerusalem| 1
-722.2|Assyria takes Israel away|2Ki 17:5-23|Samaria| 1
-715|Hezekiah restores the temple|2Ch 29:1-36|Jerusalem| 3
-701|Jerusalem is delivered from Assyria|2Ki 19:14-37; Isa 37:14-38|Jerusalem| 1
-690|Manasseh's evil reign|2Ki 21:1-18; 2Ch 33:10-13|Jerusalem| 3
-627|Jeremiah is called|Jer 1:1-19|Jerusalem| 2
-622|The book of the law is found|2Ki 22:8-20|Jerusalem| 2
-605|Daniel is taken to Babylon|Dan 1:1-21|Babylon| 2
-593|Ezekiel sees God's glory|Ezk 1:1-28|Babylon| 2
-586.2|Jerusalem and the temple fall|2Ki 25:1-21; Lam 1:1-5|Jerusalem| 1
-580|The fiery furnace|Dan 3:1-30|Babylon| 2
-571|Ezekiel's temple vision|Ezk 40:1-4; Ezk 43:1-7|Babylon| 3|c. 573 BC
-561|Jehoiachin is lifted up|2Ki 25:27-30|Babylon| 3
-539.6|The writing on the wall|Dan 5:1-31|Babylon| 1|539 BC
-538|Cyrus sends the captives home|Ezr 1:1-11; Isa 44:28|Babylon| 1
-536|The altar and foundation are laid|Ezr 3:1-13|Jerusalem| 2
-520|Haggai and Zechariah stir them up|Hag 1:1-15; Zec 1:1-6; Ezr 5:1-2|Jerusalem| 2
-515.4|The second temple is finished|Ezr 6:13-22|Jerusalem| 1
-479|Esther becomes queen|Est 2:15-18|Susa| 2
-474|Esther saves her people|Est 7:1-10; Est 9:20-22|Susa| 1
-457.7|Ezra comes to Jerusalem|Ezr 7:1-10; Ezr 8:31-32|Jerusalem| 2
-444|Nehemiah rebuilds the wall|Neh 2:11-20; Neh 6:15-16|Jerusalem| 1
-443|The law is read aloud|Neh 8:1-12|Jerusalem| 2
-432|Malachi, the last prophet|Mal 1:1; Mal 4:1-6|Jerusalem| 2
-332|Alexander takes the land||Jerusalem| 2
-164|The temple is rededicated|Jhn 10:22|Jerusalem| 2
-63|Rome takes Jerusalem||Jerusalem| 2
-20|Herod rebuilds the temple|Jhn 2:20|Jerusalem| 3
-5.6|Gabriel comes to Mary|Luk 1:26-38|Nazareth| 2
-5|Jesus is born|Luk 2:1-20; Mat 1:18-25|Bethlehem| 1
-4.3|Escape to Egypt|Mat 2:13-23|Egypt| 3
7.5|The boy Jesus in the temple|Luk 2:41-52|Jerusalem| 3
26.8|Jesus is baptized|Mat 3:13-17; Mrk 1:9-11; Luk 3:21-22|Bethany beyond the Jordan| 1
27.1|Water into wine|Jhn 2:1-11|Cana| 2
27.35|Nicodemus comes by night|Jhn 3:1-21|Jerusalem| 2
27.6|The woman at the well|Jhn 4:1-42|Sychar| 2
28.3|The sermon on the mount|Mat 5:1-48; Luk 6:20-49|Sea of Galilee| 1
28.9|Jesus calms the sea|Mat 8:23-27; Mrk 4:35-41; Luk 8:22-25|Sea of Galilee| 2
29.27|Feeding the five thousand|Mat 14:13-21; Mrk 6:30-44; Luk 9:10-17; Jhn 6:1-15|Bethsaida| 1
29.5|"You are the Christ"|Mat 16:13-20|Caesarea Philippi| 1
29.6|The transfiguration|Mat 17:1-8; Mrk 9:2-8; Luk 9:28-36|| 2
30.05|Lazarus is raised|Jhn 11:1-44|Bethany| 1
30.24|Jesus enters Jerusalem|Mat 21:1-11; Mrk 11:1-11; Luk 19:28-44; Jhn 12:12-19|Jerusalem| 2
30.285|The Lord's table|Mat 26:17-30; Luk 22:7-23|Jerusalem| 2
30.32|The crucifixion|Mat 27:32-56; Mrk 15:21-41; Luk 23:26-49; Jhn 19:16-37|Jerusalem| 1
30.355|The resurrection|Mat 28:1-10; Mrk 16:1-8; Luk 24:1-12; Jhn 20:1-18|Jerusalem| 1
30.39|The ascension|Luk 24:50-53; Act 1:6-11|Bethany| 2
30.5|Pentecost|Act 2:1-47|Jerusalem| 1
33.2|Stephen is stoned|Act 7:54-60|Jerusalem| 2
34.6|Saul meets the Lord|Act 9:1-19|Damascus| 1
40|Peter goes to Cornelius|Act 10:1-48|Caesarea| 2
43|First called Christians|Act 11:19-26|Antioch| 2
47.3|Paul's first journey|Act 13:1-12|Antioch| 1
49|The conference in Jerusalem|Act 15:1-29|Jerusalem| 2
50|The gospel reaches Europe|Act 16:9-40|Philippi| 2
51|Paul in Corinth|Act 18:1-17|Corinth| 3
54|Three years in Ephesus|Act 19:1-20; Act 20:31|Ephesus| 2
57.3|Paul is arrested|Act 21:27-40|Jerusalem| 2
59.8|Shipwreck at Malta|Act 27:13-44; Act 28:1-10|Malta| 2
61|Paul in Rome|Act 28:16-31|Rome| 1
67|Paul's last letter|2Ti 4:6-8|Rome| 2
70|The temple is destroyed|Mat 24:1-2; Luk 21:20-24|Jerusalem| 1
95|John on Patmos|Rev 1:9-20|Patmos| 1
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
`).map(([y, t, r, pl, s, d], i) => ({ i, y: +y, t, refs: parseRefs(r), pl: pl || null, s: +s || 3, d }));

// People whose years the text gives (or nearly gives). a = dates are close, not stated
export const PEOPLE = lines(`
Abraham|-2166|-1991|Gen 11:27; Gen 25:7-8
Isaac|-2066|-1886|Gen 21:1-3; Gen 35:28-29
Jacob|-2006|-1859|Gen 25:26; Gen 47:28
Joseph|-1915|-1805|Gen 30:22-24; Gen 50:26
Aaron|-1529|-1406.5|Exo 7:7; Num 33:39
Moses|-1526|-1406|Exo 2:1-10; Deu 34:7
Samuel|-1100|-1015|1Sa 1:20; 1Sa 25:1
Saul|-1050|-1010|1Sa 10:1; 1Sa 31:6
David|-1040|-970|2Sa 5:4; 1Ki 2:10-11
Solomon|-970|-931|1Ki 1:39; 1Ki 11:42-43
Elijah|-870|-852|1Ki 17:1; 2Ki 2:11
Elisha|-855|-798|1Ki 19:19-21; 2Ki 13:20
Isaiah|-740|-681|Isa 1:1; Isa 6:8
Hezekiah|-740|-686|2Ki 18:1-2; 2Ki 20:21
Josiah|-648|-609|2Ki 22:1; 2Ki 23:29
Jeremiah|-627|-580|Jer 1:1-3; Jer 43:8
Ezekiel|-593|-571|Ezk 1:1-3; Ezk 29:17
Daniel|-605|-536|Dan 1:6; Dan 10:1
Zerubbabel|-538|-515|Ezr 3:8; Zec 4:9
Esther|-479|-473|Est 2:17; Est 9:29
Ezra|-458|-443|Ezr 7:6-10; Neh 8:1-2
Nehemiah|-445|-432|Neh 1:1; Neh 13:6
John the Baptist|-5.5|29|Luk 1:57-66; Mrk 6:27-29
Jesus|-5|30.4|Luk 2:7; Act 1:9
Peter|26.9|66|Jhn 1:41-42; Jhn 21:18-19
John|26.9|98|Mrk 1:19-20; Rev 1:9
Paul|33.2|67.5|Act 7:58; 2Ti 4:6-8
Timothy|49.5|67.5|Act 16:1-3; 2Ti 1:2-5
`).map(([n, a, b, r]) => ({ n, a: +a, b: +b, refs: parseRefs(r) }));

// ---------- Kings and prophets ----------
// name | from | to | years as printed | g right, e evil, m mixed (the Bible's own word on them) | chapters | verdict verse
const king = (side) => ([n, a, b, d, v, r, vv]) => ({ n, a: +a, b: +b, d, v, side, refs: parseRefs(r), vv: parseRefs(vv)[0] });
export const KINGS = [
  ...lines(`
Saul|-1050|-1010|c. 1050–1010 BC|m|1Sa 9-31|1Sa 15:26
David|-1010|-970|c. 1010–970 BC|g|2Sa 1-24; 1Ch 11-29|1Ki 15:5
Solomon|-970|-931|c. 970–931 BC|m|1Ki 1-11; 2Ch 1-9|1Ki 11:4`).map(king('U')),
  ...lines(`
Jeroboam I|-931|-910|931–910 BC|e|1Ki 12-14|1Ki 14:9
Nadab|-910|-909|910–909 BC|e|1Ki 15|1Ki 15:26
Baasha|-909|-886|909–886 BC|e|1Ki 15-16|1Ki 15:34
Elah|-886|-885.02|886–885 BC|e|1Ki 16|1Ki 16:13
Zimri|-885.02|-885|7 days, 885 BC|e|1Ki 16|1Ki 16:19
Omri|-885|-874|885–874 BC|e|1Ki 16|1Ki 16:25
Ahab|-874|-853|874–853 BC|e|1Ki 16-22|1Ki 16:30
Ahaziah|-853|-852|853–852 BC|e|1Ki 22; 2Ki 1|1Ki 22:52
Jehoram|-852|-841|852–841 BC|e|2Ki 3-9|2Ki 3:2
Jehu|-841|-814|841–814 BC|m|2Ki 9-10|2Ki 10:30
Jehoahaz|-814|-798|814–798 BC|e|2Ki 13|2Ki 13:2
Jehoash|-798|-782|798–782 BC|e|2Ki 13-14|2Ki 13:11
Jeroboam II|-782|-753|793–753 BC|e|2Ki 14|2Ki 14:24
Zechariah|-753|-752.3|6 months, 753 BC|e|2Ki 15|2Ki 15:9
Shallum|-752.3|-752.2|1 month, 752 BC|e|2Ki 15|2Ki 15:13
Menahem|-752.2|-742|752–742 BC|e|2Ki 15|2Ki 15:18
Pekahiah|-742|-740|742–740 BC|e|2Ki 15|2Ki 15:24
Pekah|-740|-732|752–732 BC|e|2Ki 15-16|2Ki 15:28
Hoshea|-732|-722|732–722 BC|e|2Ki 17|2Ki 17:2`).map(king('I')),
  ...lines(`
Rehoboam|-931|-913|931–913 BC|e|1Ki 12-14; 2Ch 10-12|2Ch 12:14
Abijah|-913|-911|913–911 BC|e|1Ki 15; 2Ch 13|1Ki 15:3
Asa|-911|-870|911–870 BC|g|1Ki 15; 2Ch 14-16|1Ki 15:11
Jehoshaphat|-870|-848|872–848 BC|g|1Ki 22; 2Ch 17-20|1Ki 22:43
Jehoram|-848|-841.1|848–841 BC|e|2Ki 8; 2Ch 21|2Ki 8:18
Ahaziah|-841.1|-841|841 BC|e|2Ki 8-9; 2Ch 22|2Ki 8:27
Athaliah|-841|-835|841–835 BC|e|2Ki 11; 2Ch 22-23|2Ch 22:10
Joash|-835|-796|835–796 BC|m|2Ki 11-12; 2Ch 24|2Ch 24:2
Amaziah|-796|-767|796–767 BC|m|2Ki 14; 2Ch 25|2Ch 25:2
Uzziah|-767|-740|792–740 BC|m|2Ki 15; 2Ch 26|2Ch 26:4
Jotham|-740|-732|750–732 BC|g|2Ki 15; 2Ch 27|2Ch 27:2
Ahaz|-732|-715|735–715 BC|e|2Ki 16; 2Ch 28|2Ki 16:2
Hezekiah|-715|-686|715–686 BC|g|2Ki 18-20; 2Ch 29-32|2Ki 18:3
Manasseh|-686|-642|697–642 BC|e|2Ki 21; 2Ch 33|2Ki 21:2
Amon|-642|-640|642–640 BC|e|2Ki 21; 2Ch 33|2Ki 21:20
Josiah|-640|-609.2|640–609 BC|g|2Ki 22-23; 2Ch 34-35|2Ki 22:2
Jehoahaz|-609.2|-609|3 months, 609 BC|e|2Ki 23; 2Ch 36|2Ki 23:32
Jehoiakim|-609|-598|609–598 BC|e|2Ki 23-24; 2Ch 36|2Ki 23:37
Jehoiachin|-598|-597|3 months, 597 BC|e|2Ki 24; 2Ch 36|2Ki 24:9
Zedekiah|-597|-586|597–586 BC|e|2Ki 24-25; 2Ch 36|2Ki 24:19`).map(king('J')),
];
// name | from | to | spoke to: I Israel, J Judah, N Nineveh, B the captives | where to read
export const PROPHETS = lines(`
Samuel|-1050|-1015|I|1Sa 7-16
Nathan|-1002|-968|J|2Sa 7; 2Sa 12; 1Ki 1
Ahijah|-934|-910|I|1Ki 11; 1Ki 14
Shemaiah|-931|-925|J|1Ki 12; 2Ch 12
Azariah|-898|-892|J|2Ch 15
Hanani|-878|-871|J|2Ch 16
Elijah|-870|-852|I|1Ki 17-19; 1Ki 21; 2Ki 1-2
Micaiah|-856|-852|I|1Ki 22
Elisha|-852|-798|I|2Ki 2-9; 2Ki 13
Jonah|-782|-760|N|Jon 1-4; 2Ki 14
Amos|-765|-755|I|Amo 1-9
Hosea|-755|-715|I|Hos 1-14
Isaiah|-740|-681|J|Isa 1-66; 2Ki 19-20
Micah|-735|-700|J|Mic 1-7
Nahum|-660|-640|N|Nam 1-3
Zephaniah|-632|-625|J|Zep 1-3
Jeremiah|-627|-580|J|Jer 1-52; Lam 1-5
Huldah|-623|-620|J|2Ki 22
Habakkuk|-609|-603|J|Hab 1-3
Daniel|-605|-580|B|Dan 1-12
Ezekiel|-593|-580|B|Ezk 1-48
`).map(([n, a, b, to, r]) => ({ n, a: +a, b: +b, to, refs: parseRefs(r) }));

// ---------- The Gospels side by side ----------
// "# part"  or  title | Matthew | Mark | Luke | John | place
export const HARMONY = lines(`
# He comes
The Word in the beginning||||1:1-18|
John's birth is promised|||1:5-25||Jerusalem
Gabriel comes to Mary|||1:26-38||Nazareth
John is born|||1:57-80||
Joseph's dream|1:18-25||||
Jesus is born|||2:1-7||Bethlehem
The shepherds|||2:8-20||Bethlehem
Simeon and Anna|||2:21-38||Jerusalem
The wise men|2:1-12||||Bethlehem
Escape to Egypt|2:13-23||||Egypt
In the temple at twelve|||2:41-52||Jerusalem
# He begins
John prepares the way|3:1-12|1:1-8|3:1-18|1:19-28|Bethany beyond the Jordan
The baptism|3:13-17|1:9-11|3:21-22||Bethany beyond the Jordan
The temptation|4:1-11|1:12-13|4:1-13||
"Behold, the Lamb of God"||||1:29-51|Bethany beyond the Jordan
Water into wine||||2:1-11|Cana
The temple cleansed, first time||||2:13-25|Jerusalem
Nicodemus||||3:1-21|Jerusalem
The woman at the well||||4:1-42|Sychar
# In Galilee
Preaching in Galilee|4:12-17|1:14-15|4:14-15|4:43-45|Capernaum
Rejected at Nazareth|||4:16-30||Nazareth
"Follow Me"|4:18-22|1:16-20|5:1-11||Sea of Galilee
Peter's mother-in-law|8:14-17|1:29-34|4:38-41||Capernaum
A leper is cleansed|8:1-4|1:40-45|5:12-16||
Let down through the roof|9:1-8|2:1-12|5:17-26||Capernaum
Matthew is called|9:9-13|2:13-17|5:27-32||Capernaum
New wine, fresh wineskins|9:14-17|2:18-22|5:33-39||
The pool of Bethesda||||5:1-47|Jerusalem
Lord of the Sabbath|12:1-14|2:23-3:6|6:1-11||
The twelve are chosen|10:1-4|3:13-19|6:12-16||
The sermon on the mount|5:1-7:29||6:17-49||Sea of Galilee
The centurion's faith|8:5-13||7:1-10||Capernaum
The widow's son at Nain|||7:11-17||Nain
John sends to ask|11:2-19||7:18-35||
A sinful woman anoints His feet|||7:36-50||
The sower|13:1-23|4:1-20|8:4-15||Sea of Galilee
The mustard seed|13:31-32|4:30-32|13:18-19||Sea of Galilee
He calms the sea|8:23-27|4:35-41|8:22-25||Sea of Galilee
Demons sent into the hogs|8:28-34|5:1-20|8:26-39||Gergesa
Jairus's daughter; the hem|9:18-26|5:21-43|8:40-56||Capernaum
The twelve are sent out|10:5-42|6:7-13|9:1-6||
John the Baptist is killed|14:1-12|6:14-29|9:7-9||
Feeding the five thousand|14:13-21|6:30-44|9:10-17|6:1-15|Bethsaida
Walking on the sea|14:22-33|6:45-52||6:16-21|Sea of Galilee
The bread of life||||6:22-71|Capernaum
The Canaanite woman|15:21-28|7:24-30|||Tyre
Feeding the four thousand|15:32-39|8:1-10|||
"You are the Christ"|16:13-20|8:27-30|9:18-21||Caesarea Philippi
The transfiguration|17:1-8|9:2-8|9:28-36||
The boy with a demon|17:14-21|9:14-29|9:37-43||
# To Jerusalem
At the Feast of Tabernacles||||7:1-52|Jerusalem
The light of the world||||8:12-59|Jerusalem
The man born blind||||9:1-41|Jerusalem
The good Shepherd||||10:1-18|Jerusalem
The good Samaritan|||10:25-37||
Martha and Mary|||10:38-42||Bethany
Teach us to pray|||11:1-13||
Lost sheep, lost coin, lost son|||15:1-32||
Lazarus is raised||||11:1-44|Bethany
Ten lepers|||17:11-19||
Let the children come|19:13-15|10:13-16|18:15-17||
The rich young ruler|19:16-30|10:17-31|18:18-30||
Blind Bartimaeus|20:29-34|10:46-52|18:35-43||Jericho
Zaccheus|||19:1-10||Jericho
# The last week
Mary anoints Him|26:6-13|14:3-9||12:1-8|Bethany
Riding into Jerusalem|21:1-11|11:1-11|19:28-44|12:12-19|Jerusalem
The temple is cleansed|21:12-17|11:15-19|19:45-48||Jerusalem
Whose image is this?|22:15-22|12:13-17|20:20-26||Jerusalem
The widow's two coins||12:41-44|21:1-4||Jerusalem
On the Mount of Olives|24:1-51|13:1-37|21:5-36||Jerusalem
The ten virgins|25:1-13||||Jerusalem
Judas agrees to betray Him|26:14-16|14:10-11|22:3-6||Jerusalem
He washes their feet||||13:1-20|Jerusalem
The Lord's table|26:20-30|14:17-26|22:14-23||Jerusalem
The vine and the Spirit||||14:1-16:33|Jerusalem
His prayer to the Father||||17:1-26|Jerusalem
Gethsemane|26:36-46|14:32-42|22:39-46|18:1|Jerusalem
He is arrested|26:47-56|14:43-52|22:47-53|18:2-12|Jerusalem
Peter denies Him|26:69-75|14:66-72|22:54-62|18:15-27|Jerusalem
Before Pilate|27:11-26|15:1-15|23:1-25|18:28-19:16|Jerusalem
The crucifixion|27:32-56|15:21-41|23:26-49|19:16-37|Jerusalem
The burial|27:57-61|15:42-47|23:50-56|19:38-42|Jerusalem
# He lives
The empty tomb|28:1-8|16:1-8|24:1-12|20:1-10|Jerusalem
Mary Magdalene sees Him||16:9-11||20:11-18|Jerusalem
On the way to Emmaus||16:12-13|24:13-35||Emmaus
He comes to the disciples|||24:36-49|20:19-23|Jerusalem
Thomas believes||||20:24-29|Jerusalem
Breakfast by the sea||||21:1-25|Sea of Galilee
"Go and disciple the nations"|28:16-20|16:15-18|||
The ascension||16:19-20|24:50-53||Bethany
`).map((r) => (r[0][0] === '#' ? { part: r[0].slice(2) } : {
  t: r[0], pl: r[5] || null, g: ['Mat', 'Mrk', 'Luk', 'Jhn'].map((b, i) => (r[i + 1] ? parseRefs(`${b} ${r[i + 1]}`)[0] : null)),
}));

// ---------- Journeys ----------
// Stops: "Place | year | what happened | verses". "~lat,lon" lines only bend the road.
const jr = (id, name, hue, group, src) => ({ id, name, hue, group, pts: lines(src).map((r) => (r[0][0] === '~'
  ? { via: r[0].slice(1).split(',').map(Number) } : { pl: r[0], y: +r[1], t: r[2], refs: parseRefs(r[3]) })) });
export const JOURNEYS = [
  jr('abraham', 'Abraham', 32, 'OT', `
Ur|-2100|Called out of Ur|Gen 11:31; Act 7:2-3
~31.9,45.4
Babylon|-2099
~33.3,43.9
Mari|-2098
~35.6,39.9
Haran|-2091|Terah dies; Abram sets out|Gen 11:32; Gen 12:1-5
Aleppo|-2090.8
~34.9,36.9
Damascus|-2090.5
Shechem|-2090.3|"To your seed I will give this land"|Gen 12:6-7
Bethel|-2090|An altar and a tent|Gen 12:8
~31.0,34.4
~30.95,33.0
Egypt|-2089|Down to Egypt in a famine|Gen 12:10-20
~31.02,33.0
~31.1,34.5
Bethel|-2087|Lot chooses the plain|Gen 13:1-12
Hebron|-2085|The oaks of Mamre; God's covenant|Gen 13:18; Gen 15:1-21
Gerar|-2067|Abimelech takes Sarah|Gen 20:1-18
Beer-sheba|-2060|Isaac is born; a well and a tree|Gen 21:1-7; Gen 21:31-33
Jerusalem|-2050|Moriah: Isaac on the altar|Gen 22:1-19
Hebron|-2029|Sarah is buried|Gen 23:1-20`),
  jr('jacob', 'Jacob', 300, 'OT', `
Beer-sheba|-1929|Leaves home, fleeing Esau|Gen 28:10
Bethel|-1928.5|The ladder set up to heaven|Gen 28:11-22
~33.4,36.2
~35.2,37.0
Haran|-1928|Twenty years with Laban|Gen 29:1-30; Gen 31:38
~35.0,37.2
~33.4,36.4
Gilead|-1909|A covenant with Laban|Gen 31:43-55
Penuel|-1908.5|Wrestles till daybreak|Gen 32:22-32
Shechem|-1908|Buys a piece of ground|Gen 33:18-20
Bethel|-1903|Back to the house of God|Gen 35:1-15
Bethlehem|-1902|Rachel dies; Benjamin is born|Gen 35:16-20
Hebron|-1900|Home to Isaac|Gen 35:27-29
Beer-sheba|-1876.5|"Do not be afraid to go down to Egypt"|Gen 46:1-4
~31.05,34.0
~30.9,32.7
Goshen|-1876|Sees Joseph again|Gen 46:28-34`),
  jr('joseph', 'Joseph', 170, 'OT', `
Hebron|-1898.4|Sent to find his brothers|Gen 37:12-14
Shechem|-1898.3|They have moved on|Gen 37:14-17
Dothan|-1898.2|Thrown in a pit, sold|Gen 37:18-28
~32.0,34.85
~31.3,34.2
~31.0,33.0
Egypt|-1898|From slave to ruler|Gen 39:1-6; Gen 41:37-46`),
  jr('exodus', 'The Exodus', 12, 'OT', `
Rameses|-1446.03|Passover night|Exo 12:29-37
Succoth|-1446.0|First camp|Exo 13:20
Red Sea|-1445.97|Through on dry ground|Exo 14:21-31
Marah|-1445.94|Bitter water made sweet|Exo 15:22-26
Elim|-1445.92|Twelve springs, seventy palms|Exo 15:27
Wilderness of Sin|-1445.89|Manna|Exo 16:1-21
Rephidim|-1445.85|Water from the rock|Exo 17:1-7
Mount Sinai|-1445.8|The law and the tabernacle|Exo 19:1-6; Exo 40:33-38`),
  jr('wilderness', 'The Wilderness', 44, 'OT', `
Mount Sinai|-1444.9|The cloud lifts|Num 10:11-13
Hazeroth|-1444.75|Miriam and Aaron speak against Moses|Num 12:1-16
~29.6,34.6
Kadesh-barnea|-1444.6|The spies; unbelief|Num 13:25-33; Num 14:26-35
~30.0,34.5
Ezion-geber|-1425|Years of wandering|Num 33:35; Deu 2:1
~30.0,34.7
Kadesh-barnea|-1407.4|Moses strikes the rock|Num 20:1-13
Mount Hor|-1407.3|Aaron dies|Num 20:22-29
~29.9,35.0
~29.7,35.3
~30.3,35.75
~31.0,35.95
Arnon|-1407.1|Into the land of the Amorites|Num 21:13-15
Heshbon|-1407|Sihon is defeated|Num 21:21-26
Plains of Moab|-1406.5|Deuteronomy|Deu 1:1-5
Mount Nebo|-1406.01|Moses sees the land and dies|Deu 34:1-6`),
  jr('conquest', 'Joshua', 96, 'OT', `
Plains of Moab|-1406|"Rise up, go across this Jordan"|Jos 1:1-9
Gilgal|-1405.6|Twelve stones; the manna stops|Jos 4:19-24; Jos 5:10-12
Jericho|-1404|The wall falls|Jos 6:12-21
Ai|-1403.5|Defeat, then victory|Jos 7:2-12; Jos 8:18-29
Shechem|-1403|Blessings and curses read|Jos 8:30-35
Gilgal|-1402.5|The Gibeonites' trick|Jos 9:3-15
Gibeon|-1402|The sun stands still|Jos 10:6-14
Lachish|-1401.6|The southern campaign|Jos 10:31-33
Hebron|-1401.4|Hebron is taken|Jos 10:36-37
~31.9,35.4
~32.5,35.52
Hazor|-1400.8|The northern campaign|Jos 11:1-11
Shiloh|-1395|The tent of meeting set up|Jos 18:1-10
Shechem|-1377|"We will serve Jehovah"|Jos 24:14-28`),
  jr('ruth', 'Ruth', 330, 'OT', `
Bethlehem|-1130|A famine; Elimelech's family leaves|Rut 1:1-2
~31.76,35.42
~31.75,35.62
Moab|-1129.5|Ten years; three widows|Rut 1:3-14
~31.75,35.64
~31.77,35.42
Bethlehem|-1119|"Your God will be my God"|Rut 1:16-22; Rut 4:13-17`),
  jr('ark', 'The Ark', 50, 'OT', `
Shiloh|-1071|Carried out to battle|1Sa 4:3-5
Aphek|-1070|Captured by the Philistines|1Sa 4:10-11
~31.9,34.75
Ashdod|-1069.9|Dagon falls|1Sa 5:1-7
Gath|-1069.8|Sent away|1Sa 5:8-9
Ekron|-1069.7|"Send it back"|1Sa 5:10-12
Beth-shemesh|-1069.5|Two cows bring it home|1Sa 6:10-15
Kiriath-jearim|-1069|In Abinadab's house|1Sa 7:1-2
Jerusalem|-1003|David dances before it|2Sa 6:12-19`),
  jr('david', 'David', 210, 'OT', `
Bethlehem|-1026|Anointed among his brothers|1Sa 16:1-13
Valley of Elah|-1023|Goliath falls|1Sa 17:40-51
Gibeah|-1020|In Saul's court|1Sa 18:5-16
Nob|-1016|The bread of the Presence|1Sa 21:1-9
Gath|-1015.8|Acts insane before Achish|1Sa 21:10-15
Adullam|-1015.5|Four hundred gather to him|1Sa 22:1-2
Keilah|-1015|Saves the city|1Sa 23:1-13
Ziph|-1014.5|Jonathan strengthens him|1Sa 23:14-18
En-gedi|-1014|Spares Saul in the cave|1Sa 24:1-15
Ziklag|-1012|Among the Philistines|1Sa 27:1-7
Hebron|-1010|King of Judah|2Sa 2:1-4
Jerusalem|-1003|King of all Israel|2Sa 5:1-10`),
  jr('elijah', 'Elijah', 18, 'OT', `
Brook Cherith|-866|Fed by ravens|1Ki 17:2-7
~32.9,35.55
Zarephath|-864|The widow's flour and oil|1Ki 17:8-24
~33.0,35.15
Mount Carmel|-862|Fire from heaven|1Ki 18:20-40
Jezreel|-861.9|Runs before Ahab|1Ki 18:44-46
~31.9,35.15
Beer-sheba|-861.8|Flees from Jezebel|1Ki 19:1-3
~30.2,34.5
Mount Sinai|-861.6|A gentle, quiet voice|1Ki 19:8-18
~29.8,35.0
~31.5,35.9
~32.2,35.65
Jericho|-852|Taken up in a whirlwind|2Ki 2:4-12`),
  jr('jonah', 'Jonah', 190, 'OT', `
Joppa|-775|Boards a ship for Tarshish|Jon 1:1-3
~32.7,33.6
~33.6,32.9
~34.6,33.9
~35.9,35.75
Aleppo|-773
Haran|-772.6
~36.9,41.2
Nineveh|-772|The whole city repents|Jon 3:1-10`),
  jr('israelexile', 'Israel to Assyria', 280, 'OT', `
Samaria|-722|The city falls after three years|2Ki 17:5-6
Damascus|-721.8
Hamath|-721.6
Aleppo|-721.5
Haran|-721.3
Gozan|-721.1|Settled by the river of Gozan|2Ki 17:6; 2Ki 18:11
Nineveh|-721|The land of Assyria|2Ki 17:23`),
  jr('exile', 'Judah to Babylon', 255, 'OT', `
Jerusalem|-586.3|The temple is burned|2Ki 25:8-12
~32.6,35.45
Damascus|-586.1
Riblah|-586|Zedekiah is judged|2Ki 25:6-7
Aleppo|-585.9
~35.8,39.0
Mari|-585.8
~33.5,43.0
Babylon|-585.6|By the rivers of Babylon|Psa 137:1-6; Jer 29:4-14`),
  jr('return', 'The Return', 150, 'OT', `
Babylon|-538|Cyrus: "Let him go up"|Ezr 1:1-6
~33.5,43.0
Mari|-537.7
~35.8,39.0
Aleppo|-537.5
Hamath|-537.4
Damascus|-537.3
~32.6,35.5
Jerusalem|-537|The altar, then the temple|Ezr 3:1-13; Ezr 6:14-16`),
  jr('nehemiah', 'Nehemiah', 120, 'OT', `
Susa|-445|Cupbearer to the king|Neh 1:1-11; Neh 2:1-8
Babylon|-444.9
Mari|-444.8
Aleppo|-444.7
Damascus|-444.6
~32.6,35.5
Jerusalem|-444.5|The wall in fifty-two days|Neh 2:11-18; Neh 6:15`),
  jr('birth', 'Jesus as a child', 340, 'NT', `
Nazareth|-5.6|Gabriel comes to Mary|Luk 1:26-38
~32.4,35.45
Jericho|-5.05
Bethlehem|-5|Born and laid in a manger|Luk 2:1-7
Jerusalem|-4.9|Presented in the temple|Luk 2:22-38
Bethlehem|-4.5|The wise men|Mat 2:1-12
~31.3,34.4
~31.0,33.3
Egypt|-4.3|Safe from Herod|Mat 2:13-15
~31.05,33.3
~31.7,34.65
~32.4,34.95
Nazareth|-4|Home|Mat 2:19-23`),
  jr('ministry', 'The Ministry of Jesus', 350, 'NT', `
Nazareth|26.7|Leaves home|Mrk 1:9
Bethany beyond the Jordan|26.8|Baptized|Mat 3:13-17
Cana|27.1|Water into wine|Jhn 2:1-11
Capernaum|27.2|A few days there|Jhn 2:12
Jerusalem|27.3|The temple; Nicodemus|Jhn 2:13-22; Jhn 3:1-21
Sychar|27.6|Living water|Jhn 4:5-26
Nazareth|27.8|Rejected|Luk 4:16-30
Capernaum|28|His own city|Mat 4:13-17; Mrk 2:1-12
Nain|28.5|"Young man, arise"|Luk 7:11-17
Sea of Galilee|28.9|"Be silent! Be still!"|Mrk 4:35-41
Gergesa|28.95|Legion is set free|Mrk 5:1-20
Bethsaida|29.27|Five loaves, two fish|Luk 9:10-17
Tyre|29.4|A mother's faith|Mat 15:21-28
Caesarea Philippi|29.5|"You are the Christ"|Mat 16:13-20
Capernaum|29.65|The tax money in the fish|Mat 17:24-27
Jerusalem|29.8|"I am the light of the world"|Jhn 7:14; Jhn 8:12
Bethany beyond the Jordan|30|Beyond the Jordan|Jhn 10:40-42
Bethany|30.05|"Lazarus, come out!"|Jhn 11:17-44
Jericho|30.2|Bartimaeus and Zaccheus|Mrk 10:46-52; Luk 19:1-10
Bethany|30.23|Mary's ointment|Jhn 12:1-8
Jerusalem|30.32|Crucified and risen|Jhn 19:16-30; Jhn 20:1-18`),
  jr('philip', 'Philip', 60, 'ACTS', `
Jerusalem|33.4|One of the seven|Act 6:5; Act 8:1
Samaria|33.6|Great joy in that city|Act 8:5-8
~31.8,35.1
Gaza|33.8|The Ethiopian eunuch, on the desert road|Act 8:26-39
Ashdod|33.85|Found at Azotus, preaching|Act 8:40
Caesarea|33.9|Preaches in every city on the way|Act 8:40; Act 21:8`),
  jr('peter', 'Peter', 186, 'ACTS', `
Jerusalem|33.65|Sent down with John|Act 8:14
Samaria|33.7|They receive the Holy Spirit|Act 8:14-17
Jerusalem|33.75|Gospel in the villages on the way|Act 8:25
Lydda|39|Aeneas is healed|Act 9:32-35
Joppa|39.3|Dorcas is raised; the great sheet|Act 9:36-43; Act 10:9-16
Caesarea|40|Cornelius: the door opens to the nations|Act 10:24-48
Jerusalem|40.2|Tells the brothers what God did|Act 11:1-18`),
  jr('paul0', 'Paul’s early years', 220, 'PAUL', `
Jerusalem|33.5|Saul ravages the church|Act 8:1-3
~32.7,35.55
Damascus|34.2|A light from heaven|Act 9:1-19
Arabia|34.8|Into Arabia|Gal 1:15-17
Damascus|36.6|Let down in a basket|Act 9:23-25
~32.7,35.55
Jerusalem|37|Fifteen days with Peter|Gal 1:18; Act 9:26-28
Caesarea|37.1|Sent off to Tarsus|Act 9:30
~34.5,34.9
Tarsus|37.3|Home for some years|Act 9:30; Gal 1:21
Antioch|43|Barnabas brings him|Act 11:25-26
~34.5,36.2
Jerusalem|46|Relief for the famine|Act 11:27-30
~34.5,36.2
Antioch|46.5|Back with Mark|Act 12:25`),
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
Antioch|49.4|With Silas|Act 15:36-41
Tarsus|49.5
~37.3,34.75
Derbe|49.6|Back to Derbe|Act 16:1
Lystra|49.7|Timothy joins|Act 16:1-3
~38.6,31.3
Troas|49.9|"Come over into Macedonia"|Act 16:8-10
~40.45,25.6
Neapolis|49.95|Europe|Act 16:11
Philippi|50|Lydia; the jailer|Act 16:12-34
Amphipolis|50.12
Thessalonica|50.2|Three Sabbaths|Act 17:1-9
Berea|50.3|Examining the Scriptures daily|Act 17:10-14
~39.9,22.85
~38.6,23.6
~37.65,24.1
Athens|50.4|The unknown God|Act 17:16-34
Corinth|50.5|A year and six months|Act 18:1-11
Cenchrea|52|Sail for Syria|Act 18:18
~37.5,25.2
Ephesus|52.1|A first visit|Act 18:19-21
~36.3,27.6
~34.6,31.5
Caesarea|52.25|Lands at Caesarea|Act 18:22
Jerusalem|52.3|Greets the church|Act 18:22
~34.0,36.1
Antioch|52.5|Home again|Act 18:22`),
  jr('paul3', 'Paul’s third journey', 28, 'PAUL', `
Antioch|53|Sets out again|Act 18:23
Tarsus|53.1
~37.3,34.75
Derbe|53.2
Iconium|53.3
Pisidian Antioch|53.4|Through Galatia and Phrygia|Act 18:23
~38.2,29.4
Ephesus|53.6|Three years|Act 19:1-20; Act 20:31
Troas|56|An open door|2Co 2:12-13
~40.45,25.6
Philippi|56.2|Macedonia|Act 20:1-2
Thessalonica|56.4
~39.8,22.7
~38.5,23.0
Corinth|56.8|Three months in Greece|Act 20:2-3
~38.6,22.95
~39.8,22.6
Thessalonica|57.1
Philippi|57.2|After Unleavened Bread|Act 20:6
~40.45,25.6
Troas|57.25|Eutychus raised|Act 20:7-12
Assos|57.27
Mitylene|57.28
~38.2,26.1
Miletus|57.3|Farewell to the elders|Act 20:17-38
Cos|57.32
Rhodes|57.33
Patara|57.34
~35.0,31.6
Tyre|57.36|Prayer on the beach|Act 21:3-6
Ptolemais|57.38
Caesarea|57.4|Agabus and the belt|Act 21:8-14
Jerusalem|57.45|Arrested in the temple|Act 21:17-36`),
  jr('paul4', 'Paul’s voyage to Rome', 268, 'PAUL', `
Jerusalem|57.5|"Take courage"|Act 23:11
Caesarea|57.6|Two years in custody|Act 23:33; Act 24:27
Sidon|59.55|Friends care for him|Act 27:3
~34.6,34.9
~35.75,34.6
~36.05,32.3
Myra|59.6|A ship of Alexandria|Act 27:5-6
Cnidus|59.68|Slow sailing|Act 27:7
~35.6,26.75
~34.95,26.1
Fair Havens|59.75|Paul's warning|Act 27:8-12
~34.7,23.9
~34.9,20.5
~35.4,17.2
Malta|59.83|Shipwreck; all are safe|Act 27:39-44; Act 28:1-10
Syracuse|60.05|Three days|Act 28:12
Rhegium|60.08
~38.7,15.2
Puteoli|60.1|Brothers there|Act 28:13-14
Rome|60.2|Two years, preaching unhindered|Act 28:16-31`),
  jr('seven', 'The seven churches', 240, 'ACTS', `
Patmos|95|"What you see write in a scroll"|Rev 1:9-11
~37.75,27.05
Ephesus|95.1|The first love|Rev 2:1-7
Smyrna|95.2|Faithful unto death|Rev 2:8-11
Pergamos|95.3|The hidden manna|Rev 2:12-17
Thyatira|95.4|The morning star|Rev 2:18-29
Sardis|95.5|Be watchful|Rev 3:1-6
Philadelphia|95.6|An open door|Rev 3:7-13
Laodicea|95.7|He stands at the door|Rev 3:14-22`),
];

// ---------- Kingdoms (soft shapes, only roughly to scale) ----------
// id | name | hue | from | to | outline lat,lon ...
export const REALMS = lines(`
kingdom|Israel under David and Solomon|42|-1003|-931|34.9,35.8 35.2,37.2 35.4,39.0 34.2,38.4 33.2,37.2 32.2,36.6 31.2,36.4 30.4,36.0 29.5,35.1 30.4,34.3 31.0,34.0 31.75,34.55 32.6,34.8 33.1,35.05 33.2,35.35 34.2,36.0
israel|Israel|20|-931|-722|33.3,35.45 33.3,36.1 32.7,36.4 31.95,36.0 31.5,35.75 31.6,35.5 31.85,35.5 31.88,35.0 31.95,34.7 32.5,34.8 32.8,34.9 33.05,35.05
judah|Judah|225|-931|-586|31.88,35.0 31.85,35.5 31.5,35.45 31.0,35.4 30.7,35.0 30.6,34.45 31.0,34.35 31.4,34.6 31.7,34.75
assyria|Assyria|0|-745|-612|37.3,36.0 38.4,38.5 38.6,42.0 37.8,45.0 36.0,46.4 34.0,46.8 32.2,47.4 30.2,48.3 29.9,46.8 31.4,44.0 33.0,41.6 34.4,39.0 33.4,37.0 31.6,36.2 30.6,35.5 30.9,33.8 31.7,34.4 33.2,35.0 34.6,35.7 36.0,35.6
babylon|Babylon|268|-605|-539|36.9,35.2 37.6,38.0 37.2,41.5 36.2,44.2 34.6,45.6 33.0,47.2 30.6,49.0 29.4,48.4 29.4,46.2 30.8,43.2 31.6,40.0 30.4,38.0 29.5,35.2 30.6,34.0 31.6,34.3 33.2,35.0 34.6,35.7 36.0,35.6
persia|Persia|172|-539|-331|41.8,24.0 41.4,28.6 41.3,32.0 42.0,35.0 41.3,38.5 41.8,42.0 40.6,48.0 39.0,49.2 37.0,50.2 37.0,56.0 24.0,56.0 26.8,52.0 29.8,48.5 29.4,46.6 31.0,43.0 31.8,39.5 30.0,36.5 28.2,34.6 27.4,33.6 24.0,35.2 22.0,33.5 23.0,31.5 27.0,29.5 29.6,27.0 31.6,24.6 33.0,28.0 34.2,32.0 35.6,32.0 36.0,30.0 36.6,27.6 38.6,26.0 40.3,25.6
greece|Alexander's Greece|205|-331|-200|42.6,20.0 42.8,27.8 41.4,29.6 40.4,33.0 39.6,38.0 38.8,43.0 38.2,48.0 37.2,50.4 37.0,56.0 24.0,56.0 26.8,52.0 29.8,48.5 29.4,46.6 31.0,43.0 31.8,39.5 30.0,36.5 28.2,34.6 27.4,33.6 24.0,35.2 23.0,32.0 27.0,29.5 29.6,26.0 31.8,24.6 33.6,28.0 34.6,32.0 35.6,32.0 36.0,29.0 34.8,26.0 34.8,23.2 36.2,22.0 38.0,20.2 40.0,19.2
rome|Rome|352|-63|100|48.0,6.0 46.6,14.0 45.4,19.0 44.0,23.0 44.2,28.8 42.0,28.2 41.4,31.0 42.0,35.0 41.0,38.6 38.8,39.2 37.2,38.0 35.6,38.4 33.4,37.0 31.4,36.2 30.8,34.6 28.0,34.0 24.0,35.6 23.6,32.6 27.0,30.0 29.6,28.0 30.6,24.0 29.6,19.0 32.0,13.0 32.6,10.5 34.0,6.0
`).map(([id, n, hue, a, b, pts]) => ({ id, n, hue: +hue, a: +a, b: +b, pts: pts.split(' ').map((x) => x.split(',').map(Number)) }));

// ---------- Lifelines, Adam to Jesus ----------
// Genesis 5 and 11 count the years from Adam; every number there is added up from the chapters themselves (Terah was
// 130 at Abraham's birth: Gen 11:32, 12:4, Acts 7:4). From Abraham on, years are BC, on the same dates as the rest of the page.
// name | from | to | how sure | verses | one line
//   L = the text gives the ages   A = close   W = only the years of his work are known, not his birth or death
const AM = 4174; // Abraham was born 2008 years from Adam and c. 2166 BC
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
Abraham|-2166|-1991|L|Gen 12:1-4; Gen 25:7|Called out by the God of glory
Sarah|-2156|-2029|L|Gen 17:17; Gen 23:1|Mother of Isaac at ninety
Isaac|-2066|-1886|L|Gen 21:5; Gen 35:28-29|The promised son
Jacob|-2006|-1859|L|Gen 25:26; Gen 47:28|Became Israel
Joseph|-1915|-1805|L|Gen 41:46; Gen 50:26|From the pit to ruling Egypt
Aaron|-1529|-1406.5|L|Exo 7:7; Num 33:39|The first high priest
Moses|-1526|-1406|L|Exo 7:7; Deu 34:7|Led Israel out and saw the land
Joshua|-1487|-1377|A|Jos 1:1-2; Jos 24:29|Brought Israel into the land
Caleb|-1485|-1399|A|Jos 14:7-14|Followed fully; still strong at eighty-five
Othniel|-1350|-1310|W|Jdg 3:9-11|The first judge
Ehud|-1290|-1250|W|Jdg 3:15-30|The left-handed judge
Deborah|-1220|-1180|W|Jdg 4:4-9; Jdg 5:7|A prophetess who judged Israel
Gideon|-1179|-1140|W|Jdg 6:11-16; Jdg 8:28|Won with three hundred men
Eli|-1168|-1070|A|1Sa 1:9; 1Sa 4:15-18|Priest at Shiloh, dead at ninety-eight
Boaz|-1150|-1100|W|Rut 2:1-12; Rut 4:21-22|Redeemer of Ruth
Ruth|-1130|-1090|W|Rut 1:16-17; Mat 1:5|From Moab into the line of Christ
Hannah|-1115|-1090|W|1Sa 1:10-20; 1Sa 2:1-10|Prayed for a son and gave him back
Samson|-1098|-1078|W|Jdg 13:24-25; Jdg 16:30-31|A Nazarite from birth
Samuel|-1100|-1015|A|1Sa 3:19-21; 1Sa 25:1|The last judge
Saul|-1080|-1010|A|1Sa 9:1-2; 1Sa 31:1-6|Israel's first king
Jonathan|-1060|-1010|A|1Sa 18:1-4; 1Sa 31:2|Loved David as his own soul
David|-1040|-970|L|2Sa 5:4; 1Ki 2:10-11|The shepherd king
Nathan|-1002|-968|W|2Sa 7:2-17; 2Sa 12:1-7|"You are the man"
Solomon|-990|-931|A|1Ki 3:5-12; 1Ki 11:42-43|Built the temple
Rehoboam|-972|-913|L|1Ki 14:21|Lost ten tribes
Asa|-911|-870|W|1Ki 15:9-15|Took away the idols
Jehoshaphat|-907|-848|L|1Ki 22:42; 2Ch 20:3-12|Set himself to seek Jehovah
Ahab|-874|-853|W|1Ki 16:29-33|Israel's most wicked king
Elijah|-870|-852|W|1Ki 17:1; 2Ki 2:11|Taken up in a whirlwind
Elisha|-855|-798|W|1Ki 19:19-21; 2Ki 13:20|Received a double portion
Joash|-842|-796|L|2Ki 11:21; 2Ch 24:1-2|The hidden boy king
Uzziah|-808|-740|L|2Ch 26:3-5; 2Ch 26:21|Sixteen when he became king
Jonah|-782|-760|W|2Ki 14:25; Jon 1:1-3|Three days in the fish
Amos|-765|-755|W|Amo 1:1; Amo 7:14-15|A herdsman sent to Israel
Hosea|-755|-715|W|Hos 1:1-2|Married to show God's love
Hezekiah|-740|-686|L|2Ki 18:2-5; 2Ki 20:5-6|Given fifteen more years
Isaiah|-740|-681|W|Isa 6:1-8|"Here am I; send me"
Micah|-735|-700|W|Mic 1:1; Mic 5:2|Named Bethlehem as His birthplace
Manasseh|-709|-642|L|2Ki 21:1; 2Ch 33:10-13|Judah's longest reign
Josiah|-648|-609|L|2Ki 22:1-2; 2Ki 23:25|Turned to Jehovah with all his heart
Jeremiah|-627|-580|W|Jer 1:4-10; Lam 3:22-23|Wept over Jerusalem
Habakkuk|-609|-603|W|Hab 1:1; Hab 2:4|Learned to live by faith
Ezekiel|-623|-571|A|Ezk 1:1-3; Ezk 29:17|Saw the glory leave, and return
Daniel|-620|-536|A|Dan 1:6-8; Dan 10:1|Faithful through two empires
Zerubbabel|-538|-515|W|Ezr 3:8; Zec 4:6-10|Laid and finished the second temple
Haggai|-520|-519|W|Hag 1:1-8|"Consider your ways"
Zechariah|-520|-516|W|Zec 1:1; Zec 9:9|Saw the coming King
Esther|-479|-473|W|Est 2:17; Est 4:14-16|For such a time as this
Ezra|-458|-443|W|Ezr 7:6-10; Neh 8:1-2|Taught the law to the returned
Nehemiah|-445|-432|W|Neh 1:1-4; Neh 6:15|Rebuilt the wall in fifty-two days
Malachi|-440|-430|W|Mal 1:1; Mal 3:1|The last prophet before Christ
Herod the Great|-37|-4|W|Mat 2:1-3; Mat 2:16-19|King when Jesus was born
Mary|-6|33|W|Luk 1:26-38; Act 1:14|Mother of Jesus
John the Baptist|-5.5|29|A|Luk 1:57-66; Mrk 6:27-29|Prepared the way of the Lord
Jesus|-5|30.4|A|Luk 2:7; Mrk 15:37; Rev 1:18|Died, rose, and is living forever
`).map((r) => [r[0], +r[1], +r[2], ...r.slice(3)]);
export const LIVES = [...early, ...later].map(([n, a, b, k, r, line], i) => ({ i, n, a, b, k, refs: parseRefs(r), line, early: i < early.length, taken: n === 'Enoch' || n === 'Elijah', ever: n === 'Jesus' }));
export const fromAdam = (y) => y + AM;
export const FLOOD = 1656 - AM;
