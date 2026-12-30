// The Animation tab on the Revelation page: what happens, in order, and who stands where. Own-words summaries only;
// the order follows the footnotes and the Life-studies of Revelation, Daniel, Matthew and Luke. Every step names its verses and notes.
import { lines, parseRefs } from './data.js';

// ---------- The seven parts of the story ----------
export const PARTS = [
  { id: 'now', name: 'Now', full: 'The church age', len: 'From His ascension until today', hue: 205 },
  { id: 'before', name: 'First rapture', full: 'The seven years begin', len: 'The first 3½ years', hue: 150 },
  { id: 'trib', name: 'Tribulation', full: 'The great tribulation', len: 'The last 3½ years', hue: 12 },
  { id: 'day', name: 'He comes', full: 'The day He comes', len: 'The end of the 3½ years', hue: 335 },
  { id: 'king', name: '1,000 years', full: 'The kingdom', len: 'One thousand years', hue: 42 },
  { id: 'judge', name: 'Last judgment', full: 'The last judgment', len: 'After the thousand years', hue: 268 },
  { id: 'new', name: 'Forever', full: 'New heaven and new earth', len: 'It never ends', hue: 172 },
];

// ---------- Every step: id | part | title | what you see | how long or when | verses | notes | Life-study | picture | small name ----------
const T = lines(`
throne|now|The Lamb is on the throne|Christ has died, risen and ascended. He alone is worthy to open the scroll of what God will do.|Since His ascension|Rev 4:1-5; Rev 5:1-10|5:1.1; 5:6.1|18|throne|The throne
horses|now|Four horses are running|The gospel rides first, on the white horse. War, famine and death run beside it through the whole age.|From His ascension to the end|Rev 6:1-8|6:2.2; 6:4.2; 6:8.1|19|horse|Four horses
hades|now|Where the dead are today|Hades has two parts. The saved rest in Paradise, the lost are in torment, and no one can cross the chasm between them.|Until each one's resurrection|Luk 16:19-31; Luk 23:43; Act 2:27; Mat 12:40|Luk 16:26.1; 2Co 12:4.1; Mat 11:23.1; 6:8.2|luke/37|chasm|Hades
souls|now|The martyrs cry out|From under the altar, that is, from Paradise, those who died for the Lord ask how long it will be.|Seal 5, near the end of the age|Rev 6:9-11|6:9.1; 6:9.2; 6:10.1|20|cry|The martyrs
covenant|before|Antichrist makes a covenant|A strong leader of ten kings signs a peace with Israel for seven years. The last seven years begin.|7 years|Dan 9:27; Rev 17:12-13; Dan 7:24|Dan 9:27.1; 11:2.4; 17:12.1|daniel/16|scroll|The covenant
manchild|before|First rapture: the man-child|Overcomers who have died are raised and caught up to the throne of God. The world does not see it.|Before the last 3½ years. No one knows the day.|Rev 12:5; Rev 12:10-11; Rev 2:26-27|12:5.1; 12:5.2; 12:5.3|36|up|The man-child
thief|before|He comes as a thief|Two are side by side. One is taken and one is left. The living overcomers, ripe early, are the firstfruits.|Before the last 3½ years. No one knows the day.|Mat 24:40-44; Rev 14:1-5; Rev 3:10; Luk 21:36|14:1.2; 14:4.2; Mat 24:40.4; Mat 24:43.2; 3:10.2|46|wheat|The firstfruits
shaken|trib|Earth and sky are shaken|Seal 6 answers the martyrs. The sun turns black, the moon like blood, and people hide in the rocks.|The opening of the 3½ years|Rev 6:12-17; Jol 2:30-31; Luk 21:25-26|6:12.1; 6:12.2|20|quake|Seal 6
sealed|trib|Israelites are sealed|God puts His mark on 144,000 from the tribes of Israel, to keep them through what is coming.|Before the trumpets sound|Rev 7:1-8; Rev 9:4|7:1.3; 7:4.1|21|seal|144,000 sealed
trumpets|trib|Four trumpets sound|Seal 7 opens the trumpets. One after another, a third of the land, the sea, the rivers and the lights is struck.|Close together, near the beginning|Rev 8:1-12|8:1.1; 8:12.1|23|horn|Trumpets 1–4
war|trib|War in heaven|As soon as the man-child arrives, Michael fights. Satan is thrown down to the earth, angry, with little time left.|3½ years remain|Rev 12:7-12|12:7.1; 12:9.1; 12:12.3|38|fall|War in heaven
abyss|trib|The abyss is opened|Trumpet 5, the first woe. A key opens the pit, and locusts pour out to torment those without God's seal.|5 months|Rev 9:1-12|9:1.2; 9:11.1; 9:12.1|24|abyss|Trumpet 5
beast|trib|Antichrist shows who he is|He is killed, and he lives again. Now he breaks the covenant, stops the worship and sits in the temple as God.|42 months|Rev 13:1-8; Rev 17:8-11; 2Th 2:3-4; Dan 9:27|13:3.1; 13:5.1; 17:8.1; 17:11.1; 2Th 2:4.2|40|crown|Antichrist
mark|trib|The image and the mark|The false prophet makes the image speak. No one can buy or sell without the mark, 666.|Through the 42 months|Rev 13:11-18; Mat 24:15|13:11.1; 13:18.2; Mat 24:15.2|44|mark|The mark
harlot|trib|Religious Babylon falls|Antichrist wants all the worship for himself. He and his ten kings turn on the false church and burn her.|Near the start of the 3½ years|Rev 17:1-6; Rev 17:16-17; Rev 14:8|14:8.1; 17:16.1|51|ruin|Babylon burned
woman|trib|The woman is kept|Satan chases God's people. God carries them to the wilderness on eagle's wings and feeds them there.|1,260 days|Rev 12:6; Rev 12:13-17|12:6.1; 12:14.1; 12:17.1|37|wing|The woman kept
witness|trib|The two witnesses|Moses and Elijah speak for God in Jerusalem. They are killed, and after 3½ days they stand up and rise.|1,260 days|Rev 11:3-12; Zec 4:11-14|11:3.2; 11:11.1; 11:12.1|27|two|Two witnesses
gospel|trib|An angel preaches to all|The eternal gospel is for every nation: fear God and worship Him. The nations will be judged by it.|During the 3½ years|Rev 14:6-7; Mat 24:14|14:6.1; 14:7.2|47|angel|Eternal gospel
late|trib|The late overcomers|Some believers left behind refuse the beast and die for it. They rise, and sing on the glassy sea.|Near the end of the 3½ years|Rev 15:2-4; Rev 14:12-13; Rev 20:4|15:2.2; 15:2.3|49|harp|Late overcomers
army|trib|Two hundred million horsemen|Trumpet 6, the second woe. An army comes from the east, and a third of mankind is killed.|13 months, 1 day and 1 hour|Rev 9:13-21|9:15.1; 9:16.1|25|horse|Trumpet 6
cloud|day|He comes on the clouds|Until now He came secretly, wrapped in a cloud. Now He sits on the cloud, and every eye will see Him.|The last trumpet|Rev 10:1; Rev 14:14; Mat 24:29-31; Rev 1:7|10:1.2; 14:14.1; Mat 24:30.4|26|sun|On the clouds
harvest|day|The harvest is caught up|The dead in Christ rise first. The living believers are changed, and together they meet Him in the air.|In a moment, at the last trumpet|1Th 4:15-17; 1Co 15:51-52; Rev 14:14-16; Rev 11:15|14:15.1; 14:16.2; 11:15.1; 1Th 4:17.1|48|wheat|The harvest
bema|day|The judgment seat of Christ|Only believers stand here. It is not about being saved. It is about reward or loss for how each one lived.|When He comes, in the air|2Co 5:10; Rom 14:10; 1Co 3:12-15; Rev 11:18; Mat 25:19|2Co 5:10.2; Rom 14:10.1; 11:18.3; 22:12.2|28|scale|Judgment seat
wedding|day|The wedding of the Lamb|The overcomers are His bride. They wear bright linen, the righteous life they lived by Christ.|When He comes|Rev 19:6-9; Mat 22:1-14; Mat 25:1-13|19:7.1; 19:7.2; 19:8.2; 19:9.1|54|rings|The wedding
outer|day|The outer darkness|Believers who were not faithful miss the feast. They are still saved, but they are disciplined outside the glory.|During the kingdom age|Mat 25:14-30; Mat 22:11-14; Mat 24:48-51; 1Co 3:15|Mat 22:13.2; Mat 8:12.2|matthew/58|dark|Outer darkness
bowls|day|Seven bowls are poured out|The third woe finishes God's anger: sores, blood, scorching heat, darkness, and the greatest earthquake.|A short time, at the very end|Rev 15:1; Rev 15:5-8; Rev 16:1-21|15:1.1; 16:1.1; 16:15.1|50|bowl|Seven bowls
gather|day|The armies gather|The nations come from the west, the east and the north to destroy Israel. Ezekiel's Gog and Magog is probably here.|Bowl 6|Rev 16:12-16; Ezk 38:1-9; Jol 3:9-14; Zec 14:1-2|16:16.1; Ezk 38:2.1; 16:12.1|50|sword|The armies gather
armageddon|day|Armageddon|Christ comes down with His bride as His army and wins by the word of His mouth. The beast and false prophet go alive into the lake of fire.|One battle|Rev 19:11-21; Rev 14:17-20; Isa 63:1-6; Ezk 39:1-6|19:11.1; 19:14.1; 14:20.3; 19:20.1|55|sword|Armageddon
rome|day|Babylon the city falls|Rome, the material Babylon, is burned and gone in one hour.|One hour|Rev 18:1-10; Rev 18:18-21; Rev 16:19|16:19.2; 18:2.1; 18:19.2|53|ruin|Rome falls
olives|day|His feet on the Mount of Olives|The mountain splits. Israel looks on the One whom they pierced, and the whole remnant is saved.|The same day|Zec 14:3-5; Zec 12:10; Rom 11:26; Act 1:11-12|Zec 14:4.1; Zec 12:10.1|zechariah/14|star|Israel saved
nations|day|The sheep and the goats|Christ sits on the throne of His glory in Jerusalem and judges the nations still living, by how they treated His own.|After Armageddon|Mat 25:31-46; Jol 3:1-2|Mat 25:32.1; Mat 25:34.1; Mat 25:41.1; 14:7.2|matthew/67|scale|Sheep and goats
bound|king|Satan is locked in the abyss|An angel comes with a key and a great chain. For a thousand years Satan can deceive no one.|1,000 years|Rev 20:1-3|20:2.1; 9:1.2|56|chain|Satan bound
cleanse|king|The temple is made clean|Thirty days to cleanse the temple, then forty-five more to bring back the worship. Israel is blessed.|30 + 45 days|Dan 12:11-12; Dan 8:14; Ezk 43:1-5|Dan 12:11.2; Dan 12:12.1|daniel/17|temple|75 days
feast|king|The kingdom feast|The overcomers shine like the sun in their Father's kingdom. They feast with the Lord and reign as kings and priests.|1,000 years|Rev 20:4-6; Mat 13:43; Mat 8:11; Mat 26:29; Luk 22:28-30; Rev 2:7|20:4.1; 20:6.4; 2:7.7; 3:12.3; Mat 13:43.2|56|crown|Kingdom feast
earth|king|The earth is restored|Israel's saved remnant are priests who teach the nations. The nations are the citizens, and creation rests.|1,000 years|Isa 2:2-4; Isa 11:6-9; Zec 8:20-23; Isa 30:26; Isa 35:1-2|Zec 8:20.1; Isa 11:6.1; Isa 30:26.1; Mat 25:34.1|56|lamb|Earth restored
where|king|Where everyone is for 1,000 years|Look from top to bottom: heaven, earth, outer darkness, Hades, the abyss and the lake of fire. Touch any group.|1,000 years|Rev 20:1-6; Mat 25:30; Zec 8:20-23|20:4.1; 21:24.1; Mat 13:43.2; 20:2.1|56|eye|Who is where
loosed|judge|Satan is let out|He is released for a little while, to test the nations who only knew the kingdom.|A little while|Rev 20:7-8; Rev 20:3|20:7.1; 20:8.2|57|key|Satan loosed
gog|judge|The last rebellion|Gog and Magog lead the nations against Jerusalem and the camp of the saints. Fire from heaven burns them up.|Right after the 1,000 years|Rev 20:8-9|20:8.1; 20:8.2; 20:9.1|57|fire|Last rebellion
devil|judge|Satan is finished|He is thrown into the lake of fire, where the beast and the false prophet already are. He never comes out.|Forever|Rev 20:10; Mat 25:41|20:10.1; Mat 25:41.1|57|fall|Satan's end
white|judge|The great white throne|All who died without Christ are raised and judged by the books. No name in the book of life means the lake of fire.|After the 1,000 years|Rev 20:11-15; Jhn 5:28-29|20:11.1; 20:12.1; 20:15.1|57|throne|White throne
death|judge|Death and Hades are ended|The last enemy is thrown away. Hades is empty, and there will never be another grave.|Forever|Rev 20:13-14; 1Co 15:26|20:14.1; 6:8.2|57|star|Death ended
renew|new|All things are made new|The old heaven and earth pass away by fire, and God brings them back new. No sea, no tears, no death.|After the last judgment|Rev 21:1; Rev 21:4-5; 2Pe 3:10-13|21:1.1; 21:1.2; 21:4.2; 2Pe 3:10.4|58|sun|All things new
descend|new|New Jerusalem comes down|The bride is now the wife of the Lamb: all God's redeemed, from both Testaments, built into one city.|Forever|Rev 21:2-3; Rev 21:9-14; Heb 11:10|21:2.3; 21:9.2; 21:12.4; 21:14.2; 21:7.1|59|rings|The city descends
city|new|A golden mountain|One street winds from the gates up to the throne. Twelve pearl gates, twelve foundations, and no need for the sun.|12,000 stadia long, wide and high|Rev 21:15-23; Rev 21:12-14|21:16.2; 21:17.1; 21:18.3; 21:21.1; 21:23.1|61|city|The city
river|new|The river and the tree of life|Living water flows from the throne with the tree of life beside it. God's sons see His face, serve Him and reign.|Forever and ever|Rev 22:1-5; Rev 21:6-7|22:1.2; 22:2.1; 22:3.4; 22:5.4|65|river|Kings forever
peoples|new|The nations around the city|The nations who stayed true live on the new earth. They walk by the city's light, and its leaves keep them healed.|Forever|Rev 21:24-26; Rev 22:2; Rev 21:3|21:24.1; 21:24.3; 22:2.5; 21:7.2|66|peoples|The nations
forever|new|Forever|God lives with man, His sons reign, and the nations walk in the light of the city. All evil is outside, in the lake of fire.|Forever and ever|Rev 21:3; Rev 22:5; Rev 21:8; Rev 22:14-15|21:3.1; 22:5.4; 21:8.2; 22:15.1|66|sun|Forever
`);

