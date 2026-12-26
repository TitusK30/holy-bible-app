// Pictures of Christ in the Old Testament: each person or thing beside Him, line by line.
import { parseRefs, lines } from './data.js';
import { P, $, h, esc, hue, calm } from './fx.js';
import { glyph } from './glyphs.js';

// "# id | name | hue"  then  "= name | what Christ is | glyph | notes | Life-study"  then  "their line | verse | His line | verse"
export const TGROUPS = [], TYPES = [];
for (const r of lines(`
# people|People|350
= Adam|The last Adam|man|1Co 15:45.1; Gen 2:7.2|
Made a living soul|Gen 2:7|Became a life-giving Spirit|1Co 15:45
From his opened side came a bride|Gen 2:21-22|From His pierced side came blood and water|Jhn 19:34
Head of the old race|1Co 15:22|Head of the new|Rom 5:18-19
= Melchizedek|King and High Priest|crown|Gen 14:18.1; Heb 7:3.1|genesis/43
King of righteousness and of peace|Gen 14:18; Heb 7:2|The King who is our peace|Eph 2:14
Brought bread and wine|Gen 14:18|Gave the bread and the cup|Mat 26:26-28
No beginning or end is written|Heb 7:3|A Priest forever|Psa 110:4; Heb 7:24
= Isaac|The Father's beloved Son|lamb|Mat 1:1.4; Gen 22:2.1|genesis/57
The only son, whom his father loved|Gen 22:2|The only begotten Son|Jhn 3:16
Carried the wood up the hill|Gen 22:6|Carried His own cross|Jhn 19:17
Given back as from the dead|Heb 11:19|Raised on the third day|1Co 15:4
A bride was brought to him from far away|Gen 24:64-67|The church, His bride|Eph 5:25-27
= Joseph|Rejected, then exalted|coat|Gen 37:3.1|genesis/114
Hated by his own brothers|Gen 37:4|His own did not receive Him|Jhn 1:11
Sold for pieces of silver|Gen 37:28|Thirty pieces of silver|Mat 26:15
Lifted from prison to the throne|Gen 41:39-44|From death to God's right hand|Act 2:32-33
Gave bread to the whole world|Gen 41:55-57|The bread of life|Jhn 6:35
Forgave those who sold him|Gen 45:4-8|"Father, forgive them"|Luk 23:34
= Moses|The Prophet and Deliverer|staff|Exo 3:2.1|exodus/184
Kept alive when the king killed the babies|Exo 2:1-10|Kept alive when Herod did the same|Mat 2:13-16
Left the palace to be with his people|Heb 11:24-26|Emptied Himself and became a man|Php 2:6-7
Led Israel out of slavery|Exo 12:51|Sets us free|Jhn 8:36
"A Prophet like me"|Deu 18:15|This is He|Act 3:22
Faithful in God's house as a servant|Heb 3:5|Faithful over it as a Son|Heb 3:6
= Aaron|Our great High Priest|priest|Exo 28:1.1; Num 17:8.1|exodus/116
Carried the names of Israel on his heart|Exo 28:29|Lives always to intercede for us|Heb 7:25
Went in once a year with blood|Lev 16:15-17|Went in once for all with His own|Heb 9:11-12
His dead staff budded overnight|Num 17:8|Life out of death|Jhn 11:25
= Joshua|He brings us into rest|sword|Jos 1:1.2|joshua/1
The same name as Jesus in Hebrew|Num 13:16|"You shall call His name Jesus"|Mat 1:21
Took over where Moses had to stop|Jos 1:1-2|Did what the law could not do|Rom 8:3
Led the people into the good land|Jos 21:43-45|Gives us the true rest|Heb 4:8-10
= Boaz|The Redeemer|wheat|Rut 2:1.1|ruth/6
A near kinsman, able to redeem|Rut 2:1; Rut 2:20|Became flesh and blood like us|Heb 2:14
Paid the price in public|Rut 4:9-10|Bought us with His blood|1Pe 1:18-19
Married the foreigner|Rut 4:13|Makes Gentiles one with Him|Eph 2:12-13
= David|The Shepherd King|harp|1Sa 16:1.1; 2Sa 5:3.1|1-samuel/12
A shepherd from Bethlehem|1Sa 16:1; 1Sa 16:11|The good Shepherd, born in Bethlehem|Jhn 10:11; Luk 2:4-7
Anointed, yet hunted for years|1Sa 16:13; 1Sa 23:14|Anointed, yet rejected|Act 4:26-27
Killed the giant alone, for everyone|1Sa 17:45-50|Defeated the devil by His death|Heb 2:14
King over all Israel|2Sa 5:3-5|On David's throne forever|Luk 1:32-33
= Solomon|Wisdom, peace and glory|temple|Mat 1:1.3; Mat 12:42.1|1-kings/3
The son of David, a king of peace|1Ch 22:9|Greater than Solomon|Mat 12:42
Built the house of God|1Ki 6:14|"I will build My church"|Mat 16:18
Nations came to hear him|1Ki 10:1-9|In Him all wisdom is hidden|Col 2:3
= Jonah|Three days and three nights|fish|Jon 1:17.1; Mat 12:40.1|jonah/1
Thrown into the sea, and it grew calm|Jon 1:15|Went into death, and made peace|Col 1:20
Three days inside the fish|Jon 1:17|Three days in the heart of the earth|Mat 12:40
Then preached to a Gentile city|Jon 3:1-5|Then the gospel went to all nations|Mat 28:19
# things|Things|42
= The coats of skin|Our covering|coat|Gen 4:4.1|genesis/21
An animal died to cover them|Gen 3:21|His death covers us|Rom 3:25
God made them and put them on|Gen 3:21|Christ our righteousness|1Co 1:30
= Noah's ark|Saved through judgment|ark|Gen 6:14.1; Gen 6:14.3|genesis/31
One door|Gen 6:16|"I am the door"|Jhn 10:9
Covered inside and out with pitch|Gen 6:14|Covered by His blood|1Pe 1:19
Lifted up by the very water that judged|Gen 7:17|Saved through water, by His resurrection|1Pe 3:20-21
= The ladder|Heaven joined to earth|ladder|Gen 28:12.2|
Set on earth, its top in heaven|Gen 28:12|The Son of Man, God joined to man|Jhn 1:51
"This is none other than the house of God"|Gen 28:17|In Him we become God's house|Eph 2:20-22
= The Passover lamb|The Lamb of God|lamb|Exo 12:3.1; Exo 12:6.1|exodus/23
Without blemish, watched for four days|Exo 12:3-6|Examined, and no fault found in Him|Jhn 19:4
Its blood on the door kept them safe|Exo 12:13|Justified by His blood|Rom 5:9
Not one bone broken|Exo 12:46|Not one bone broken|Jhn 19:36
They ate it, ready to leave|Exo 12:8-11|Christ our Passover, let us keep the feast|1Co 5:7-8
= The Red Sea|Out of the world|waves|Exo 14:22.1|
Israel went through on dry ground|Exo 14:21-22|We are baptized into Christ|1Co 10:1-2; Gal 3:27
The enemy was buried in the water|Exo 14:27-28|The old man was buried with Him|Rom 6:4-6
= Manna|The bread from heaven|bread|Exo 16:4.1|exodus/35
Came down with the dew, small and white|Exo 16:14; Exo 16:31|Came down from heaven|Jhn 6:33
Fresh every morning|Exo 16:21|He who eats Me shall live because of Me|Jhn 6:57
A jar kept before God|Exo 16:33-34|The hidden manna for the overcomers|Rev 2:17
= The struck rock|Living water|rock|Exo 17:6.1; Exo 17:6.2|exodus/40
Struck once with Moses' staff|Exo 17:6|Struck by God's law on the cross|Isa 53:4-5
Water poured out for all the people|Exo 17:6|The Spirit, for all who thirst|Jhn 7:37-39
It followed them|1Co 10:4|"I am with you all the days"|Mat 28:20
= The tabernacle|God living with man|tent|Exo 26:1.1|exodus/184
God's glory filled a tent|Exo 40:34|The Word became flesh and tabernacled among us|Jhn 1:14
The only place to meet God|Exo 29:42-43|No one comes to the Father except through Him|Jhn 14:6
= The two goats|Sin paid for, and sent away|goat|Lev 16:8.1|leviticus/46
One died, and its blood went in|Lev 16:15|He entered once for all|Heb 9:12
One carried the sins far away|Lev 16:21-22|As far as the east is from the west|Psa 103:12
= The bronze serpent|Look and live|serpent|Num 21:8.1|numbers/32
The likeness of what was killing them|Num 21:6-9|In the likeness of the flesh of sin|Rom 8:3
Lifted high on a pole|Num 21:9|The Son of Man lifted up|Jhn 3:14
Whoever looked, lived|Num 21:9|Whoever believes has eternal life|Jhn 3:15
= The cities of refuge|Somewhere to run|city|Num 35:6.1|numbers/47
Open to anyone, Israelite or stranger|Num 35:15|Whoever comes to Him|Jhn 6:37
Safe inside, whatever was behind them|Num 35:11-12|No condemnation in Christ Jesus|Rom 8:1
Free when the high priest died|Num 35:25|Free through the death of our High Priest|Heb 9:15
= The good land|All that He is|land|Deu 8:7.1|joshua/10
Wide, and flowing with milk and honey|Exo 3:8|Unsearchably rich|Eph 3:8
Possessed step by step|Deu 11:24|Rooted in Him, and walking in Him|Col 2:6-7
= The temple|God's dwelling|temple|1Ki 6:1.2; Jhn 2:19.1|1-kings/5
Built on the rock of Moriah|2Ch 3:1|"Upon this rock"|Mat 16:18
Filled with glory|1Ki 8:10-11|All the fullness dwells in Him|Col 2:9
Destroyed, and raised again|2Ki 25:9; Ezr 6:15|"In three days I will raise it up"|Jhn 2:19-21
`)) {
  if (r[0][0] === '#') TGROUPS.push({ id: r[0].slice(2), name: r[1], hue: +r[2] });
  else if (r[0][0] === '=') TYPES.push({ i: TYPES.length, g: TGROUPS[TGROUPS.length - 1], t: r[0].slice(2), christ: r[1], ic: r[2], notes: r[3].split(';').map((x) => x.trim()).filter(Boolean), ls: r[4], pairs: [] });
  else TYPES[TYPES.length - 1].pairs.push({ a: r[0], ar: parseRefs(r[1]), b: r[2], br: parseRefs(r[3]) });
}
export const typeHue = (x) => (x.g.id === 'people' ? 350 + x.i * 11 : 30 + (x.i - 11) * 24) % 360;

export function typesView(host, ctx) {
  host.innerHTML = '<div class="ty panel-body"></div>'; const box = $('.ty', host); let key = '';
  function build() {
    key = P.bg + P.ink; box.replaceChildren(h('p', 'fe-lead', 'Christ, painted ahead of time. Tap one to see it beside Him.'));
    for (const g of TGROUPS) { const w = h('div', 'ty-g'); TYPES.filter((x) => x.g === g).forEach((x, k) => { const b = h('button', 'ty-c', `<i>${glyph(x.ic)}</i><b>${esc(x.t)}</b><small>${esc(x.christ)}</small>`); const c = typeHue(x); b.style.cssText = `--c:${hue(c)};--t:${hue(c, 1, P.dark ? 8 : -9)};--s:${hue(c, P.dark ? 0.2 : 0.13)};--i:${k}`; b.onclick = () => ctx.sheets.type(x); w.append(b); }); box.append(h('h3', '', esc(g.name)), w); }
  }
  return { show() { if (!key) build(); }, hide() {}, theme() { if (key) { const s = box.scrollTop; build(); box.scrollTop = s; } }, destroy() {} };
}
