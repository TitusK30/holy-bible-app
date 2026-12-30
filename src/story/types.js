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
= Abel|The better sacrifice|lamb|Gen 4:4.1; Heb 11:4.1|genesis/23
Offered the firstling of his flock|Gen 4:4|The Lamb of God, who takes away the sin of the world|Jhn 1:29
His blood cried out from the ground|Gen 4:10|The blood that speaks better than Abel's|Heb 12:24
Killed by his own brother|Gen 4:8|His own people delivered Him up and killed Him|Act 3:13-15
= Melchizedek|King and High Priest|crown|Gen 14:18.1; Heb 7:3.1|genesis/43
King of righteousness and of peace|Gen 14:18; Heb 7:2|The King who is our peace|Eph 2:14
Brought bread and wine|Gen 14:18|Gave the bread and the cup|Mat 26:26-28
No beginning or end is written|Heb 7:3|A Priest forever|Psa 110:4; Heb 7:24
= Isaac|The Father's beloved Son|lamb|Mat 1:1.4; Gen 22:2.1|genesis/57
The only son, whom his father loved|Gen 22:2|The only begotten Son|Jhn 3:16
Carried the wood up the hill|Gen 22:6|Carried His own cross|Jhn 19:17
Given back as from the dead|Heb 11:19|Raised on the third day|1Co 15:4
A bride was brought to him from far away|Gen 24:64-67|The church, His bride|Eph 5:25-27
= Benjamin|Son of sorrow, son of the right hand|man|Gen 35:18.3; Psa 68:27.1|
Named Ben-oni, son of my sorrow, at his birth|Gen 35:18|A Man of sorrows|Isa 53:3
Renamed Benjamin, son of the right hand|Gen 35:18|Seated at the right hand of the Majesty|Heb 1:3
His mother died that he might be born|Gen 35:18-19|A grain of wheat that falls into the ground and dies|Jhn 12:24
= Joseph|Rejected, then exalted|coat|Gen 37:3.1|genesis/114
Hated by his own brothers|Gen 37:4|His own did not receive Him|Jhn 1:11
Sold for pieces of silver|Gen 37:28|Thirty pieces of silver|Mat 26:15
Lifted from prison to the throne|Gen 41:39-44|From death to God's right hand|Act 2:32-33
Gave bread to the whole world|Gen 41:55-57|The bread of life|Jhn 6:35
Forgave those who sold him|Gen 45:4-8|"Father, forgive them"|Luk 23:34
= Judah|The Lion of the tribe|crown|Num 2:9.1; Psa 68:27.2|
A lion's cub, who no one dares rouse|Gen 49:9|The Lion of the tribe of Judah has overcome|Rev 5:5
The scepter shall not depart from him|Gen 49:10|His throne, O God, is forever and ever|Heb 1:8
His brothers shall praise him|Gen 49:8|At the name of Jesus every knee will bow|Php 2:9-11
The peoples shall obey him|Gen 49:10|In Him the Gentiles will hope|Rom 15:12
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
= The Nazarite|Living wholly for God|man|Num 6:2.2; Num 6:14.1|
Separated wholly to the Lord|Num 6:2|"I always do the things that please Him"|Jhn 8:29
Kept away from everything unclean|Num 6:3-7|Holy, innocent, undefiled, separated from sinners|Heb 7:26
At the end he brought a burnt, a sin and a peace offering|Num 6:14|Christ our burnt, sin and peace offering|Eph 5:2; 2Co 5:21; Eph 2:14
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
= Elisha|Life out of the dead|staff|2Ki 13:21.1|
A dead man touched his bones and lived|2Ki 13:21|The dead will hear the voice of the Son of God and live|Jhn 5:25
Asked for a double portion of his master's spirit|2Ki 2:9|God gives the Spirit without measure|Jhn 3:34
Fed a hundred men with twenty barley loaves|2Ki 4:42-44|Fed five thousand with five barley loaves|Jhn 6:9-13
= Jonah|Three days and three nights|fish|Jon 1:17.1; Mat 12:40.1|jonah/1
Thrown into the sea, and it grew calm|Jon 1:15|Went into death, and made peace|Col 1:20
Three days inside the fish|Jon 1:17|Three days in the heart of the earth|Mat 12:40
Then preached to a Gentile city|Jon 3:1-5|Then the gospel went to all nations|Mat 28:19
= Eliakim|The Steward of God's house|key|Isa 22:20.1; Isa 22:22.1|isaiah/42
Called "my servant" by Jehovah|Isa 22:20|My Servant, whom I uphold|Mat 12:18
The key of the house of David on his shoulder|Isa 22:22|He who has the key of David|Rev 3:7
What he opens no one shuts, and what he shuts no one opens|Isa 22:22|He opens and no one will shut, and shuts and no one opens|Rev 3:7
A peg fastened in a sure place|Isa 22:23|Exalted to the right hand of God|Act 2:33
= Cyrus|God's shepherd and servant|crown|Isa 44:28.1; Isa 41:2.1|isaiah/23
Raised up by Jehovah|Isa 41:2; Isa 45:13|God raised up His Servant|Act 3:26
Overthrew Babylon, God's enemy|Isa 48:14|Brought the devil to nothing through death|Heb 2:14
Set the captives free|Isa 45:13|Proclaims release to the captives|Luk 4:18
Sent the exiles home to rebuild the house of God|Ezr 1:2-3|"I will build My church"|Mat 16:18
= Zerubbabel|God's signet ring|ring|Hag 2:21.1|haggai/1
Chosen by Jehovah as His servant|Hag 2:23|"This is My beloved Son"|Mat 17:5
Made like a signet ring, God's representative|Hag 2:23|All authority has been given to Him|Mat 28:18
His hands laid the foundation of the house|Zec 4:9|He is the foundation, and in Him the building grows|Eph 2:20-22
# things|Things|42
= The coats of skin|Our covering|coat|Gen 4:4.1|genesis/21
An animal died to cover them|Gen 3:21|His death covers us|Rom 3:25
God made them and put them on|Gen 3:21|Christ our righteousness|1Co 1:30
= Noah's ark|Saved through judgment|ark|Gen 6:14.1; Gen 6:14.3|genesis/31
One door|Gen 6:16|"I am the door"|Jhn 10:9
Covered inside and out with pitch|Gen 6:14|Covered by His blood|1Pe 1:19
Lifted up by the very water that judged|Gen 7:17|Saved through water, by His resurrection|1Pe 3:20-21
= The ram|A substitute God provided|lamb|Gen 22:13.1|genesis/57
Provided by God Himself|Gen 22:8; Gen 22:13|God did not spare His own Son|Rom 8:32
Died in the place of Abraham's son|Gen 22:13|The righteous for the unrighteous|1Pe 3:18
Offered as a burnt offering to God|Gen 22:13|Offered Himself as a fragrant offering|Eph 5:2
= Isaac's well|The source of living water|waves|Gen 21:25.1|
Wells in a dry land, dug again and again|Gen 26:18-19|Whoever drinks will never thirst|Jhn 4:14
Living water, flowing to the people|Gen 26:19|Rivers of living water flowing from within|Jhn 7:37-39
Its source led Isaac up to Moriah|Gen 22:2|The Spirit and the bride say, "Come"|Rev 22:17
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
= The willing slave|Christ, the Slave|man|Exo 21:2.1|exodus/68
Served six years, free in the seventh|Exo 21:2|Took the form of a slave|Php 2:7
"I love my master; I will not go out free"|Exo 21:5|"I love the Father"|Jhn 14:31
His ear pierced at the doorpost|Exo 21:6|"A body You have prepared for Me"|Heb 10:5-7
= The ark of the testimony|God in a box of wood and gold|ark|Exo 25:10.1; Exo 25:10.2|exodus/84
Acacia wood overlaid with gold|Exo 25:10-11|In Him all the fullness of the Godhead dwells bodily|Col 2:9
The testimony of God laid inside|Exo 25:16|The Word, who has made God known|Jhn 1:1; Jhn 1:18
The meeting place above the cover|Exo 25:22|God set forth as a propitiation|Rom 3:25
Went before the people|Num 10:33|He goes before His sheep|Jhn 10:4
= The bread of the Presence|Life from God's face|bread|Exo 25:30.1; Exo 25:30.2|exodus/90
Set before God always|Exo 25:30|The living bread that came down from heaven|Jhn 6:51
Twelve loaves, one for every tribe|Lev 24:5-6|One bread, one Body|1Co 10:17
Eaten by the priests in the holy place|Lev 24:9|Whoever eats Me will live because of Me|Jhn 6:57
= The golden lampstand|The light of life|lamp|Exo 25:31.2; Exo 25:31.4|exodus/92
Pure gold, beaten into shape|Exo 25:31|Made perfect through suffering|Heb 2:10
Its lamps burned continually before God|Exo 27:20-21|"I am the light of the world"|Jhn 8:12
Cups shaped like almond blossoms|Exo 25:33-34|"I am the resurrection and the life"|Jhn 11:25
= The veil|His flesh, torn open|door|Exo 26:31.1; Heb 10:20.2|exodus/99
It shut the way into the Holy of Holies|Exo 26:33|Torn in two from top to bottom|Mat 27:51
Only the high priest, once a year, went beyond it|Lev 16:2|A new and living way, open to us all|Heb 10:19-20
Blue, purple, scarlet and fine linen|Exo 26:31|The veil, that is, His flesh|Heb 10:20
= The altar of burnt offering|The cross|flame|Exo 27:1.1|exodus/104
Bronze, set at the entrance, the only way in|Exo 27:1-2|We have an altar|Heb 13:10
Everything offered to God was laid on it|Exo 29:38-42|Offered Himself without blemish to God|Heb 9:14
Whatever touched it became holy|Exo 29:37|He sanctified the people through His own blood|Heb 13:12
= The priestly garments|His glory and beauty|coat|Exo 28:2.1; Exo 28:2.2|exodus/116
Made for glory and for beauty|Exo 28:2|We beheld His glory, full of grace and truth|Jhn 1:14
Gold woven with blue, purple and scarlet|Exo 28:5-6|Divine and human, glorious and lowly|Php 2:6-7
The names of the tribes on his shoulders|Exo 28:12|The Shepherd who carries the sheep on His shoulders|Luk 15:5
Urim and Thummim in the breastplate|Exo 28:30|The light of the world, the perfecter of our faith|Jhn 8:12; Heb 12:2
= The tabernacle|God living with man|tent|Exo 26:1.1|exodus/184
God's glory filled a tent|Exo 40:34|The Word became flesh and tabernacled among us|Jhn 1:14
The only place to meet God|Exo 29:42-43|No one comes to the Father except through Him|Jhn 14:6
= The burnt offering|Living wholly for God|flame|Lev 1:3.1|leviticus/3
A male without blemish|Lev 1:3|A Lamb without blemish or spot|1Pe 1:19
All of it went up in fire to God|Lev 1:9|Obedient even to the point of death|Php 2:8
Offered morning and evening, every day|Exo 29:38-42|"I always do the things that please Him"|Jhn 8:29
Accepted for the one who brought it|Lev 1:4|Accepted in the Beloved|Eph 1:6
= The meal offering|His human living|wheat|Lev 2:1.1|leviticus/11
Fine flour, smooth and even|Lev 2:1|A flawless humanity, tempted yet without sin|Heb 4:15
Mixed and anointed with oil|Lev 2:4|Conceived of the Spirit and anointed with the Spirit|Mat 1:20; Luk 4:18
No leaven in it|Lev 2:11|He committed no sin|1Pe 2:22
Baked in the fire|Lev 2:4-7|Learned obedience by what He suffered|Heb 5:8
= The peace offering|Our peace and fellowship|bread|Lev 3:1.1|leviticus/17
Eaten together by God, the priest and the offerer|Lev 7:15; Lev 7:31-34|He Himself is our peace|Eph 2:14
Brought with thanksgiving|Lev 7:12|He took bread, gave thanks, and broke it|Mat 26:26-28
= The sin offering|Made sin for us|goat|Lev 4:3.4|leviticus/18
Blood on the horns of the altar, the rest poured at its base|Lev 4:7|Without the shedding of blood there is no forgiveness|Heb 9:22
Burned outside the camp|Lev 4:12|Suffered outside the gate|Heb 13:11-12
"Concerning sin"|Lev 4:3|He made Him who knew no sin to be sin for us|2Co 5:21
= The two birds|Death and resurrection|bird|Lev 14:4.1|leviticus/42
One was killed over running water|Lev 14:5|From His side came blood and water|Jhn 19:34
The living one, dipped in the blood, was let go|Lev 14:6-7|Raised, and taken up into heaven|Act 1:9
Tied to cedar, scarlet and hyssop|Lev 14:4|The lofty One who made Himself lowly|Php 2:6-8
The leper was pronounced clean|Lev 14:7|He touched the leper, and he was cleansed|Mrk 1:41-42
= The firstfruits|The first of the resurrection|rise|Lev 23:10.1; 1Co 15:20.2|leviticus/52
A sheaf of the first harvest|Lev 23:10|Christ the firstfruits of those who have fallen asleep|1Co 15:20
Waved the day after the Sabbath|Lev 23:11|Rose on the first day of the week|Mat 28:1
A whole sheaf, not one stalk|Lev 23:10|Many saints were raised with Him|Mat 27:52-53
Offered before any of the harvest was eaten|Lev 23:14|Christ the firstfruits, then those who are His|1Co 15:23
= The year of Jubilee|Release and return|free|Luk 4:19.1; Lev 25:10.1|leviticus/56
Liberty proclaimed throughout the land|Lev 25:10|To proclaim release to the captives|Luk 4:18
Everyone returned to his own possession|Lev 25:10|Qualified to share in the inheritance of the saints|Col 1:12
The trumpet, and a year of Jehovah's favor|Lev 25:9; Isa 61:2|Now is the day of salvation|2Co 6:2
= The red heifer|The cleansing ashes|goat|Num 19:2.1|
Red, and without blemish|Num 19:2|In the likeness of sinful flesh, yet without blemish|Rom 8:3; 1Pe 1:19
Never under a yoke|Num 19:2|Never used by Satan or by any master but God|Jhn 8:46
Its ashes kept to cleanse the unclean|Num 19:9|The blood of Christ cleanses our conscience|Heb 9:13-14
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
= The scarlet cord|A household saved|city|Jos 2:18.1|joshua/3
Scarlet, the color of blood|Jos 2:18|Redeemed with precious blood|1Pe 1:18-19
Hung in the window, in plain sight|Jos 2:18|Confessed with the mouth, believed in the heart|Rom 10:9-10
All who were in the house were spared|Jos 6:22-25|You and your household will be saved|Act 16:31
= The one hanged on a tree|Cursed in our place|seed|Deu 21:22.1|
"Cursed is everyone who is hanged on a tree"|Deu 21:23|He became a curse for us|Gal 3:13
Buried the same day|Deu 21:23|Taken down and buried before the Sabbath|Jhn 19:31; Jhn 19:38-42
Bore the curse so the land would not be defiled|Deu 21:23|Bore our sins in His body on the tree|1Pe 2:24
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
const NP = TYPES.filter((x) => x.g.id === 'people').length;
export const typeHue = (x) => (x.g.id === 'people' ? 350 + x.i * 11 : 30 + (x.i - NP + 1) * 24) % 360;

export function typesView(host, ctx) {
  host.innerHTML = '<div class="ty panel-body"></div>'; const box = $('.ty', host); let key = '';
  function build() {
    key = P.bg + P.ink; box.replaceChildren(h('p', 'fe-lead', 'Christ, painted ahead of time. Tap one to see it beside Him.'));
    for (const g of TGROUPS) { const w = h('div', 'ty-g'); TYPES.filter((x) => x.g === g).forEach((x, k) => { const b = h('button', 'ty-c', `<i>${glyph(x.ic)}</i><b>${esc(x.t)}</b><small>${esc(x.christ)}</small>`); const c = typeHue(x); b.style.cssText = `--c:${hue(c)};--t:${hue(c, 1, P.dark ? 8 : -9)};--s:${hue(c, P.dark ? 0.2 : 0.13)};--i:${k}`; b.onclick = () => ctx.sheets.type(x); w.append(b); }); box.append(h('h3', '', esc(g.name)), w); }
  }
  return { show() { if (!key) build(); }, hide() {}, theme() { if (key) { const s = box.scrollTop; build(); box.scrollTop = s; } }, destroy() {} };
}
