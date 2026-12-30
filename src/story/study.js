// Data for the study tabs: prophecies and their fulfilment, the seven churches, the order of events in Revelation,
// and a line about each king. Written in our own words; the reading of Revelation follows the Life-study of Revelation
// and the footnotes, which every card links to (they are opened on the phone, not copied here).
import { parseRefs } from './data.js';
const curl = (s) => s.replace(/(\w)'/g, '$1’').replace(/"([^"]*)"/g, '“$1”');
const lines = (s) => curl(s).trim().split('\n').map((x) => x.split('|').map((y) => y.trim()));

// ---------- Prophecies ----------
// "# id|name|hue"  or  title | promised in | fulfilled in | year on the line (empty: not datable)
export const PGROUPS = [], PROPHECIES = [];
for (const r of lines(`
# come|He comes|340
The seed of the woman|Gen 3:15|Gal 4:4; Heb 2:14|-2768
Abraham's seed, a blessing to all nations|Gen 12:3; Gen 22:18|Gal 3:8; Gal 3:16|-1921
Through Isaac, the promised son|Gen 17:19; Gen 21:12|Rom 9:7-9; Heb 11:17-18|-1897
From the tribe of Judah|Gen 49:10|Heb 7:14; Rev 5:5|-1689
A star out of Jacob|Num 24:17|Mat 2:2; Rev 22:16|-1452
A Son for David's throne|2Sa 7:12-13; Isa 9:6-7|Luk 1:32-33; Act 13:22-23|-1045
A shoot from the stump of Jesse|Isa 11:1|Mat 2:23; Rev 22:16|-700
A righteous Branch for David|Jer 23:5-6|Luk 1:32; 1Co 1:30|-590
A body prepared for Him|Psa 40:6-8|Heb 10:5-7|-1040
Elijah comes first|Mal 4:5-6|Luk 1:17; Mat 17:10-13|-430
The Sun of righteousness|Mal 4:2|Luk 1:78-79|-430
Born of a virgin|Isa 7:14|Mat 1:22-23|-742
Born in Bethlehem|Mic 5:2|Mat 2:4-6; Luk 2:4-7|-710
Gold and frankincense brought to Him|Isa 60:6|Mat 2:11|-700
Called out of Egypt|Hos 11:1|Mat 2:14-15|-730
Rachel weeping for her children|Jer 31:15|Mat 2:16-18|-590
A voice in the wilderness|Isa 40:3|Mat 3:1-3; Jhn 1:23|-700
A messenger goes before Him|Mal 3:1|Mat 11:10; Mrk 1:2-4|-430
# life|His life|28
The Spirit rests on Him|Isa 11:2|Luk 3:22; Jhn 1:32-33|-700
A great light in Galilee|Isa 9:1-2|Mat 4:13-16|-730
Good news to the poor|Isa 61:1-2|Luk 4:17-21|-700
The blind see and the lame walk|Isa 35:5-6|Mat 11:4-5|-700
He carries our sicknesses|Isa 53:4|Mat 8:16-17|-700
The gentle Servant|Isa 42:1-4|Mat 12:17-21|-700
The Prophet like Moses|Deu 18:15-18|Jhn 6:14; Act 3:20-22|-1452
All taught by God|Isa 54:13|Jhn 6:45|-700
He speaks in parables|Psa 78:2|Mat 13:34-35|-1040
They hear but do not understand|Isa 6:9-10|Mat 13:13-15|-758
One Shepherd for the flock|Ezk 34:23|Jhn 10:11; Jhn 10:16|-586
Come to the waters, you who thirst|Isa 55:1|Jhn 7:37; Rev 22:17|-700
Zeal for God's house|Psa 69:9|Jhn 2:16-17|-1040
The King on a donkey|Zec 9:9|Mat 21:4-7; Jhn 12:14-15|-518
"Blessed is He who comes"|Psa 118:25-26|Mat 21:9; Jhn 12:13|
Praise from the mouths of children|Psa 8:2|Mat 21:15-16|-1040
A house of prayer|Isa 56:7|Mat 21:12-13|-700
The stone the builders rejected|Psa 118:22-23|Mat 21:42; Act 4:11|
A stone of stumbling|Isa 8:14|Rom 9:32-33; 1Pe 2:8|-742
Who has believed our report?|Isa 53:1|Jhn 12:37-38|-700
# death|His death|0
The rulers gather against Him|Psa 2:1-2|Act 4:25-28|-1040
Betrayed by a friend|Psa 41:9|Jhn 13:18|-1040
Thirty pieces of silver|Zec 11:12-13|Mat 26:14-16; Mat 27:9-10|-518
The Shepherd is struck|Zec 13:7|Mat 26:31|-518
Hated without a cause|Psa 69:4|Jhn 15:25|-1040
Struck and spat upon|Isa 50:6|Mat 26:67; Mat 27:30|-700
Silent, like a lamb|Isa 53:7|Mat 27:12-14; Act 8:32-35|-700
His face marred|Isa 52:14|Mat 27:29-30; Jhn 19:1-3|-700
Hands and feet pierced|Psa 22:16|Jhn 20:25-27|-1040
Counted among the lawless|Isa 53:12|Luk 22:37; Luk 23:32-33|-700
Praying for those who sinned|Isa 53:12|Luk 23:34|-700
Lots cast for His clothes|Psa 22:18|Jhn 19:23-24|-1040
Mocked by those passing by|Psa 22:7-8|Mat 27:39-43|-1040
His friends stand far away|Psa 38:11|Luk 23:49|-1040
Forsaken by God|Psa 22:1|Mat 27:46|-1040
Vinegar for His thirst|Psa 69:21|Jhn 19:28-30|-1040
"Into Your hands"|Psa 31:5|Luk 23:46|-1040
Messiah is cut off|Dan 9:26|Luk 24:26; 1Pe 3:18|-538
Not one bone broken|Exo 12:46; Psa 34:20|Jhn 19:33-36|-1491
They look on Him they pierced|Zec 12:10|Jhn 19:34-37|-518
A fountain opened for sin|Zec 13:1|Jhn 19:34; 1Jn 1:7|-518
He bears our sins|Isa 53:5-6|1Pe 2:24-25|-700
Cursed, hanging on a tree|Deu 21:22-23|Gal 3:13|-1452
A rich man's tomb|Isa 53:9|Mat 27:57-60|-700
# rises|He lives|150
Not left among the dead|Psa 16:8-11|Act 2:25-32|-1040
Raised up on the third day|Hos 6:2|Luk 24:46; 1Co 15:4|-730
"You are My Son"|Psa 2:7|Act 13:32-33; Heb 1:5|-1040
Declaring God's name to His brothers|Psa 22:22|Heb 2:11-12; Jhn 20:17|-1040
He sees a seed|Isa 53:10-11|Jhn 12:24; Heb 2:10|-700
At God's right hand|Psa 110:1|Act 2:33-36; Heb 1:13|-1040
Everything under His feet|Psa 8:4-6|Heb 2:6-9; Eph 1:22|-1040
A throne forever and ever|Psa 45:6-7|Heb 1:8-9|
A Priest forever|Psa 110:4|Heb 5:5-6; Heb 7:17|-1040
Gifts from on high|Psa 68:18|Eph 4:7-8|-1040
The Spirit poured out|Jol 2:28-32|Act 2:16-21|
A new covenant|Jer 31:31-34|Luk 22:20; Heb 8:8-13|-590
A new heart and His Spirit within|Ezk 36:26-27|Jhn 3:5-6; 2Co 3:3|-586
The precious cornerstone|Isa 28:16|1Pe 2:6; Eph 2:20|-700
He builds the temple of God|Zec 6:12-13|Mat 16:18; Heb 8:1|-518
Good news on the mountains|Isa 52:7|Rom 10:15|-700
A light to the nations|Isa 49:6|Act 13:46-48|-700
David's fallen house raised up|Amo 9:11-12|Act 15:15-18|-787
The nations hope in Jesse's root|Isa 11:10|Rom 15:12|-700
"Not My people" become His people|Hos 1:10; Hos 2:23|Rom 9:24-26; 1Pe 2:10|-730
Found by those who did not seek|Isa 65:1|Rom 10:20|-700
# types|Pictures of Him|262
Adam and the last Adam|Gen 2:7|1Co 15:45-47|-2860
Eve, taken out of Adam|Gen 2:21-23|Eph 5:30-32; Jhn 19:34|-2860
Clothed with skins|Gen 3:21|Gal 3:27; Luk 15:22|-2860
Abel's accepted offering|Gen 4:4|Heb 11:4; Heb 12:24|-2677
Saved through water in the ark|Gen 7:17-18|1Pe 3:20-21|-2390
Melchizedek, king and priest|Gen 14:18-20|Heb 7:1-3|-1914
The only son offered|Gen 22:1-14|Heb 11:17-19; Rom 8:32|-1880
The ladder to heaven|Gen 28:12-13|Jhn 1:51|-1760
Joseph, sold and then exalted|Gen 37:28; Gen 41:41-43|Act 7:9-13; Act 5:31|-1728
The Passover lamb|Exo 12:3-7|1Co 5:7; Jhn 1:29|-1491
Through the Red Sea|Exo 14:21-22|1Co 10:1-2|-1491
Manna, bread from heaven|Exo 16:14-15|Jhn 6:48-51|-1491
Water from the struck rock|Exo 17:6|1Co 10:4; Jhn 7:37-39|-1491
The lampstand|Exo 25:31|Jhn 8:12; Rev 1:12-13|-1490
The veil, torn open|Exo 26:31-33|Mat 27:51; Heb 10:19-20|-1490
The tabernacle filled with glory|Exo 40:34-35|Jhn 1:14|-1490
Blood on the day of Atonement|Lev 16:15-17|Heb 9:11-12|-1490
The sheaf of the firstfruits|Lev 23:10-11|1Co 15:20-23|-1490
Aaron's rod that budded|Num 17:8|Heb 9:4; Jhn 11:25|-1470
The red heifer|Num 19:2-9|Heb 9:13-14|-1452
The bronze serpent lifted up|Num 21:8-9|Jhn 3:14-15|-1452
The cities of refuge|Num 35:11|Heb 6:18|-1452
Joshua and the promised rest|Jos 1:2-3|Heb 4:8-10|-1452
Boaz, the redeeming kinsman|Rut 4:9-10|Eph 1:7; Eph 5:25|-1312
The temple|1Ki 8:10-11|Jhn 2:19-21|-1005
Solomon, the wise king|1Ki 10:1-3|Mat 12:42|-992
Jonah's three days|Jon 1:17|Mat 12:39-40|-862
# ahead|Still ahead|46
The last seven years|Dan 9:27|Mat 24:15; 2Th 2:3-4|-538
The sun turned to darkness|Jol 2:31|Mat 24:29; Rev 6:12|
They look on Him and mourn|Zec 12:10-12|Mat 24:30; Rev 1:7|-518
Coming with the clouds|Dan 7:13-14|Mat 24:30; Rev 1:7|-556
His feet on the Mount of Olives|Zec 14:4|Act 1:11-12|-518
The harvest and the winepress|Jol 3:13|Rev 14:15-19|
Treading the winepress|Isa 63:1-3|Rev 19:13-15|-700
All Israel saved|Isa 59:20-21|Rom 11:25-27|-700
Many who sleep awake|Dan 12:2|Jhn 5:28-29|-534
Ruling with an iron rod|Psa 2:8-9|Rev 2:26-27; Rev 19:15|-1040
A kingdom never destroyed|Dan 2:44|Rev 11:15|-603
The saints receive the kingdom|Dan 7:18; Dan 7:27|Rev 5:10; Rev 20:4|-556
King over all the earth|Zec 14:9|Rev 11:15|-518
Creation at peace|Isa 11:6-9|Rom 8:19-21|-700
Every knee will bow|Isa 45:23|Rom 14:11; Php 2:10-11|-700
Gog and Magog|Ezk 38:2|Rev 20:7-9|-586
Death swallowed up|Isa 25:8|1Co 15:54; Rev 21:4|-700
A new heaven and a new earth|Isa 65:17|2Pe 3:13; Rev 21:1|-700
The gates never shut|Isa 60:11|Rev 21:24-26|-700
God Himself is the light|Isa 60:19-20|Rev 21:23; Rev 22:5|-700
The river of life|Ezk 47:1-12|Rev 22:1-2|-574
`)) {
  if (r[0][0] === '#') PGROUPS.push({ id: r[0].slice(2), name: r[1], hue: +r[2] });
  else PROPHECIES.push({ i: PROPHECIES.length, g: PGROUPS[PGROUPS.length - 1], t: r[0], ot: parseRefs(r[1]), nt: parseRefs(r[2]), y: r[3] ? +r[3] : null });
}

// ---------- The seven churches (Revelation 2–3) ----------
// from/to: centuries on the ribbon (null = until the Lord comes). notes: footnotes to open, "2:1.1" = Rev. 2:1 note 1.
const church = (o) => ({ ...o, refs: parseRefs(o.refs), him: { ...o.him, r: parseRefs(o.him.r) }, good: o.good && { ...o.good, r: parseRefs(o.good.r) }, bad: o.bad && { ...o.bad, r: parseRefs(o.bad.r) }, call: { ...o.call, r: parseRefs(o.call.r) }, win: { ...o.win, r: parseRefs(o.win.r) } });
export const CHURCHES = [
  { n: 'Ephesus', hue: 200, means: 'Desirable', kind: 'The initial church', from: 1, to: 1.95, when: 'End of the first century', refs: 'Rev 2:1-7', ls: 10, notes: ['2:1.1', '2:4.1', '2:7.4'],
    about: 'The church as the apostles left it: hardworking and sound, and still dear to the Lord, but its first love was slipping.',
    him: { t: 'He holds the seven stars and walks among the lampstands', r: 'Rev 2:1' }, good: { t: 'Labor, endurance, testing false apostles, hating the works of the Nicolaitans', r: 'Rev 2:2-3; Rev 2:6' }, bad: { t: 'You have left your first love', r: 'Rev 2:4' }, call: { t: 'Remember, repent, do the first works', r: 'Rev 2:5' }, win: { t: 'To eat of the tree of life', r: 'Rev 2:7' } },
  { n: 'Smyrna', hue: 268, means: 'Myrrh, a figure of suffering', kind: 'The suffering church', from: 1.95, to: 4.1, when: 'Late first to early fourth century', refs: 'Rev 2:8-11', ls: 11, notes: ['2:8.1', '2:10.2', '2:10.3'],
    about: 'The church persecuted by the Roman Empire, poor in things but rich in Christ. The ten days point to ten periods of persecution.',
    him: { t: 'The First and the Last, who died and lived again', r: 'Rev 2:8' }, good: { t: 'Poor, yet rich, through tribulation', r: 'Rev 2:9' }, bad: null, call: { t: 'Do not fear; be faithful unto death', r: 'Rev 2:10' }, win: { t: 'The crown of life; not hurt by the second death', r: 'Rev 2:10-11' } },
  { n: 'Pergamos', hue: 32, means: 'Marriage, and a fortified tower', kind: 'The worldly church', from: 4.1, to: 6.8, when: 'Early fourth to late sixth century', refs: 'Rev 2:12-17', ls: 12, notes: ['2:12.1', '2:14.2', '2:17.2'],
    about: 'Constantine welcomed Christianity as the state religion, and the church became joined to the world.',
    him: { t: 'He has the sharp two-edged sword', r: 'Rev 2:12' }, good: { t: 'Holding fast His name; Antipas, the faithful witness', r: 'Rev 2:13' }, bad: { t: 'The teaching of Balaam and of the Nicolaitans', r: 'Rev 2:14-15' }, call: { t: 'Repent', r: 'Rev 2:16' }, win: { t: 'The hidden manna, a white stone and a new name', r: 'Rev 2:17' } },
  { n: 'Thyatira', hue: 350, means: 'Unceasing sacrifice', kind: 'The apostate church', from: 6.8, to: null, when: 'Late sixth century until He comes', refs: 'Rev 2:18-29', ls: 13, notes: ['2:18.1', '2:20.1', '2:28.1'],
    about: 'The Life-study sees here the Roman Catholic Church, fully formed with the papal system, and remaining until the Lord comes back.',
    him: { t: 'The Son of God, with eyes like fire and feet like bronze', r: 'Rev 2:18' }, good: { t: 'Love, faith, service, endurance, and more works than at first', r: 'Rev 2:19' }, bad: { t: 'Tolerating the woman Jezebel and her teaching', r: 'Rev 2:20-23' }, call: { t: 'Hold fast what you have until I come', r: 'Rev 2:24-25' }, win: { t: 'Authority over the nations, and the morning star', r: 'Rev 2:26-28' } },
  { n: 'Sardis', hue: 236, means: 'The remains, or restoration', kind: 'The reformed church', from: 16.1, to: null, when: 'Early sixteenth century until He comes', refs: 'Rev 3:1-6', ls: 14, notes: ['3:1.1', '3:2.1', '3:5.2'],
    about: 'The Protestant church from the Reformation on. Lost things were restored, but what was begun was not completed.',
    him: { t: 'He has the seven Spirits of God and the seven stars', r: 'Rev 3:1' }, good: { t: 'A few who have not defiled their garments', r: 'Rev 3:4' }, bad: { t: 'A name of being living, and yet dead', r: 'Rev 3:1-2' }, call: { t: 'Be watchful; establish what remains', r: 'Rev 3:2-3' }, win: { t: 'White garments; a name confessed before the Father', r: 'Rev 3:5' } },
  { n: 'Philadelphia', hue: 150, means: 'Brotherly love', kind: 'The recovered church', from: 19.1, to: null, when: 'Early nineteenth century until He comes', refs: 'Rev 3:7-13', ls: 15, notes: ['3:7.1', '3:8.3', '3:10.2'],
    about: 'The proper church life recovered through the brothers raised up in England, returning to His word and His name alone.',
    him: { t: 'The Holy One, the true One, who has the key of David', r: 'Rev 3:7' }, good: { t: 'A little power, yet keeping His word and not denying His name', r: 'Rev 3:8; Rev 3:10' }, bad: null, call: { t: 'Hold fast, that no one take your crown', r: 'Rev 3:11' }, win: { t: 'Kept from the hour of trial; a pillar in the temple of God', r: 'Rev 3:10; Rev 3:12' } },
  { n: 'Laodicea', hue: 18, means: 'Opinion of the people', kind: 'The degraded recovered church', from: 19.48, to: null, when: 'Less than a century after the recovery, until He comes', refs: 'Rev 3:14-22', ls: 16, notes: ['3:14.1', '3:17.1', '3:20.1'],
    about: 'The recovered church gone lukewarm: proud of its knowledge, with the Lord knocking outside its door.',
    him: { t: 'The Amen, the faithful and true Witness', r: 'Rev 3:14' }, good: null, bad: { t: 'Neither cold nor hot; proud, yet poor, blind and naked', r: 'Rev 3:15-17' }, call: { t: 'Buy gold, white garments and eyesalve; open the door', r: 'Rev 3:18-20' }, win: { t: 'To dine with Him and sit with Him on His throne', r: 'Rev 3:20-21' } },
].map(church);
export const CHURCH_ROWS = [['him', 'How He comes'], ['good', 'He praises'], ['bad', 'He corrects'], ['call', 'He calls'], ['win', 'To the overcomer']];

// ---------- Revelation: the order of events ----------
export const PHASES = [
  { id: 'now', name: 'The church age', sub: 'From His ascension until now', short: 'Now', hue: 205 },
  { id: 'before', name: 'Before the trial', sub: 'The first half of the last seven years', short: 'First 3½ years', hue: 150 },
  { id: 'trib', name: 'The great tribulation', sub: '3½ years, 42 months, 1,260 days', short: 'Last 3½ years', hue: 12 },
  { id: 'day', name: 'The seventh trumpet', sub: 'The last day of this age', short: 'He comes', hue: 335 },
  { id: 'king', name: 'The kingdom', sub: 'A thousand years', short: '1,000 years', hue: 42 },
  { id: 'judge', name: 'The last judgment', sub: 'After the thousand years', short: 'Last judgment', hue: 268 },
  { id: 'new', name: 'New heaven and new earth', sub: 'For eternity', short: 'Eternity', hue: 172 },
];
// id | phase | size | title | one line | verses | footnotes (Rev.) | Life-study message | icon
export const END = lines(`
throne|now|1|The Lamb on the throne|He ascends and is found worthy to open the scroll.|Rev 4:1-11; Rev 5:1-10|5:1.1; 5:6.1|18|throne
s14|now|1|Seals 1 to 4: four horses run|The gospel, war, famine and death, side by side since His ascension.|Rev 6:1-8|6:2.2|19|horse
s5|now|2|Seal 5: the martyrs cry out|"How long?" This cry rises near the end of the age.|Rev 6:9-11|6:9.1; 6:10.1|20|cry
covenant|before|2|A covenant for seven years|Antichrist makes a firm covenant with Israel.|Dan 9:27|11:2.4|27|scroll
manchild|before|1|The overcomers are caught up|The man-child, those who overcame and died, is taken to the throne of God.|Rev 12:5; Rev 12:10-11|12:5.2; 12:5.3|36|up
firstfruit|before|1|The firstfruits on Mount Zion|Living overcomers, ripe early, are taken before the great tribulation.|Rev 14:1-5; Rev 3:10|14:1.2; 14:4.2|46|wheat
s6|trib|1|Seal 6: earth and sky are shaken|The first great calamity: a warning, and the start of the trial.|Rev 6:12-17|6:12.1; 6:12.2|20|quake
sealed|trib|2|Israelites sealed|144,000 from the tribes are marked and kept.|Rev 7:1-8|7:1.3; 7:4.1|21|seal
t14|trib|1|Trumpets 1 to 4|Judgment on the land, the sea, the rivers and the lights of heaven.|Rev 8:1-12|8:2.1; 8:12.1|23|horn
war|trib|1|War in heaven; Satan is cast down|Michael fights. The accuser loses his place and has a short time.|Rev 12:7-12|12:7.1; 12:12.3|38|fall
t5|trib|2|Trumpet 5: the first woe|The abyss is opened, and the beast comes up.|Rev 9:1-12|9:11.1; 9:12.1|24|abyss
beast|trib|1|Antichrist rules|He breaks the covenant, stops the worship and demands his own.|Rev 13:1-10; 2Th 2:3-4|13:1.1; 13:5.1|40|crown
prophet|trib|3|The false prophet|Signs, a speaking image, and the mark 666.|Rev 13:11-18|13:11.1; 13:18.2|44|mark
harlot|trib|2|Religious Babylon falls|Antichrist and the ten kings turn on her.|Rev 17:1-6; Rev 17:16-17|14:8.1; 17:16.1|51|ruin
witness|trib|2|The two witnesses|Moses and Elijah prophesy for 1,260 days.|Rev 11:3-12|11:3.2; 11:11.3|27|two
woman|trib|3|The woman kept in the wilderness|God feeds the rest of His people through the 3½ years.|Rev 12:6; Rev 12:13-17|12:6.1; 12:17.1|37|wing
gospel|trib|3|The eternal gospel|An angel calls all nations to fear God and worship Him.|Rev 14:6-7|14:6.1|47|angel
t6|trib|2|Trumpet 6: the second woe|Two hundred million horsemen from the east.|Rev 9:13-21|9:15.1; 9:16.1|25|horse
late|trib|2|The late overcomers|Those who refuse the beast, even unto death, sing on the glassy sea.|Rev 15:2-4; Rev 14:12-13|15:2.2; 15:2.3|49|harp
harvest|day|1|The dead rise; the harvest is reaped|At the last trumpet most of the believers are resurrected or changed, and caught up.|Rev 11:15; Rev 14:14-16; 1Th 4:15-17; 1Co 15:52|14:15.1; 14:16.2|48|wheat
bema|day|2|The judgment seat of Christ|Believers receive their reward or their loss.|Rev 11:18; 2Co 5:10|11:18.3; 22:12.2|28|scale
bowls|day|1|The seven bowls|The last plagues finish the wrath of God.|Rev 15:1; Rev 16:1-21|15:1.1; 16:1.1|50|bowl
marriage|day|1|The marriage of the Lamb|The overcomers are His bride and share the wedding dinner.|Rev 19:6-9|19:7.1; 19:7.2; 19:9.1|54|rings
armageddon|day|1|Armageddon|He comes with His army, and the beast is thrown into the lake of fire.|Rev 19:11-21; Rev 16:13-16|16:16.1; 19:11.1; 19:20.1|55|sword
israel|day|2|Israel is rescued and saved|They look on the One whom they pierced.|Zec 12:10; Zec 14:3-4; Rom 11:26|19:20.1|55|star
babylon|day|3|Babylon the city falls|Rome, the material Babylon, is gone in one hour.|Rev 18:1-10|18:2.1; 18:19.2|53|ruin
nations|day|2|The nations before Him|He separates the sheep from the goats.|Mat 25:31-46|14:7.2; 11:18.4|56|scale
bound|king|2|Satan is bound|Shut in the abyss for a thousand years.|Rev 20:1-3|20:2.1|56|chain
reign|king|1|The overcomers reign with Him|Kings and priests with Christ over the earth.|Rev 20:4-6; Rev 2:26-27|20:4.1; 20:5.2; 20:6.4|56|crown
restored|king|2|The earth is at peace|Israel teaches the nations, and creation rests.|Isa 11:1-10; Isa 2:2-4; Zec 8:20-23|7:6.1|56|wheat
gog|judge|2|The last rebellion|Satan is loosed, gathers the nations and is thrown into the lake of fire.|Rev 20:7-10|20:7.1; 20:8.2|57|fire
white|judge|1|The great white throne|The rest of the dead are raised and judged.|Rev 20:11-15|20:11.1; 20:12.1|57|throne
heaven|new|1|All things new|No more death, sorrow, crying or pain.|Rev 21:1-7|21:1.1; 21:4.2|58|sun
city|new|1|The New Jerusalem|The bride, the wife of the Lamb: God and man dwelling in each other.|Rev 21:2-3; Rev 21:9-27|21:2.3; 21:3.1|59|city
river|new|1|The river and the tree of life|God's servants see His face and reign forever.|Rev 22:1-5|22:1.2; 22:2.1|66|river
`).map(([id, ph, s, t, line, refs, notes, ls, ic]) => ({ id, ph: PHASES.find((p) => p.id === ph), s: +s, t, line, refs: parseRefs(refs), notes: notes.split(';').map((x) => x.trim()), ls: +ls, ic }));

// Seven seals, seven trumpets, seven bowls: each seventh opens the next seven
const seven = (name, one, when, hue, src) => ({ name, one, when, hue, list: lines(src).map(([t, line, r, n, ls, col]) => ({ t, line, refs: parseRefs(r), notes: n.split(';').map((x) => x.trim()), ls: +ls, col })) });
export const SEVENS = [
  seven('Seals', 'Seal', 'opened secretly, from His ascension on', 205, `
A white horse: the gospel|It has been running since Christ ascended.|Rev 6:1-2|6:2.1; 6:2.2|19|#f2efe6
A red horse: war|Peace is taken from the earth.|Rev 6:3-4|6:4.2|19|#d2453b
A black horse: famine|Food is weighed out and costly.|Rev 6:5-6|6:5.1|19|#3a3a3e
A pale horse: death|Hades follows close behind.|Rev 6:7-8|6:8.1|19|#a9bf9a
The martyrs cry out|They are told to rest a little while.|Rev 6:9-11|6:9.1; 6:10.1|20
Earth and sky are shaken|The answer to the martyrs begins.|Rev 6:12-17|6:12.1|20
Silence in heaven|This seal holds the seven trumpets.|Rev 8:1-6|8:1.1; 8:2.1|23`),
  seven('Trumpets', 'Trumpet', 'sounded openly, as the great tribulation comes in', 28, `
A third of the land burned|Hail and fire, as once in Egypt.|Rev 8:7; Exo 9:23-25|8:7.1; 8:12.1|23
A third of the sea turned to blood|Sea creatures and ships are lost.|Rev 8:8-9|8:8.1|23
A third of the rivers made bitter|A star called Wormwood falls.|Rev 8:10-11|8:11.2|23
A third of the lights darkened|Sun, moon and stars, as once in Egypt.|Rev 8:12-13; Exo 10:21-23|8:12.1; 8:12.2|23
Locusts from the abyss|The first woe: five months of torment.|Rev 9:1-12|9:3.1; 9:12.1|24
Two hundred million horsemen|The second woe: a third of men die.|Rev 9:13-21|9:15.1; 9:16.1|25
The kingdom of Christ comes|The third woe: this trumpet holds the seven bowls, and also resurrection, reward and the kingdom.|Rev 11:15-19|11:14.1; 11:15.1|28`),
  seven('Bowls', 'Bowl', 'poured out at the very end', 350, `
Sores on those with the mark|A mark from God for the mark of the beast.|Rev 16:2|16:2.1|50
The sea turns to blood|Every living thing in it dies.|Rev 16:3|16:3.1|50
The rivers turn to blood|"True and righteous are Your judgments."|Rev 16:4-7|16:7.1|50
The sun scorches men|They still do not repent.|Rev 16:8-9|16:12.1|50
The kingdom of the beast goes dark|Judgment falls on his throne.|Rev 16:10-11|16:10.1|50
The Euphrates dries up|The kings are gathered to Armageddon.|Rev 16:12-16|16:12.1; 16:16.1|50
"It is done"|The greatest earthquake there has ever been.|Rev 16:17-21|16:17.2; 16:18.1|50`),
];

// ---------- Kings: how long each reigned (as the text gives it) and one line about him ----------
export const KINGINFO = Object.fromEntries(lines(`
U Saul|40 years|Israel's first king; he did not obey, and lost the kingdom.|Act 13:21
U David|40 years|A man after God's heart; he took Jerusalem and brought the ark home.|1Ki 2:11
U Solomon|40 years|He loved Jehovah and built the temple; in his old age his wives turned his heart.|1Ki 11:42
I Jeroboam I|22 years|Set up golden calves at Bethel and Dan.|1Ki 14:20
I Nadab|2 years|Killed by Baasha during a siege.|1Ki 15:25
I Baasha|24 years|Wiped out the house of Jeroboam.|1Ki 15:33
I Elah|2 years|Struck down while drinking.|1Ki 16:8
I Zimri|7 days|Burned the king's house down on himself.|1Ki 16:15
I Omri|12 years|Built the city of Samaria.|1Ki 16:23
I Ahab|22 years|Married Jezebel, served Baal and faced Elijah.|1Ki 16:29
I Ahaziah|2 years|Fell through a lattice and asked a false god for help.|1Ki 22:51
I Jehoram|12 years|Put away the pillar of Baal but kept the golden calves.|2Ki 3:1
I Jehu|28 years|Drove hard, ended Ahab's house and Baal worship.|2Ki 10:36
I Jehoahaz|17 years|Pressed by Syria, he entreated Jehovah.|2Ki 13:1
I Jehoash|16 years|Wept over Elisha and struck the arrows only three times.|2Ki 13:10
I Jeroboam II|41 years|Israel grew wide and rich while Amos warned.|2Ki 14:23
I Zechariah|6 months|The last of Jehu's line.|2Ki 15:8
I Shallum|1 month|Took the throne by murder and lost it the same way.|2Ki 15:13
I Menahem|10 years|Paid Assyria to leave him in place.|2Ki 15:17
I Pekahiah|2 years|Killed by his own officer, Pekah.|2Ki 15:23
I Pekah|20 years|Lost Galilee and Gilead to Assyria.|2Ki 15:27
I Hoshea|9 years|The last king; Israel is carried away to Assyria.|2Ki 17:1
J Rehoboam|17 years|His harsh answer split the kingdom.|1Ki 14:21
J Abijah|3 years|Won against Jeroboam by relying on Jehovah.|1Ki 15:2
J Asa|41 years|Removed the idols; at the end he relied on Syria.|1Ki 15:10
J Jehoshaphat|25 years|Sent singers ahead of the army, and God won the battle.|1Ki 22:42
J Jehoram|8 years|Killed his brothers and married Ahab's daughter.|2Ki 8:17
J Ahaziah|1 year|Killed along with the house of Ahab.|2Ki 8:26
J Athaliah|6 years|Seized the throne; one baby boy was hidden from her.|2Ki 11:3
J Joash|40 years|King at seven; he repaired the temple, then turned away.|2Ch 24:1
J Amaziah|29 years|Did right, but not with a perfect heart.|2Ki 14:2
J Uzziah|52 years|Strong until he grew proud; he died a leper.|2Ch 26:3
J Jotham|16 years|Ordered his ways before Jehovah.|2Ch 27:1
J Ahaz|16 years|Refused a sign and shut the temple doors.|2Ki 16:2
J Hezekiah|29 years|Trusted God against Assyria; given fifteen more years.|2Ki 18:2
J Manasseh|55 years|The longest reign, and full of evil; humbled at last.|2Ki 21:1
J Amon|2 years|Did as his father had done, and did not humble himself.|2Ki 21:19
J Josiah|31 years|King at eight; he found the book and kept the Passover.|2Ki 22:1
J Jehoahaz|3 months|Taken in chains to Egypt.|2Ki 23:31
J Jehoiakim|11 years|Cut up Jeremiah's scroll and burned it.|2Ki 23:36
J Jehoiachin|3 months|Taken to Babylon, and years later lifted up.|2Ki 24:8
J Zedekiah|11 years|The last king; Jerusalem and the temple burn.|2Ki 24:18
`).map(([k, len, line, r]) => [k.replace(/^(\w) /, '$1|'), { len, line, r: parseRefs(r)[0] }]));