// A little more for those who want it, opened with "More"
const MORE = {
  throne: 'Satan still accuses the saints before God, and his angels are in the air. The church is on the earth. All the groups you will follow are already here: touch one to see who they are.',
  horses: 'These four run side by side. The gospel is meant to reach the whole earth, while wars, shortages and death fill the same years.',
  hades: 'Hades is under the earth, "the heart of the earth." After He died, the Lord went to its pleasant part and then rose. In the footnotes and the Life-study, saved people who have died are still resting there, waiting for their resurrection. Hades is a temporary place. The lake of fire is the permanent one. Tartarus, the gloomy pits where the angels who fell in Noah’s day are kept, is a different place. After His death the Lord also went there in His Spirit and proclaimed God’s victory to those angels (1 Pet. 3:18-20).',
  souls: 'In the picture of the temple, the altar stands in the outer court, which stands for the earth. So under the altar is under the earth: Paradise.',
  covenant: 'This is the last of Daniel’s seventy weeks, a week of seven years. A temple must be standing in Jerusalem by then. The ten kings belong to the Roman Empire brought back again.',
  manchild: 'The man-child is the stronger part of God’s people: overcomers through the ages who were faithful even to death. They go to the throne, not only to the air, and they go before the 1,260 days begin.',
  thief: 'A thief comes without telling, and he takes what is precious. The firstfruits go to Mount Zion in the heavens, not the one on earth. Being taken is a matter of being ripe and watchful, not of being saved.',
  war: 'The overcomers defeated Satan on the earth by the blood of the Lamb, by the word of their testimony, and by not loving their lives. When they reach heaven there is no more room for him there.',
  shaken: 'It is a warning to everyone living on the earth. There will be two such shakings: this one at the beginning of the great tribulation, and another after it.',
  trumpets: 'Hail and fire, a burning mountain, a falling star and a darkened sky. These strike the places where people live. The last three trumpets, called woes, strike the people themselves.',
  sealed: 'This 144,000 is counted from the tribes of Israel on the earth. The 144,000 on Mount Zion are living overcomers from the church. They are two different groups.',
  abyss: 'The abyss is where the demons are kept. The locusts are not normal locusts, and their king is the angel of the abyss, who is Antichrist.',
  beast: 'The Antichrist will be the last Caesar. He is slain, and the spirit of Nero, an earlier Caesar, comes up out of the abyss and makes his body live again. So he is the seventh and also the eighth.',
  mark: 'The false prophet looks like a lamb but speaks like a dragon. Fire from heaven and a speaking image deceive those who live on the earth.',
  harlot: 'Babylon has two sides. Religious Babylon is burned near the beginning of the great tribulation. Material Babylon, the city of Rome, falls at the end.',
  woman: 'The woman is all God’s people: here, the part still on the earth, both Israelites who keep God’s commandments and believers who have the testimony of Jesus.',
  witness: 'They are the two olive trees and two lampstands. Their 1,260 days are the same days as the great tribulation, and their rapture is on its last day.',
  gospel: 'This is not the gospel of grace, which is for the church age. It is the one the living nations will be measured by when they stand before the Lord.',
  late: 'They are the third group of overcomers. The man-child had died, the firstfruits were living, and these are killed for refusing the beast during the great tribulation.',
  army: 'Four angels held at the river Euphrates are let loose. Even after this, those who are left do not turn from their idols.',
  cloud: 'His coming takes time. It begins secretly when He leaves the throne, and it ends openly, when all the tribes of the land see Him. In between, He is hidden in the cloud on His way down.',
  harvest: 'This is most of the believers, dead and living. Firstfruits are cut before the harvest, and gleanings are gathered after it, so the raptures come in steps as the crop ripens.',
  bema: 'Good work is gold, silver and precious stones. Poor work is wood, grass and stubble, and it burns, yet the person is saved. The faithful enter the joy of the Lord.',
  outer: 'It is not the lake of fire, and it is not forever. It is discipline during the kingdom age, so that every believer will be ripe before New Jerusalem is finished in eternity. How long it lasts for each one is not told.',
  wedding: 'The first garment, Christ Himself, is for salvation. The second, the bright linen, is for the wedding. The ten virgins show the believers who have died, and the two in the field or at the mill show the living ones.',
  bowls: 'They come quickly, one after another: on the land, the sea, the rivers, the sun, the beast’s throne, the Euphrates and the air. Even here the Lord warns the believers still left on earth to stay awake.',
  gather: 'Three unclean spirits like frogs call the kings together. The battlefield stretches from Bozrah in the south to Megiddo in the north, about 182 miles. In the footnotes, Gog and Magog is Russia.',
  armageddon: 'Those who had just been married come with Him in white linen. The fighters are like grapes in a winepress. The rest are killed by the sword from His mouth, and Israel is set free.',
  olives: 'He left from this mountain, and He returns to it. The valley that opens is Israel’s way of escape. Two thirds in the land will have died, and the third that remains is refined and saved.',
  rome: 'The kings and merchants who grew rich with her weep from far away. Heaven is glad.',
  nations: 'The sheep helped the Lord’s brothers in the tribulation. They are not born again, but restored to how man was made in the beginning, and they become the nations of the kingdom. The goats go into the lake of fire.',
  bound: 'The beast and the false prophet are already in the lake of fire. Satan is kept in the abyss, because God will use him once more.',
  cleanse: '1,260 days, plus 30 days, is 1,290. Plus 45 more is 1,335, the day Daniel calls blessed.',
  feast: 'In these thousand years New Jerusalem is a reward for the overcomers of the Old and New Testaments, and the tree of life is theirs to eat. They are one with Christ as His co-kings over the nations.',
  earth: 'The wolf rests with the lamb, the sun and moon shine brighter, and the wilderness blossoms. The nations go up to Jerusalem to learn God’s ways.',
  where: 'One Lord rules over every place on this picture. The heavenly part of the kingdom belongs to the overcomers, and the earthly part to Israel and the nations.',
  loosed: 'After a thousand good years, the heart of man is still tested. Satan finds many who will follow him.',
  gog: 'This is a second time. In Ezekiel, Gog and Magog comes before the thousand years. In Revelation 20 the name returns at the end, leading nations from the four corners of the earth.',
  devil: 'He was cast from heaven to earth, from earth to the abyss, and from the abyss to the lake of fire.',
  white: 'Believers are not judged here. They were before the judgment seat a thousand years earlier. The demons will probably be judged here also.',
  death: 'The lake of fire is the second death. Those who overcame are never touched by it.',
  renew: 'It is the same heaven and earth, burned clean and made new, as a person in Christ is a new creation.',
  descend: 'Now every believer is here. Those who had been disciplined have grown ripe, and the Jews saved at His coming are here too. In the kingdom it was a prize. Now it is every saint’s home.',
  city: 'The gates carry the names of the twelve tribes, and the foundations the names of the twelve apostles. The wall is 144 cubits of jasper. God is the light and the Lamb is the lamp.',
  river: 'One tree grows along both sides of the river like a vine, with fresh fruit every month. God’s sons are kings over the nations, and Christ is the King of kings.',
  peoples: 'Three groups lived through the ages: the Jews, the nations and the church. In eternity there are two: the city, made of God’s sons, and the peoples, who live around it as men forever.',
  forever: 'The city is God and man living in each other: His expression, His kingdom and His rest.',
};
// Where the sources themselves leave a question open, the page says so
const OPEN = {
  covenant: 'The Bible does not say whether the first rapture comes before or after this covenant. It only places the rapture before the last 3½ years.',
  manchild: 'Whether the man-child and the firstfruits are taken at the same moment is not told.',
  thief: 'No one can date this. The Lord only says to watch and be ready.',
  war: 'The footnotes tie this war to the man-child’s arrival, and Satan’s fall to the fifth trumpet. The two are close together at the start of the 3½ years.',
  bema: 'This, the wedding, the bowls and the battle all belong to one short time. Their exact order inside it is not spelled out.',
  outer: 'The Bible gives no exact length for each person.',
  wedding: 'The footnotes place the wedding dinner before He comes down to fight. The Life-study also sees the feast lasting through the thousand years, and adds that the Bible does not fully settle it.',
  gather: 'The footnote on Ezekiel 38 says this probably matches Armageddon.',
  rome: 'One footnote says it falls right after Armageddon, and another says perhaps in the same hour.',
  nations: 'The footnotes put the goats in the lake of fire at this point, before the thousand years.',
  renew: 'Where the nations will be while the earth is renewed is not told.',
};
export const STEPS = T.map(([id, ph, t, line, when, refs, notes, ls, ic, nm], i) => ({ id, i, ph: PARTS.find((p) => p.id === ph), t, line, when, refs: parseRefs(refs), notes: notes.split(';').map((x) => x.trim()), ls: /\//.test(ls) ? ls : +ls, ic, nm, more: MORE[id], open: OPEN[id] }));
export const step = (id) => STEPS.find((s) => s.id === id);

// ---------- The groups you can follow: id | name | who they are | hue | verses | notes | Life-study ----------
export const WHO = Object.fromEntries(lines(`
lord|The Lord Jesus|The Lamb on the throne, the Bridegroom, the Judge, and the King of kings.|48|Rev 1:12-18; Rev 5:5-6; Rev 19:11-16|5:6.1; 10:1.2; 14:14.1|18
over|The overcomers|Believers who live by Christ and stay faithful. They are taken first, become the bride, and reign with Him.|46|Rev 2:7; Rev 3:21; Rev 12:11; Rev 14:4|2:7.3; 12:5.2; 14:4.2|36
bel|Other believers|Saved forever, but not yet ripe when He comes. They are caught up at the last trumpet and stand before His judgment seat.|207|1Th 4:16-17; 1Co 3:15; Rev 21:7|12:5.3; 14:15.1; 21:7.1|48
isr|Israel|God’s chosen nation. A remnant is kept, saved when they see Him, and made priests to the nations.|162|Rom 11:25-27; Zec 12:10; Zec 8:20-23|7:4.1; Zec 12:10.1; Zec 8:20.1|daniel/17
nat|The nations|Everyone else living on the earth. Those left alive are judged as sheep or goats.|276|Mat 25:31-46; Rev 21:24|Mat 25:32.1; 21:24.1|matthew/67
wit|The two witnesses|Moses and Elijah, who stand for God in Jerusalem during the great tribulation.|100|Rev 11:3-12; Zec 4:11-14|11:3.2; 11:12.1|27
sat|Satan|The dragon, the old serpent, God’s enemy. Every step of the story takes him lower.|352|Rev 12:3-9; Rev 20:1-10|12:9.1; 20:2.1; 20:10.1|38
ac|Antichrist|The beast out of the sea, the last Caesar, given power by Satan for 42 months.|4|Rev 13:1-8; 2Th 2:3-8; Dan 7:8; Dan 9:27|13:1.1; 13:3.1; 17:11.1|40
fp|The false prophet|The beast out of the earth. He makes people worship the first beast.|22|Rev 13:11-18; Rev 19:20|13:11.1; 19:20.1|44
dead|The unsaved dead|Those who died without Christ. They wait in torment in Hades until the great white throne.|215|Luk 16:23-26; Rev 20:5; Rev 20:12-15|6:8.2; 20:5.1; 20:12.1|57
ang|Michael and the angels|God’s heavenly army. They cast Satan out and carry out God’s judgments.|200|Rev 12:7; Dan 12:1; Rev 8:2|12:7.1|38
fal|Fallen angels and demons|The angels who followed Satan are in the air, and are thrown down with him. The demons are kept in the abyss.|330|Rev 12:4; Rev 12:9; Rev 9:1-3; Luk 8:31|12:4.1; 9:1.2|24
`).map(([id, n, line, hu, refs, notes, ls]) => [id, { id, n, line, hue: +hu, refs: parseRefs(refs), notes: notes.split(';').map((x) => x.trim()), ls: /\//.test(ls) ? ls : +ls }]));

// Each group's own road: step | where they are
const road = (s) => lines(s).map(([id, w]) => ({ s: step(id), w }));
export const ROADS = {
  lord: road(`
throne|On the throne, worthy to open the scroll
cloud|Coming in the air, then openly on the cloud
bema|On His judgment seat, with the believers
wedding|The Bridegroom at His wedding
armageddon|Coming down to fight for Israel
nations|On the throne of His glory in Jerusalem
feast|King over the whole earth for 1,000 years
white|Judge on the great white throne
river|God and the Lamb on the throne, forever`),
  over: road(`
hades|Those who died rest in Paradise
manchild|The dead overcomers are raised to the throne
thief|The living overcomers are taken to the heavenly Zion
late|The late overcomers die, rise and sing
bema|Rewarded at the judgment seat
wedding|The bride of the Lamb
armageddon|His army in white linen
feast|Kings and priests at the feast for 1,000 years
river|In New Jerusalem, reigning forever`),
  bel: road(`
hades|Those who died rest in Paradise
thief|Those not ready are left
harvest|Raised or changed, and caught up to the air
bema|Before the judgment seat, for reward or loss
outer|The unfaithful are disciplined outside the glory
descend|All are ripe, and all are in New Jerusalem`),
  isr: road(`
covenant|They trust a covenant with Antichrist
sealed|144,000 are sealed and kept
woman|A part flees and is fed in the wilderness
gather|Jerusalem is surrounded
olives|They see the Lord and are saved
cleanse|They cleanse the temple
earth|Priests who teach the nations for 1,000 years
descend|In New Jerusalem, with all God’s redeemed`),
  nat: road(`
horses|They hear the gospel, and suffer war, famine and death
mark|Many worship the beast and take his mark
gospel|An angel calls them to fear God
army|A third of mankind is killed
nations|The living are judged: sheep or goats
earth|The sheep are citizens of the kingdom
gog|Many of them rebel at the end
peoples|Those who stay true live around the city forever`),
  wit: road(`
witness|They prophesy for 1,260 days, die, rise and go up
feast|Among the overcomers of the Old Testament`),
  sat: road(`
throne|Accusing the saints day and night
war|Thrown down to the earth
beast|Giving his power to Antichrist
bound|Locked in the abyss for 1,000 years
loosed|Let out for a little while
gog|Leading the last rebellion
devil|In the lake of fire forever`),
  ac: road(`
covenant|Makes a covenant for seven years
beast|Killed, comes alive, and claims to be God
mark|Worshipped through his image
harlot|Burns religious Babylon
gather|Gathers the armies of the nations
armageddon|Thrown alive into the lake of fire`),
  fp: road(`
mark|Makes the image speak and gives the mark
gather|Helps to call the kings to war
armageddon|Thrown alive into the lake of fire`),
  dead: road(`
hades|In torment, across the chasm
where|Still there through the 1,000 years
white|Raised and judged by the books
death|The second death, the lake of fire`),
  ang: road(`
war|Michael throws Satan out of heaven
gospel|An angel preaches to every nation
bowls|Seven angels pour out the bowls
bound|An angel chains Satan`),
  fal: road(`
throne|Satan’s angels are in the air, the demons are in the abyss
war|Satan’s angels are thrown down with him
abyss|The pit is opened, and torment comes up out of it
white|The demons are probably judged here too`),
};

// ---------- The places: id | name | what it is | hue | verses | notes | Life-study ----------
export const PLACES = Object.fromEntries(lines(`
heaven|The third heaven|Where God’s throne is. The man-child is caught up here.|46|Rev 4:1-6; 2Co 12:2; Rev 12:5|12:5.3; 2Co 12:2.4|18
zion|Mount Zion in the heavens|Where the firstfruits stand with the Lamb. It is not the hill in Jerusalem.|46|Rev 14:1; Heb 12:22|14:1.1; 14:1.2|46
air|The air|Satan rules here today. Later the Lord stops here on His way down, and the believers meet Him.|205|Eph 2:2; 1Th 4:17; Rev 12:12|1Th 4:17.1; 12:12.2|48
outer|Outer darkness|The darkness outside the glory of the kingdom. Saved but unfaithful believers are disciplined here. It is not the lake of fire.|250|Mat 8:12; Mat 22:13; Mat 25:30|Mat 8:12.2; Mat 22:13.2|matthew/58
jerus|Jerusalem|The city of the great King on earth. The temple stands here, and Israel is gathered around it.|162|Zec 14:4; Rev 11:1-2; Isa 2:2-3|11:2.1; 20:9.1|27
rome|Rome|Babylon the Great: religious Babylon, and the city itself.|12|Rev 17:1-9; Rev 18:1-10|17:16.1; 18:2.1|51
wild|The wilderness|Where God keeps and feeds His people for 1,260 days.|90|Rev 12:6; Rev 12:14|12:6.1; 12:14.1|37
hades|Hades, or Sheol|Hades is the Old Testament Sheol, under the earth. It is where the souls and spirits of the dead are kept, in two sections, until each one’s resurrection. It is a jail for a time. The lake of fire is the prison for ever. Death and Hades are both thrown into the lake of fire at the end.|140|Mat 11:23; Mat 12:40; Luk 16:22-23; Act 2:27; Rev 6:8; Rev 20:13-14|Mat 11:23.1; Mat 12:40.1; 6:8.2; 20:14.1; 20:14.2|luke/37
paradise|Paradise|The pleasant part of Hades, also called Abraham’s bosom. The Lord went here after He died. A believer who dies is with the Lord here, and rests until his resurrection.|140|Luk 16:22-25; Luk 23:43; 2Co 5:8; Act 2:27; Mat 12:40|2Co 12:4.1; 6:9.2; 2Co 5:8.1; Luk 16:22.1|luke/37
chasm|The great chasm|Fixed between the two parts of Hades. They can see and speak across it, but no one can cross.|230|Luk 16:26|Luk 16:26.1|luke/37
torment|The place of torment|The part of Hades where an unbeliever who dies waits. It is a jail until the last judgment. The lake of fire is the final prison.|14|Luk 16:23-28; Rev 20:13-14|6:8.2; Mat 11:23.1; 20:14.2|luke/37
tart|Tartarus|Deep, gloomy pits where the angels who sinned in Noah’s day are kept for judgment. After His death the Lord went to them and proclaimed God’s victory. They are not dead people. The footnotes say the Lord went “probably to the abyss,” which points to Hades, but no verse says Tartarus sits at the bottom of the chasm.|290|2Pe 2:4; Jud 1:6; 1Pe 3:18-20; Rom 10:7|1Pe 3:19.3; 1Pe 3:19.4; 2Pe 2:4.2; 2Pe 2:4.4; Rom 10:7.1|2-peter/9
abyss|The abyss|The deep pit where the demons are kept. Satan is chained here for a thousand years.|300|Luk 8:31; Rev 9:1-2; Rev 20:1-3|9:1.2; 20:2.1|24
lake|The lake of fire|The second death. The beast, the false prophet, the goats, then Satan, and last of all everyone not in the book of life.|14|Rev 19:20; Rev 20:10-15; Mat 25:41; Rev 21:8|20:10.1; 20:14.1; 21:8.2|57
city|New Jerusalem|God and His redeemed people built together. In the kingdom it is a prize for the overcomers. In eternity it is the home of all the saints.|46|Rev 3:12; Rev 21:2; Rev 21:9-27; Rev 2:7|3:12.3; 21:2.3; 21:9.2|59
`).map(([id, n, line, hu, refs, notes, ls]) => [id, { id, n, line, hue: +hu, refs: parseRefs(refs), notes: notes.split(';').map((x) => x.trim()), ls: /\//.test(ls) ? ls : +ls }]));

// ---------- How long: name | length | what happens | step | part ----------
export const TIMES = lines(`
The church age|Not told|From His ascension until the last seven years. No one knows how long.|horses|now
The covenant|7 years|Antichrist’s peace with Israel, broken in the middle.|covenant|before
The first rapture|In a moment|Some time before the last 3½ years, like a thief.|thief|before
The great tribulation|3½ years|The same time is called 42 months and 1,260 days.|war|trib
The beast’s rule|42 months|He speaks against God and fights the saints.|beast|trib
The two witnesses|1,260 days|Then 3½ days dead, still inside the same time.|witness|trib
The woman kept|1,260 days|Fed by God in the wilderness.|woman|trib
The locusts|5 months|Trumpet 5, the first woe.|abyss|trib
The horsemen|13 months|Plus one day and one hour. Trumpet 6, the second woe.|army|trib
The harvest caught up|A moment|In the twinkling of an eye, at the last trumpet.|harvest|day
Rome’s fall|One hour|The city is burned and gone.|rome|day
Cleansing the temple|30 days|Day 1,290, counted from when the sacrifice stopped.|cleanse|king
Bringing back worship|45 days|Day 1,335, the blessed day.|cleanse|king
The kingdom|1,000 years|Christ and His overcomers reign, and Satan is bound.|feast|king
Satan let out|A little while|One last test, and one last rebellion.|loosed|judge
New heaven and new earth|Forever|No night, no death, no end.|forever|new
`).map(([n, len, line, id, ph]) => ({ n, len, line, s: step(id), ph: PARTS.find((p) => p.id === ph) }));
