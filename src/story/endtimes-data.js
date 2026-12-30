// The End times page: Daniel, Ezekiel 38 and Revelation as one walk, from Babylon to the New Jerusalem, in the order things happen. Own-words summaries only.
// Every line says where it comes from: v the verse itself, n a footnote, l the Life-study, h history, c a common view that the
// Bible does not state, o something the Bible leaves open. Phones with the private study themes also see their own topic beside each step.
import { parseRefs } from './data.js';

export const FROM = {
  v: ['The verse', 205], n: ['Footnote', 28], l: ['Life-study', 150], h: ['History', 265], c: ['A common view', 320], o: ['Not told', 12],
};
export const CHAPTERS = [
  { id: 'signs', name: 'Signs', full: 'The signs of the times', r: 'Matthew 24, 2 Timothy 3 and Daniel 9', hue: 160, era: 'The signs' },
  { id: 'image', name: 'Great image', full: 'The great image and the four beasts', r: 'Daniel 2 and 7', hue: 42, era: 'Long ago' },
  { id: 'ram', name: 'Ram and goat', full: 'The ram and the goat', r: 'Daniel 8:1–8', hue: 28 },
  { id: 'horn', name: 'Little horn', full: 'The little horn of Daniel 8', r: 'Daniel 8:9–27 and 11', hue: 12 },
  { id: 'weeks', name: '70 weeks', full: 'The seventy weeks', r: 'Daniel 9 and 10', hue: 205 },
  { id: 'heads', name: 'Seven Caesars', full: 'Rome and the seven Caesars', r: 'Revelation 17', hue: 352 },
  { id: 'now', name: 'Seven seals', full: 'Now: the church age and the seals', r: 'Revelation 4–6', hue: 205, era: 'Now' },
  { id: 'ten', name: 'Ten kings', full: 'Ten kings, and the man who rises', r: 'Daniel 7 and Revelation 17', hue: 268, era: 'The last seven years' },
  { id: 'first', name: 'First rapture', full: 'The seven years begin', r: 'Daniel 9 and Revelation 12 · the first 3½ years', hue: 150 },
  { id: 'trump', name: 'Trumpets', full: 'The great tribulation begins', r: 'Revelation 6–9 and 12', hue: 28 },
  { id: 'man', name: 'Antichrist', full: 'Antichrist shows who he is', r: 'Revelation 13 and 17', hue: 335 },
  { id: 'half', name: '42 months', full: 'The last 3½ years', r: 'Revelation 9, 11–15 and Daniel 11', hue: 12 },
  { id: 'day', name: 'He comes', full: 'The last trumpet, and He comes', r: 'Revelation 10–14 and 19, Matthew 24–25', hue: 205, era: 'He comes' },
  { id: 'bowl', name: 'Bowls', full: 'The seven bowls', r: 'Revelation 15–16', hue: 350 },
  { id: 'war', name: 'Armageddon', full: 'Ezekiel 38 and Armageddon', r: 'Ezekiel 38–39 and Revelation 16–19', hue: 20 },
  { id: 'king', name: '1,000 years', full: 'The kingdom', r: 'Revelation 20 and Isaiah 2, 11', hue: 42, era: 'After that' },
  { id: 'judge', name: 'Last judgment', full: 'The last judgment', r: 'Revelation 20:7–15', hue: 268 },
  { id: 'new', name: 'Forever', full: 'New heaven and new earth', r: 'Revelation 21–22', hue: 160 },
];

// "@ chapter"   "# id|title|when|what you see, in a line or two|verses|verse printed in the reading mode|page it links to"   then "kind|text|sources"
const SRC = `
@ signs
# sgask|What are the signs?|The disciples’ question|They ask when, and what is the sign of His coming and of the end of the age. The Lord’s answer fills Matthew 24 and 25.|Mat 24:3; Mat 24:4; Rev 19:7|Mat 24:3
v|The disciples asked: when will these things be, and what is the sign of Your coming and of the consummation of the age?|Mat 24:3
n|They asked about three things: when these things will be, the sign of His coming, and the sign of the end of the age. The Lord answers all three in Matthew 24 and 25.|Mat 24:3.2
n|His coming is His presence. It begins with the rapture of the man-child and the firstfruits, and it ends when He appears on the earth with His saints. The great tribulation happens during it.|Mat 24:3.3
n|The answer has three parts: the Jews in 24:4-31, the church in 24:32 to 25:30, and the nations in 25:31-46.|Mat 24:4.1
v|He is coming for His wife, who has made herself ready.|Rev 19:7
n|The wife is the church, and here it means the overcoming believers. Her readiness depends on their maturity in life, and the overcomers are one corporate bride.|Rev 19:7.2
l|Matthew 24 and 25 answer three things: when, the sign of His coming, and the sign of the end of the age.|matthew/61
# pains|Wars, famines and earthquakes|The beginning of birth pangs|False christs, wars, famines and earthquakes run through the whole age. The Lord calls them only the beginning of birth pangs.|Mat 24:4-8; Luk 21:10-11|Mat 24:6-8
v|Many will come in His name and say, I am the Christ, and will lead many astray.|Mat 24:4-5
v|Wars and rumors of wars: do not be alarmed, the end is not yet. Nation will rise against nation, with famines and earthquakes in various places.|Mat 24:6-7
v|All these things are the beginning of birth pangs.|Mat 24:8
n|The wars are all the wars from the first century to the present, the red horse of the second seal.|Mat 24:6.1
n|Famines come mostly out of war. They are the black horse of the third seal.|Mat 24:7.2
n|Earthquakes have come through all the centuries, and will be intensified at the end of this age.|Mat 24:7.3
n|The birth pangs are all the tribulations of the New Testament age: wars, famines, earthquakes, afflictions and persecutions. God is bringing forth many sons to express Him.|Mat 24:8.1
n|Some of what is said in verses 4 to 14 has been fulfilled, some is being fulfilled, and all of it will be complete at the great tribulation.|Mat 24:4.2
l|Verses 4 to 7 are the beginning of birth pangs, not the great tribulation.|matthew/61
l|Earthquakes have been increasing through the centuries and will be intensified at the end of this age.|matthew/61
o|The Lord gives no number and no date for these things. He says only that they come, and that the end is not yet.
# lawless|Lawlessness and cold love|The age grows worse|Many false prophets rise, lawlessness multiplies, and the love of many grows cold. Paul says the last days are difficult.|Mat 24:11-12; 2Ti 3:1-5; 2Ti 3:13; 2Pe 3:3-4|2Ti 3:1-5
v|Many false prophets will arise and lead many astray.|Mat 24:11
v|Because lawlessness is multiplied, the love of the many will grow cold.|Mat 24:12
v|In the last days difficult times will come. Men will be lovers of self and lovers of money, with an outward form of godliness, denying its power.|2Ti 3:1-5
n|The last days are the present age, from Christ’s first coming until His second appearing. The apostles did not know it would be long.|2Ti 3:1.2
n|Verses 2 to 5 do not describe the non-Christian world. They describe the great house of Christianity in decline, because only there is an outward form of godliness.|2Ti 3:2.1
n|Whatever a person loves, his whole being is set on and possessed by. Paul names three lovers, of self, of money and of pleasure, and two non-lovers, of good and of God.|2Ti 3:2.2; 2Ti 3:4.4
n|The decline of the church will become worse. Evil men and impostors grow worse and worse.|2Ti 3:13.1
n|Scoffers will also say, Where is the promise of His coming? Their mocking is part of the apostasy.|2Pe 3:3.2
l|The Life-study lists these among the signs: false prophets, multiplied lawlessness, and love growing cold.|matthew/61
# apostasy|The falling away|Before the Lord comes|Before the day there is a falling away from the straight way of God’s economy. Ears itch for what pleases them.|2Th 2:3; 1Ti 4:1-3; 2Ti 4:3-4|2Th 2:3
v|It will not come unless the apostasy comes first and the man of lawlessness is revealed, the son of perdition.|2Th 2:3
v|In later times some will depart from the faith, giving heed to deceiving spirits and teachings of demons.|1Ti 4:1
v|They will not tolerate the healthy teaching, but will heap up teachers for themselves, having itching ears, and will be turned aside to myths.|2Ti 4:3-4
n|The apostasy is a falling away from the straight way of God’s economy as revealed in the Scriptures.|2Th 2:3.2
n|The man of lawlessness is Antichrist. The lawlessness that marks him is already working in this age, as a mystery.|2Th 2:3.3; 2Th 2:7.1
n|The deceiving spirits are the fallen angels who followed Satan. To be kept from them we need to exercise our spirit so that it is keen and clear.|1Ti 4:1.5; 1Ti 4:1.2
n|Satan makes men abuse eating and marriage in lust, and he also overstresses asceticism, forbidding marriage and certain foods. That is a demonic teaching.|1Ti 4:3.1
n|The itching ear, turned away from the truth, is the main factor in the worsening decline of the churches.|2Ti 4:3.1; 2Ti 4:4.1
l|There is a strong prophecy that before the Lord’s coming there will be a great apostasy among His people, a falling away from the path of God’s economy.|2-thessalonians/2
# fig|The fig tree|Israel restored|The fig tree is Israel. After a long winter, until 1948, its branch grew tender and put out leaves. It is a sign to believers.|Mat 24:32-34; Luk 21:29-31; Mat 21:19|Mat 24:32-33
v|When its branch becomes tender and puts out leaves, you know that summer is near.|Mat 24:32
v|Jerusalem will be trodden down by the nations until the times of the nations are fulfilled.|Luk 21:24
n|The fig tree is the nation of Israel, cursed in Matthew 21. It passed through a long winter from the first century to 1948, when Israel was restored as a nation. To believers it is a sign of the end of this age.|Mat 24:32.2
n|The fig tree was full of leaves but fruitless: outward show with nothing to satisfy God. When the Lord cursed it, from then on Israel was truly dried up.|Mat 21:19.1; Mat 21:19.3
n|The tender branch is life coming back. The leaves are outward activity.|Mat 24:32.3; Mat 24:32.4
n|Winter is the time of being dried up and of tribulation. Summer is the age of the restored kingdom, which begins at His second coming.|Mat 24:32.5
n|This generation is not a generation of years. It is a generation defined by its moral condition, as in Matthew 11:16 and 12:39.|Mat 24:34.1
l|Israel as a fig tree is a sign to us concerning the Lord’s coming, just as the preaching of the gospel of the kingdom is a sign to the Jews.|matthew/63
# hosea|Two days, then the third|Hosea 6:1-3|Israel is torn, left for two days, then raised on the third. With the Lord a day is like a thousand years.|Hos 6:1-3; Hos 5:15; Hos 3:4-5; 2Pe 3:8|Hos 6:2
n|The story so far: Israel left God, so Jehovah goes away until they acknowledge their offense. In their affliction they will seek Him earnestly, and so His chastisement will work.|Hos 5:15.1; hosea/4
v|Come and let us return to Jehovah; for He has torn us, but He will heal us, and He has stricken us, but He will bind us up.|Hos 6:1
l|Verse 1 is Israel coming and returning to Jehovah. The people who tore themselves away are the ones who say: let us return.|hosea/4
v|He will enliven us after two days; on the third day He will raise us up, and we will live in His presence.|Hos 6:2
l|What are the two days, and what is the third day? There is a principle in the Bible: with the Lord one day is like a thousand years.|hosea/4
v|With the Lord one day is like a thousand years and a thousand years like one day.|2Pe 3:8
n|For God the sense of time is compressed a thousandfold. What matters is the fact, not the time, and we should not be troubled by a sense of delay.|2Pe 3:8.2
n|So the two days may signify two periods of a thousand years each, counted from A.D. 70, when Titus destroyed Jerusalem and the temple and scattered the Jews among the nations.|Hos 6:2.1; hosea/4
v|The children of Israel will abide for many days without king and without prince and without sacrifice and without pillar and without ephod and teraphim.|Hos 3:4
n|Since A.D. 70 the Jews have been without king, prince, sacrifice and temple, as Hosea 3:4 said. For two thousand years God has left Israel in a dead condition.|Hos 6:2.1; hosea/4
c|Some start the two days at A.D. 33, the cross and resurrection, instead of A.D. 70. Two thousand years from A.D. 33 would reach about 2033, and from A.D. 70 about 2070. This is a common view. The footnote and the Life-study count from A.D. 70 only.
n|The third day may signify a third thousand years, the millennium, the age of restoration, in the reality of Christ’s resurrection. Then Israel will be raised up, that is, restored.|Hos 6:2.1; hosea/4
v|Afterward the children of Israel will return and seek Jehovah their God and David their King, in the last days.|Hos 3:5
n|David is Christ in the millennium. The last days here are the age of restoration.|Hos 3:5.1; Hos 3:5.2
n|Christ rose on the third day and is the reality of the third day. Whenever we contact Him, we are brought from the desolation of the two days into resurrection.|Hos 6:2.1; Hab 3:2.1
v|Let us pursue knowing Jehovah: His going forth is as sure as the dawn, and He will come to us as the rain, as the late rain which waters the earth.|Hos 6:3
l|Verse 3 says let us pursue knowing Jehovah. Then it says Christ’s going forth is as sure as the dawn, and He will come as the rain, the latter rain, in the restoration of the millennium.|hosea/4
n|At His second coming Christ goes forth as the dawn and comes to Israel as the late rain, and Israel becomes the earth watered by Him. In the Scriptures rain signifies the Spirit sent from heaven to water God’s people.|Hos 6:3.1; Jol 2:23.1
n|Christ will gain the earth not mainly by judging but by coming like showers on the thirsty, and all the nations will be rained on by Him.|Psa 72:6.1
l|Christ’s going forth has not stopped. He is still going forth as the dawn, and He will come as the rain and the latter rain. He is the dawn, the rain and the latter rain to us.|hosea/1
l|Hosea 6:1-3 is one of the places that picture Israel in the restoration, with 2:15-23, 3:5 and 10:12, ending in Hosea 14:4-8, where Jehovah is like the dew to Israel.|hosea/8; Hos 14:4.1
o|The notes say the two days “may” signify two thousand years. Neither start gives a date for the Lord’s coming, and no source does. The page does not join this count to the fig tree’s leaves, which the notes do not line up (Matthew 24:36).|Mat 24:36
# run|Knowledge increases|Daniel 12|The words of Daniel were sealed until the time of the end. Many go here and there, and knowledge increases.|Dan 12:4; Dan 12:9; Mat 24:6|Dan 12:4
v|Shut up the words and seal the book until the time of the end. Many will go here and there, and knowledge will be increased.|Dan 12:4
n|The time of the end is the consummation of this age, the last three and a half years.|Mat 24:6.2
n|The vision in Daniel 12 covers the last three and a half years of this age, then the kingdom age and eternity.|Dan 12:1.1
c|Today people travel the world by train, car and plane, and knowledge grows faster than ever with computers, the internet and AI. Many Christians see Daniel 12:4 in this: many go here and there, and knowledge is increased. This is a present-day observation. The footnotes and the Life-study do not link the verse to these things, so it is not a teaching of the three sources.
# kgospel|The gospel of the kingdom|The last sign|The gospel of the kingdom is preached in the whole inhabited earth as a testimony to all the nations, and then the end comes.|Mat 24:14; Mat 24:15|Mat 24:14
v|This gospel of the kingdom will be preached in the whole inhabited earth for a testimony to all the nations, and then the end will come.|Mat 24:14
n|The gospel of the kingdom includes the gospel of grace, but stresses the heavenly ruling of God and the authority of the Lord. It brings people into God’s salvation and also into the kingdom of the heavens.|Mat 24:14.1
n|This testimony must spread to the whole earth before the end of this age, the time of the great tribulation.|Mat 24:14.2
n|The preaching and the tribulations of verses 6 to 9 and 14 happen generally from Christ’s ascension to the end. Verse 15 follows immediately and speaks of the beginning of the great tribulation.|Mat 24:6.2
l|The preaching of the gospel of the kingdom to all the inhabited earth is the most important sign of the end of the age. Right after it come the events of verse 15.|matthew/61; matthew/62
# awaiting|Still awaited|Before the open coming|Still awaited: a firm covenant with the many for one week, and the temple rebuilt in Jerusalem.|Dan 9:25-27; Mat 24:15; 2Th 2:3-4; Rev 11:1-2|Dan 9:27
v|From the issuing of the decree to restore and rebuild Jerusalem until Messiah the Prince will be seven weeks and sixty-two weeks.|Dan 9:25
v|He will make a firm covenant with the many for one week. In the middle of the week he will cause the sacrifice and the oblation to cease.|Dan 9:27
n|The decree was the one in Nehemiah 2:1-8. Sixty-nine weeks have run to the cutting off of the Messiah. Between them and the last week is a gap of unknown duration, the age of the church.|Dan 9:25.1
n|At the beginning of the last week Antichrist will make a firm covenant of peace with Israel. In the middle he breaks it and stops the sacrifice and oblation. That begins the great tribulation.|Dan 9:27.1
n|The temple has not been rebuilt since Titus destroyed it in A.D. 70. Because Antichrist will defile it, it will be rebuilt by the Jews before the seventy weeks are done. This will be one of the final signs before Christ’s return.|Dan 9:27.1
n|The temple of God where he sits is the holy place of Matthew 24:15. The temple will be rebuilt before the Lord comes back.|2Th 2:4.2
c|A sacrifice can be made to cease only if it is being offered, so the verse implies sacrifices in the rebuilt temple. This is a reading of the verse. The notes do not say how the sacrifices will return.
l|Antichrist will promise the Jews that he will not persecute their religion. Because he is so powerful, they will be compelled to make the covenant.|2-thessalonians/3
l|Until the temple is rebuilt the Lord cannot come back openly, and His open coming does not precede the great tribulation. But we are not waiting for the open coming. We are waiting for His secret coming.|revelation/5
l|The Life-study says the temple site was held by a mosque and that some Jews wanted to rebuild. It expected the temple to be rebuilt in time.|revelation/55
n|The ten kings are raised up in the revived Roman Empire before the great tribulation.|Rev 17:12.1
n|The Lord will come secretly, as a thief, at an hour you do not expect, to those who love Him.|Mat 24:43.2; Mat 24:44.1
o|This page says “still awaited,” not “only.” The notes also name the ten kings and Antichrist’s rise. No source gives a date, and no one knows the day or hour (Matthew 24:36).|Mat 24:36
@ image
# image|A king dreams of a great image|Daniel 2|Gold, silver, bronze, iron, and feet of iron and clay. One statue shows all human government, from Babylon until Christ comes.|Dan 2:31-35; Dan 2:36-45|Dan 2:31-33|beasts:babylon
v|Nebuchadnezzar saw one image made of different metals, and Daniel told him what each part meant.|Dan 2:26-28; Dan 2:36
n|The image is a picture of human government from beginning to end.|Dan 2:31.1
n|The whole image is Babylon in God’s eyes, and it ends with Babylon the Great under Antichrist.|Dan 2:32.1
v|Later Daniel saw the same kingdoms himself, this time as four beasts coming up out of the Great Sea.|Dan 7:1-3; Dan 7:17
n|The Great Sea is the Mediterranean. The four winds stirred it up to bring the four kingdoms.|Dan 7:2.1; Dan 7:2.2; Dan 7:3.1
# gold|Babylon: the gold and the lion|606 to 538 BC|The head of gold is Nebuchadnezzar and his kingdom. Daniel sees it again as a lion with eagle’s wings.|Dan 2:37-38; Dan 7:4|Dan 2:38|beasts:babylon
n|The lion is the fiercest of beasts, and the eagle’s wings mean it was in the air, which is Satan’s, and swift. Its wings were plucked, so its power to move was taken, and it became like a man with a man’s heart, as in Daniel 4.|Dan 7:4.1
l|The dates here are close, not exact. The Life-study counts Babylon from 605 to 539 BC and Medo-Persia from 549 to 330, and puts the start of the captivity at 606. The Recovery Version also gives 606 for the start of Daniel, and about 333 for Persia’s defeat.|daniel/9; revelation/40
# silver|Medo-Persia: the silver and the bear|538 to 333 BC|Two arms, one empire: the Medes and the Persians. The bear is raised up on one side, because Media and Persia became one dominion.|Dan 2:39; Dan 7:5; Dan 5:28-31|Dan 7:5|beasts:persia
n|Three ribs in its mouth are three kingdoms it devoured: Babylon, Asia Minor and Egypt. Being told to devour much flesh means it would take still more nations.|Dan 7:5.1
v|Babylon fell in one night. Belshazzar was killed and Darius the Mede received the kingdom.|Dan 5:30-31
# bronze|Greece: the bronze and the leopard|From about 333 BC|Alexander the Great is the leopard, swift with four wings. Its four heads are the four kingdoms that came after him.|Dan 2:39; Dan 7:6|Dan 7:6|beasts:greece
v|Daniel 8 tells this part again more closely, with a ram and a goat. That is the next chapter here.|Dan 8:20-22
# iron|Rome: the iron and the fourth beast|27 BC to AD 476, and again at the end|The legs are iron, two legs for east and west. The fourth beast is so dreadful that Daniel names no animal for it.|Dan 2:40; Dan 7:7; Dan 7:19; Dan 7:23|Dan 7:7|beasts:rome
n|The two iron legs are the eastern and the western Roman Empire.|Dan 2:33.1
n|The fourth beast is the Roman Empire, and its ten horns are ten kings. They will be raised up in the revived Roman Empire before the great tribulation.|Dan 7:7.1; Rev 17:12.1
n|The rule of Babylon, Persia and Greece was taken away, but their culture was passed on. Today’s world culture is Roman, and it holds theirs inside it.|Dan 7:12.1
h|Rome took Jerusalem in 63 BC, so some count its rule from there.
l|Augustus became the first emperor in 27 BC, and the western empire fell about AD 476.|daniel/9; revelation/40
# toes|Ten toes and ten horns|After Rome, until Christ comes|The feet are iron mixed with clay. The ten toes of the statue and the ten horns of the beast are the same ten kings.|Dan 2:41-43; Dan 7:7-8; Dan 7:24|Dan 7:24|beasts:toes
n|The feet and toes stand for the nations after Rome fell and before Christ comes. They are partly autocratic and partly democratic. The ten toes are the ten kings of the revived Roman Empire under Antichrist.|Dan 2:33.1
v|Toes in Daniel 2, horns in Daniel 7, horns with crowns in Revelation 13. Revelation 17 says it plainly: ten horns are ten kings.|Dan 2:42; Dan 7:24; Rev 13:1; Rev 17:12
v|It is ten horns on seven heads, not ten heads. The horns are ten kings who rule together. The heads are seven Caesars, one after another.|Rev 13:1; Rev 17:9-10; Rev 17:12
# stone|A stone strikes the feet|When Christ comes|A stone cut without hands hits the toes, and the whole statue is crushed. The stone grows into a mountain that fills the earth.|Dan 2:34-35; Dan 2:44-45|Dan 2:34-35|beasts:stone
n|The stone is Christ. He was cut out by God in His death and resurrection, and He will crush the totality of human government.|Dan 2:34.1
n|He will not come alone. Christ with His overcomers, the corporate Christ, will strike the ten kings with Antichrist and crush the image from the toes to the head.|Dan 2:34.2
n|The great mountain is the eternal kingdom of God filling the whole earth. The stone growing into a mountain is the increase of Christ.|Dan 2:35.3
@ ram
# shushan|Daniel stands by a river|About 552 BC|Babylon still rules. In a vision Daniel is in Shushan, by the river Ulai, in the land that will conquer Babylon.|Dan 8:1-2|Dan 8:1-2|map
v|This is the third year of Belshazzar, the last ruler in Babylon.|Dan 8:1
l|The vision came about 552 BC, some fourteen years before Babylon fell.|daniel/11
# ramhorns|A ram with two horns|Medo-Persia|Both horns are high, but one is higher, and the higher one comes up last. They are Media and Persia, and Persia is the higher.|Dan 8:3; Dan 8:20|Dan 8:20|beasts:duel
v|Gabriel gives the meaning himself: the ram with two horns is the kings of Media and Persia.|Dan 8:16; Dan 8:20
l|The ram was a sign of Persia, and the goat was a sign of Greece.|revelation/40
# rampush|The ram pushes three ways|538 BC, Babylon falls|West, north and south. Nothing can stand before it. Babylon is taken in one night, and Medo-Persia rules.|Dan 8:4; Dan 5:25-31; Isa 45:1|Dan 8:4|map
v|The writing on the wall told Belshazzar his kingdom was given to the Medes and Persians. That night he was slain.|Dan 5:25-28; Dan 5:30-31
v|God had named Cyrus long before.|Isa 44:28; Isa 45:1
n|The ram did as it pleased and made itself great. That is how pride works in every one of these kingdoms.|Dan 8:4.2
# goat|A goat runs from the west|334 BC|It crosses the whole earth without touching the ground. It is Greece, and the horn between its eyes is Alexander the Great.|Dan 8:5; Dan 8:21|Dan 8:21|beasts:duel
v|The shaggy goat is the king of Javan, which is Greece. The great horn is its first king.|Dan 8:21
n|The west is Europe.|Dan 8:5.1; Dan 8:5.2
h|Alexander became king in 336 BC and crossed into Asia in 334 BC.
# strike|The goat breaks the ram|333 to 330 BC|It runs at the ram in fury, breaks both horns, throws it down and tramples it. No one can rescue the ram.|Dan 8:6-7|Dan 8:7|map
n|Alexander conquered Medo-Persia.|Dan 8:7.1; Dan 11:3.1
h|He won at Granicus in 334, at Issus in 333, and at Gaugamela in 331 BC.
h|That is why some date the end of Persia to 333 BC, when its king first lost, and others to 330, when that king died.
# broken|The great horn is broken|323 BC|At the height of his strength, Alexander suddenly dies. He is 32 years old.|Dan 8:8; Dan 11:3-4|Dan 8:8|beasts:greece
h|He died in Babylon in June, 323 BC.
v|His kingdom did not go to his own children.|Dan 11:4
# four|Four horns come up in its place|After 323 BC|Four generals divide his empire toward the four winds: Macedonia, Asia Minor, Syria and Egypt.|Dan 8:8; Dan 8:22; Dan 11:4|Dan 8:22|map
n|Cassander took Macedonia, Lysimachus Asia Minor, Ptolemy Egypt, and Seleucus Syria.|Dan 8:8.2
v|Four kingdoms, but not with his power. None of them was as strong as he was.|Dan 8:22
l|These four kingdoms lasted until Rome took them, about 31 BC.|revelation/40
@ horn
# two|Four become two: north and south|Daniel 11|In time two of the four matter most. Syria is the king of the north, Egypt is the king of the south, and Israel lies between them.|Dan 11:5-6; Dan 11:15-16|Dan 11:5-6|map
n|The four kingdoms later became two: Egypt in the south and Syria in the north.|Dan 8:8.2
v|Daniel 11 follows their wars. Israel is the Beautiful Land that they keep marching through.|Dan 11:16
# little|A small horn comes out of one|175 to 164 BC|Out of Syria, one of the four, comes Antiochus IV. He calls himself Epiphanes. The Bible calls him a despicable man.|Dan 8:9; Dan 11:21|Dan 8:9|beasts:duel
n|His father was Antiochus the Great, who was killed in 187 BC.|Dan 11:15.1
v|The kingdom was not given to him. He came in a time of peace and took it with smooth and cunning words.|Dan 11:21
n|He is a full type of Antichrist, and that is why Daniel 11 says so much about him.|Dan 11:21.1
h|The kings of Syria were Greek. They came from Seleucus, Alexander’s general. Epiphanes means that God is shown in him.
# grows|It grows toward three places|Daniel 8:9|South toward Egypt, then the east, then the Beautiful Land, which is Israel.|Dan 8:9; Dan 11:25-30|Dan 11:28|map
v|He fought Egypt, and on the way back he turned against Israel and the holy covenant.|Dan 11:25-28; Dan 11:30
n|South is Egypt, east is Syria, and the Beautiful Land is Israel.|Dan 8:9.1
l|The east may also reach up into Asia Minor.|revelation/41; revelation/40
h|He invaded Egypt between 170 and 168 BC, until Rome made him leave.
# stars|He throws down stars|Daniel 8:10|The horn grows up to the host of heaven, throws some of the stars to the earth and tramples them.|Dan 8:10; Dan 8:24|Dan 8:10|beasts:duel
n|The stars are God’s people. Antiochus persecuted the saints and trampled them.|Dan 8:10.1
l|It also looks ahead to Antichrist, who will also do terrible things to damage people in the last days.|revelation/40
o|So there are two layers here. The first is a man in history. Behind him stands a greater enemy who is still to come.
# temple1|He defiles the temple|167 BC|He stops the daily sacrifice, sets up an altar to Zeus, and sacrifices a sow in the house of God.|Dan 8:11-12; Dan 11:31|Dan 11:31|beasts:duel
n|He put his own image in the temple, offered a sow on the altar, and brought in fornication. He threw the truth to the ground.|Dan 8:11.2; Dan 11:31.1
n|He forbade the sacrifices, circumcision and the Sabbath.|Dan 11:31.1
n|The temple is made desolate four times: by Nebuchadnezzar, by Antiochus, by Titus in AD 70, and at the end by Antichrist.|Dan 11:31.1
# days|The temple is cleansed|About 171 to 165 BC|After 2,300 nights and days the sanctuary is made clean. Judas Maccabeus takes it back and lights it again.|Dan 8:13-14; Dan 11:32-35|Dan 8:14|prophecies
n|The 2,300 days run from about 171 BC to December 25, 165 BC, when Judas Maccabeus cleansed the sanctuary.|Dan 8:14.1; Dan 11:32.1
h|Many historians place the cleansing in December, 164 BC. The feast is still kept as Hanukkah (John 10:22).
# type|A picture of Antichrist|Daniel 8:17, 23-25|Gabriel says the vision is for the time of the end. What Antiochus did in small, Antichrist will do in full.|Dan 8:17; Dan 8:19; Dan 8:23-25; Dan 11:36|Dan 8:23-25|beasts:toes
n|Verses 23 to 25 describe Antiochus, and through him they picture Antichrist.|Dan 8:23.3
v|He is bold and hard to read. He grows mighty, but not by his own power.|Dan 8:23-24; Rev 13:2
v|He destroys mighty men and the holy people.|Dan 8:24; Rev 13:7
v|He succeeds by deceit, and strikes people while they feel safe.|Dan 8:25; 2Th 2:9-10
v|He stops the sacrifice and sets up an abomination.|Dan 8:11; Dan 9:27; Mat 24:15
v|He stands up against the Prince of princes, and is broken without hands.|Dan 8:25; Rev 17:14; Rev 19:20
# seam|One chapter, two men|Daniel 11:21-45|Daniel 11:21 to 35 is Antiochus. From verse 36 it is Antichrist. The whole church age lies between those two verses.|Dan 11:21-35; Dan 11:36-45|Dan 11:36|beasts:toes
n|Verses 21 to 35 are the type, Antiochus. Verses 36 to 45 are the fulfillment, Antichrist. There is a gap between them.|Dan 11:36.1
# origin|His line is probably Greek|Daniel 8 and Revelation 13|The goat is Greece, and the small horn grows out of it. John later sees Antichrist with a leopard’s body. The leopard is Greece too.|Dan 8:8-9; Dan 8:21-23; Dan 7:6; Rev 13:2|Dan 8:21-23|beasts:sea
v|The small horn does not come from Persia or Babylon. It comes out of the Greek kingdom, out of one of its four parts.|Dan 8:8-9; Dan 8:21-22
v|The angel says the vision reaches to the time of the end. So the small horn is more than a king of long ago.|Dan 8:17; Dan 8:19
n|Antiochus is that small horn first. In all that is said of him, he is a picture of Antichrist.|Dan 8:9.1; Dan 8:23.3
v|Daniel saw the leopard as Greece. John sees Antichrist like a leopard, with a bear’s feet and a lion’s mouth.|Dan 7:6; Rev 13:2
h|Antiochus was a Greek king. His family came from Macedonia, from Alexander’s general Seleucus, even though he ruled in Syria.
n|Zechariah calls him and his men the sons of Greece.|Zec 9:13.1
n|His body will come from one of the Gentile nations around the Mediterranean Sea.|Rev 13:1.2
l|He will come either from Greece or Macedonia, probably from Greece. The Life-study is not certain, but says he will be closely tied to Greece.|revelation/40
o|No verse names the place where he is born. Greek kings once ruled from Macedonia to Syria and Egypt, so a Greek line does not have to mean the country of Greece today.
@ weeks
# pray|Daniel sets his face and prays|Daniel 9 and 10|He reads Jeremiah, sees that the time is near, and turns to God with prayer and fasting. The answer is the greatest timetable in the Bible.|Dan 9:2-3; Dan 9:20-23; Dan 10:2-3; Dan 10:11|Dan 9:3|
v|While he was still praying, Gabriel came.|Dan 9:20-23
v|Later he fasted for three weeks, and an angel told him he was a man of preciousness.|Dan 10:2-3; Dan 10:11
# unseen|A war behind the answer|Daniel 10|Daniel was heard on the first day. For twenty-one days the prince of Persia stood in the way, until Michael came to help.|Dan 10:12-14; Dan 10:20-21; Dan 12:1; Eph 6:12|Dan 10:12-13|
n|Evil spirits stand behind nations such as Persia and Greece, and Michael fights for Israel.|Dan 10:11.1; Dan 12:1.1
n|The messenger might have been Gabriel, who came to Daniel before. The note says only “might.”|Dan 10:11.1
v|Our own struggle is not with flesh and blood, but with powers in the heavenlies.|Eph 6:12
v|At the end Michael stands up again, in the time of trouble.|Dan 12:1; Rev 12:7
# weeks|Seventy weeks are counted out|Daniel 9:24-26|One week is seven years. Seven weeks and sixty-two weeks run from the order to rebuild Jerusalem until Messiah is cut off.|Dan 9:24-26; Neh 2:1-8|Dan 9:25-26|prophecies
n|Seven weeks are 49 years, sixty-two weeks are 434 years, and the last week is 7 years.|Dan 9:24.1; Dan 9:25.1
n|The count starts with the order in Nehemiah 2. Messiah cut off is the Lord Jesus crucified.|Dan 9:25.1; Dan 9:26.1
n|After that the city and the temple are destroyed. Titus did this in AD 70.|Dan 9:26.2; Dan 9:26.3
@ heads
# city|Rome, the city on seven hills|Revelation 17:9 and 17:18|Villages on the hills by the Tiber grew into one city. When John wrote of seven mountains, his readers knew the place.|Rev 17:9; Rev 17:18|Rev 17:9; Rev 17:18|beasts:heads
v|The angel gives two clues. The woman sits on seven mountains, and she is the great city that rules over the kings of the earth.|Rev 17:9; Rev 17:18
n|Both clues point to the city of Rome.|Rev 17:9.1; Rev 17:18.1
h|The seven are the Palatine, Capitoline, Aventine, Caelian, Esquiline, Viminal and Quirinal.
h|The Romans told it this way: the twins Romulus and Remus were nursed by a wolf, and in 753 BC Romulus began the city on the Palatine hill.
h|The marshes between the hills were drained, and the villages became one city. In time one wall went around all seven hills.
h|The emperors lived on the Palatine. Our word palace comes from its name.
h|Rome’s own poets called it by its hills. Virgil wrote that it put one wall around seven heights.
h|A Roman coin from AD 71 shows Rome as a woman sitting on seven hills. The emperor on it is Vespasian, the father of Domitian, who was Caesar when John wrote.
# hills|Seven heads are seven mountains|Revelation 17:9|The angel gives the meaning. The heads are seven mountains, the hills of Rome. They are also seven kings.|Rev 17:7-10|Rev 17:9-10|beasts:heads
n|The seven mountains are the seven hills of the city of Rome.|Rev 17:9.1
n|The seven kings are seven Caesars, one after another.|Rev 17:10.1
v|Five have fallen, one is, the other has not yet come.|Rev 17:10
# five|Five have fallen|44 BC to AD 68|Julius Caesar, Tiberius, Caligula, Claudius and Nero. All five were murdered or took their own life.|Rev 17:10|Rev 17:10|beasts:heads
n|These are the five who had fallen. Each was murdered or committed suicide.|Rev 17:10.1
h|Julius Caesar was stabbed by senators on March 15, 44 BC.
h|Tiberius died in AD 37. Some Romans wrote that he was smothered with a pillow. Others say he died of illness.
h|Caligula was killed by his own guards in AD 41.
h|Claudius died in AD 54, most likely poisoned by his wife Agrippina.
h|Nero killed himself in AD 68, when Rome turned against him.
h|Augustus is not among them. He died of illness in AD 14, not by violence.
# one|One is: Domitian|About AD 90|While John is writing on Patmos, Domitian is Caesar. He is the sixth. He too will be murdered.|Rev 17:10; Rev 1:9|Rev 1:9|beasts:heads
n|Domitian is the one who is, the sixth.|Rev 17:10.1
h|Domitian was stabbed in his palace in September, AD 96.
l|Rome had twelve Caesars, but only six of them are counted here.|revelation/52
@ now
# gap|A gap no one saw|The church age|After the sixty-ninth week the clock stops. The church age lies here, and Daniel was not told about it. We live in it now.|Dan 9:26-27; Eph 3:3-6; Act 1:6-7|Eph 3:5-6|
n|Between week 69 and week 70 is a gap. Its length is not known. It is the age of the church.|Dan 9:25.1
v|That Gentiles and Jews would be one Body was a mystery, hidden in other generations.|Eph 3:3-6
v|The disciples asked if the kingdom would come at once. The Lord said it was not for them to know the times.|Act 1:6-7
# throne|The Lamb is on the throne|Since His ascension|Christ has died, risen and ascended. He alone is worthy to open the scroll of what God will do.|Rev 4:1-5; Rev 5:1-10|Rev 5:5-7
v|John hears of a Lion. He turns to look, and sees a Lamb, standing as if slain.|Rev 5:5-6
n|To the enemy He is a Lion. To us He is a Lamb. He won the battle, and He redeemed us.|Rev 5:6.1
n|The scroll is the new covenant, the great title deed of the universe, enacted with the blood of the Lamb.|Rev 5:1.1
n|The scroll has seven seals. The whole book of Revelation is the opening of those seals.|Rev 5:1.2
v|Satan still accuses the saints before God, and he rules in the air. The church is on the earth.|Rev 12:10; Eph 2:2
l|From this scene in heaven everything in Revelation goes out.|revelation/18
# seal1|A white horse: the gospel|Seal 1|It has been running since Christ ascended. The battle is already won.|Rev 6:1-2|Rev 6:2
n|White stands for what is clean, pure and just. This horse is the preaching of the gospel.|Rev 6:2.1
n|The four riders are not persons. They are the gospel, war, famine and death, like a race with four horses.|Rev 6:2.2
n|A bow without an arrow: the arrow has been shot, the enemy is beaten, and now peace is preached.|Rev 6:2.3
l|The gospel goes first, and it goes out conquering.|revelation/19
# seal2|A red horse: war|Seal 2|Peace is taken from the earth. The rider is given a great sword.|Rev 6:3-4; Mat 24:6-7|Rev 6:4
n|Red is the color of blood. The horse is the raging of war.|Rev 6:4.2
v|The Lord said it plainly: wars and rumors of wars, nation against nation.|Mat 24:6-7
l|War has run beside the gospel through the whole church age.|revelation/19
# seal3|A black horse: famine|Seal 3|Food is weighed out and costly. The rider holds a balance in his hand.|Rev 6:5-6; Mat 24:7|Rev 6:5-6
n|Black is the color of the face of hungry people.|Rev 6:5.1
n|A balance is for weighing precious things. Here it weighs food, because food is scarce.|Rev 6:5.2
v|A quart of wheat costs a denarius, a whole day’s pay.|Rev 6:6; Mat 20:2
l|Famine follows war. Oil and wine are for pleasure, and in a famine they become precious.|revelation/19
# seal4|A pale horse: death|Seal 4|The rider’s name is Death, and Hades follows close behind him.|Rev 6:7-8|Rev 6:8
n|Pale, or pale green, is the color of the face of someone dying of plague.|Rev 6:8.1
n|Hades comes after death to receive those whom death kills.|Rev 6:8.2
v|They kill with sword, famine, death and the wild beasts of the earth.|Rev 6:8
l|The gospel, war, famine and death have marked history for twenty centuries.|revelation/19
# horses|Four horses run together|From His ascension to the end|The gospel rides first. War, famine and death run beside it through the whole age.|Rev 6:1-8; Mat 24:14|Mat 24:14
n|These four began to run right after Christ ascended, and they run until He comes back.|Rev 6:2.2
v|The gospel of the kingdom is preached to the whole earth, and then the end will come.|Mat 24:14
l|The gospel is meant to reach the whole earth, while wars, shortages and death fill the same years.|revelation/19
# hades|Where the dead are today|Until each one’s resurrection|Hades has two parts. The saved rest in Paradise, the lost are in torment, and no one can cross the chasm.|Luk 16:19-31; Luk 23:43; Act 2:27; Mat 12:40|Luk 16:25-26
n|The chasm cuts Hades in two. There is no bridge, yet they can see and speak across it.|Luk 16:26.1
n|The Lord went to the pleasant part after He died, and stayed until He rose. The saved who have died are resting there.|2Co 12:4.1
v|He was three days and three nights in the heart of the earth.|Mat 12:40; Act 2:27
n|Hades is where the souls of the dead are kept. The Old Testament calls it Sheol.|Mat 11:23.1
n|Hades is like a jail for a time. The lake of fire is the prison forever.|Rev 6:8.2
v|Tartarus is a different place: gloomy pits where angels who sinned are kept.|2Pe 2:4; Jud 1:6
n|After His death in the flesh, and before He rose, the Lord went in His Spirit to the angels who fell in Noah’s day and are held in Tartarus.|1Pe 3:18.3; 1Pe 3:19.3
v|He went and proclaimed to the spirits in prison.|1Pe 3:19
n|It was not the good news. He proclaimed God’s victory: through His death God destroyed Satan and his power of darkness.|1Pe 3:19.2
n|The footnote says He went probably to the abyss, and the abyss here points to Hades, the lower parts of the earth. The fallen angels wait there for the judgment of the great day, probably the great white throne.|1Pe 3:19.3; Rom 10:7.1; 2Pe 2:4.4
l|The rich man and Lazarus is not only a story. It shows how things are.|luke/37
# souls|The martyrs cry out|Seal 5, near the end of the age|They ask how long it will be, and are told to rest a little while.|Rev 6:9-11|Rev 6:9-11
n|These are the martyrs from the first century until near the end of the age.|Rev 6:9.1
n|The altar stood in the outer court, which is a picture of the earth. So under the altar is under the earth: Paradise.|Rev 6:9.2
n|They are told to wait a little while. So this cry comes near the end.|Rev 6:10.1
v|Each one is given a white robe.|Rev 6:11
l|God answers their cry with the next seal.|revelation/20
@ ten
# crowns|Ten kings at the same time|At the very end|These ten have not received a kingdom yet. They receive authority as kings for one hour, together with the beast.|Rev 17:12; Dan 7:24; Rev 13:1|Rev 17:12|beasts:toes
n|The ten horns are ten kings, raised up in the revived Roman Empire before the great tribulation.|Rev 17:12.1; Rev 13:1.3
l|They come up suddenly. Before that, no one will know who they are. One view says they are the European Common Market, but that may not be right.|revelation/52
# where|Where are the ten kingdoms?|The old Roman world|The ten horns grow on the fourth beast, which is Rome. So look at the lands Rome once held, all around the Mediterranean Sea.|Dan 7:23-24; Luk 2:1; Rev 17:12|Dan 7:23-24|map
v|The ten horns are ten kings who rise out of this fourth kingdom.|Dan 7:23-24
v|When Jesus was born, the decree of Caesar Augustus reached the whole inhabited earth.|Luk 2:1
l|Rome held Gaul, Spain, Britain and Italy in the west. In the east it held Macedonia, Greece, Asia Minor, Syria, Judea and Egypt. North Africa belonged to it too.|revelation/40; revelation/50
l|Antichrist’s rule covers Europe, Asia Minor, Palestine and North Africa. Greece will be one of the ten. Russia, China, India and the United States are not under him.|revelation/48; revelation/41
o|The Bible gives no list of ten countries. Any list you hear is a guess.
# eleventh|A small horn comes up among them|Daniel 7:8|Another king rises among the ten, or after them. He starts small. He has eyes like a man’s eyes and a mouth that speaks great things.|Dan 7:8; Dan 7:20; Dan 7:24|Dan 7:8|beasts:toes
l|He buds out of one of the ten horns.|revelation/40
v|Daniel 7:8 says the small horn came up among them. Daniel 7:24 says another will arise after them.|Dan 7:8; Dan 7:24
o|So he may be an eleventh king who comes after the ten, or one of the ten who grows out of the others. The Bible and the Life-study leave it open, and either way three of the ten fall before him.
# three|Three kings go down|Daniel 7:8, 24|Three of the first horns are pulled out by the roots in front of him. He becomes greater than all the others.|Dan 7:8; Dan 7:20; Dan 7:24|Dan 7:20|beasts:toes
o|The Bible does not say which three they are, or exactly when. Later Revelation still speaks of ten kings, and it does not explain how the three are replaced.
o|Seven kings staying does not make him the eighth. The eighth in Revelation 17 is about the seven Caesars, not about these horns.
# both|Probably Greek, on Rome’s throne|One man, two sides|In Daniel 8 he comes out of the Greek kingdom, so probably Greece. In Daniel 7 he rides the fourth beast, which is Rome.|Dan 7:7-8; Dan 8:9; Dan 9:26-27; Rev 17:9-11; Rev 17:18|Dan 7:8; Dan 8:9|beasts:sea
v|The people of the prince who will come destroy the city and the sanctuary.|Dan 9:26
n|That was the Roman army under Titus in AD 70. Titus is a picture of Antichrist too, so there is a Greek picture and a Roman one.|Dan 9:26.2; Dan 9:27.1
n|He is the last of the seven Caesars, and the city of Rome will be the center of his rule.|Rev 17:10.1; Rev 17:18.1
h|The two worlds had already grown together. Rome took over Greece in 146 BC, but the east went on speaking Greek. Even the New Testament was written in Greek.
h|Antiochus himself lived in both. He was a Greek king who had spent years in Rome as a hostage before he took the throne in 175 BC.
n|The small horn is the man himself, not a separate country.|Dan 7:8.1; Dan 7:8.2
n|The beast of Revelation 13:1 is the fourth beast of Daniel 7:7, and he is Antichrist. In Revelation 9:11 he is the king of the locusts.|Rev 13:1.1
n|He comes up out of the sea, from one of the nations around the Mediterranean. Greece and Rome both lie on it.|Rev 13:1.2
o|The verses do not say how a man of Greek blood comes to rule from Rome.
# character|What kind of man he is|Seven traits|Smart, well spoken and impressive. He can please every side, but he is deceitful, he magnifies himself, and he honors only force.|Dan 7:8; Dan 7:20; Dan 7:25; Dan 8:23-25; Dan 11:36-39; 2Th 2:3-4|Dan 11:36-37|beasts:toes
v|Eyes: he sees sharply into things.|Dan 7:8
v|A mouth: he speaks great things against the Most High.|Dan 7:8; Dan 7:25; Rev 13:5-6
v|An appearance greater than his companions.|Dan 7:20
v|He is skilled in ambiguities and deceit. He can speak so that each side hears what it wants.|Dan 8:23; Dan 8:25
v|He magnifies himself above every god, and has no regard for the desire of women.|Dan 11:36-37
v|He honors the god of fortresses. That is war and force.|Dan 11:38-39
v|He intends to change the times and the law.|Dan 7:25
l|Intelligent, eloquent, imposing, and moved by a power that is not his own.|revelation/40; revelation/42
# restrain|Something holds him back|2 Thessalonians 2|The man of lawlessness will be revealed only in his own time. Until then, someone and something restrain him.|2Th 2:3; 2Th 2:6-8|2Th 2:6-8|
n|He is the man of lawlessness, the son of perdition.|2Th 2:3.3
n|Some power hinders him from being revealed. His lawlessness is already working in the world, in a hidden way.|2Th 2:6.1; 2Th 2:7.1
o|The footnote does not name this power.
v|The Lord Jesus will slay him by the breath of His mouth.|2Th 2:8
@ first
# seventh|One has not yet come|The first 3½ years|The seventh Caesar is Antichrist. When he comes he remains only a little while, and then he is killed.|Rev 17:10; Dan 9:27|Rev 17:10|beasts:heads
n|He is the seventh. He stays a short while and is then slain.|Rev 17:10.1; Rev 17:11.1
l|As the seventh he makes the covenant and seems to be a friend of Israel. As the eighth he breaks it.|revelation/43
# covenant|The last week begins|7 years|Antichrist makes a firm covenant with Israel for seven years. The clock starts again.|Dan 9:27; Dan 9:26; Rev 17:12-13; Dan 7:24|Dan 9:27|
n|The prince who is to come makes the covenant at the beginning of the last seven years.|Dan 9:27.1
n|The temple of God will be built again in Jerusalem before the Lord comes back.|2Th 2:4.2
o|No verse gives the date. The covenant is the sign that the last seven years have begun.
n|He leads the ten kings, signs a peace with Israel, and after half of the seven years he breaks it.|Rev 11:2.4
n|The ten kings belong to the Roman Empire, brought back again.|Rev 17:12.1
l|This is the last of Daniel’s seventy weeks, a week of seven years.|daniel/16
v|When they say, Peace and security, then sudden destruction comes upon them, just as birth pangs to a woman with child.|1Th 5:3
n|This sudden destruction is the result of men’s intense rebellion against God under Satan’s instigation near the time of the Lord’s coming.|1Th 5:3.1
# dragon|A great red dragon|Revelation 12:3-4|Before the beast comes up, John sees who stands behind him. The dragon is Satan, and he waits to devour a child.|Rev 12:1-6; Rev 12:9|Rev 12:3-4|beasts:dragon
v|John tells us plainly who he is: the ancient serpent, called the Devil and Satan.|Rev 12:9
n|The woman is all of God’s people on earth. The sun is God’s people in the New Testament age, the moon is God’s people in the Old Testament, and the twelve stars are the patriarchs, who lived before the law.|Rev 12:1.1
n|The child is the stronger part of God’s people, the overcomers, who will shepherd the nations with an iron rod.|Rev 12:2.1; Rev 12:5.2
n|The seven crowns are the glory of the seven Caesars, who claimed to be God.|Rev 12:3.3
# manchild|First rapture: the man-child|Before the last 3½ years. No one knows the day.|Overcomers who have died are raised and caught up to the throne of God. The world does not see it.|Rev 12:5; Rev 12:10-11; Rev 2:26-27|Rev 12:5
n|In this picture, being born means being raised from the dead. They had been faithful even to death.|Rev 12:5.1
n|The man-child is the stronger part of God’s people, the overcomers. They will shepherd the nations with an iron rod.|Rev 12:5.2
n|They go to the throne, not only to the air, and they go before the 1,260 days begin.|Rev 12:5.3
v|They overcame Satan by the blood of the Lamb, by the word of their testimony, and by not loving their lives.|Rev 12:11
l|The man-child is made of overcomers from all the ages.|revelation/36
o|The Bible does not say whether the first rapture comes before or after the covenant. It only places it before the last 3½ years.
o|Whether the man-child and the firstfruits are taken at the same moment is not told.
n|The out-resurrection is an extra, outstanding portion of the resurrection, a prize for the overcoming saints. All who died in Christ share in the resurrection at His coming, but the overcomers enjoy this extra portion.|Php 3:11.2
# thief|He comes as a thief|Before the last 3½ years. No one knows the day.|Two are side by side. One is taken and one is left. The living overcomers, ripe early, are the firstfruits.|Mat 24:40-44; Rev 14:1-5; Rev 3:10; Luk 21:36|Mat 24:40-42
n|One is taken: this is being caught up before the great tribulation.|Mat 24:40.4
n|A thief comes without telling, and he takes what is precious.|Mat 24:43.2
n|Firstfruits are what ripens first, so they are cut before the harvest.|Rev 14:4.2
n|The 144,000 is a real number, and it is also a picture of what is complete.|Rev 14:1.2
n|The Lord promises to keep them out of the hour of trial, not only out of the trial.|Rev 3:10.2
v|They stand with the Lamb on Mount Zion. This is the one in the heavens, not the hill in Jerusalem.|Rev 14:1; Heb 12:22
l|The firstfruit are those who ripen early, and they are taken to the heavens.|revelation/46
o|No one can date this. The Lord only says to watch and be ready.|Mat 24:36; Mat 24:42
v|Two men will be in the field; one will be taken and the other left. Two women will be grinding together; one will be taken and the other left.|Luk 17:35-36
n|The rapture of the overcoming believers is secret and unexpected, at night for those asleep and in the daytime for those working. They are chosen because they have overcome the stupefying effect of the age.|Luk 17:34.1
n|Those taken do not preserve their soul-life by loving the worldly things of this age.|Luk 17:34.2
@ trump
# shaken|Earth and sky are shaken|Seal 6, the opening of the 3½ years|The sun turns black, the moon like blood, and people hide in the rocks.|Rev 6:12-17; Jol 2:30-31; Luk 21:25-26|Rev 6:12-14
n|This is God’s answer to the cry of the martyrs, and a warning to everyone living on the earth.|Rev 6:12.1
n|There will be two such shakings: this one at the beginning of the great tribulation, and another after it.|Rev 6:12.2
v|Kings, great men, slaves and free men all hide and say to the mountains: Fall on us.|Rev 6:15-17
l|This is the beginning of the supernatural calamities.|revelation/20
o|The sources differ on where the great tribulation starts. The footnote on Matthew 24:3 begins it with the sixth seal and the first four trumpets. The footnote on Rev 9:12 and the Life-study of Revelation 24 begin it at the fifth trumpet, the first woe. The page follows the first.|
# sealed|Israelites are sealed|Before the trumpets sound|God puts His mark on 144,000 from the tribes of Israel, to keep them through what is coming.|Rev 7:1-8; Rev 9:4|Rev 7:3-4
n|Before the earth, the sea and the trees are hurt, God seals the Israelites He will keep.|Rev 7:1.3
n|They keep the commandments of God during the great tribulation.|Rev 7:4.1
n|Joseph and Manasseh count as two tribes, so Joseph keeps the double portion of the birthright. Dan is left out here because of idolatry, yet Dan is still counted in the millennium (Ezekiel 48:1).|Rev 7:6.1
v|Later the locusts may not touch anyone who has the seal of God.|Rev 9:4
v|These come from the tribes of Israel on the earth. The 144,000 on Mount Zion were purchased from among men. They are two groups.|Rev 7:4; Rev 14:3-4
l|The four winds are held back. God takes care of His people before He judges the earth.|revelation/21
# silence|Silence, then seven trumpets|Seal 7|Quiet for half an hour. This seal holds the seven trumpets.|Rev 8:1-6|Rev 8:1-2
n|Heaven is silent because the age is about to change, from God’s patience to God’s wrath.|Rev 8:1.1
n|The seven trumpets are inside the seventh seal. The seals are opened secretly. The trumpets are sounded openly.|Rev 8:2.1
v|Seven angels stand before God, and seven trumpets are given to them.|Rev 8:2
v|The prayers of the saints go up with incense, and then fire from the altar is thrown to the earth.|Rev 8:3-5
n|The first four trumpets are one group. They strike a third of the land, the sea, the rivers and the lights.|Rev 8:12.1
v|The last three are called woes, and they strike the people themselves.|Rev 8:13; Rev 9:4-6
l|The seven trumpets are the content of the seventh seal.|revelation/23
# trumpet1|A third of the land burned|Trumpet 1|Hail and fire mixed with blood fall on the earth. A third of the trees and all the green grass burn up.|Rev 8:7; Exo 9:23-25|Rev 8:7
v|The same thing once came on Egypt: hail, with fire flashing in it.|Exo 9:23-25
n|This third is probably the most evil parts of the earth.|Rev 8:7.1
n|The first four trumpets are one group, as the first four seals were.|Rev 8:12.1
l|The first four trumpets are not yet the direct judgment on people.|revelation/23
# trumpet2|A third of the sea turned to blood|Trumpet 2|Something like a burning mountain falls. Sea creatures and ships are lost.|Rev 8:8-9|Rev 8:8-9
n|This is probably the sea beside the lands that do evil against God.|Rev 8:8.1
v|A third of the creatures in the sea die, and a third of the ships are destroyed.|Rev 8:9
l|First the land, and now the sea.|revelation/23
# trumpet3|A third of the rivers made bitter|Trumpet 3|A star called Wormwood falls, burning like a torch. Many die from the bitter water.|Rev 8:10-11|Rev 8:10-11
n|People who oppose God still drink the water He made. Now part of it is spoiled.|Rev 8:11.2
v|Wormwood is a very bitter plant. In the prophets it stands for God’s judgment.|Jer 9:15; Rev 8:11
l|Land, sea, and now the rivers and springs.|revelation/23
# trumpet4|A third of the lights darkened|Trumpet 4|Sun, moon and stars lose a third of their light. Then an eagle cries: Woe, woe, woe!|Rev 8:12-13; Exo 10:21-23|Rev 8:12-13
v|Egypt once had three days of darkness.|Exo 10:21-23
n|The first four trumpets touch land, sea, rivers and sky, as some of the plagues did in Egypt.|Rev 8:12.1
n|This is probably the light that shines on the evil parts of the earth.|Rev 8:12.2
v|Three woes are still to come: the last three trumpets.|Rev 8:13
l|This closes the first group of four.|revelation/23
# cast|Satan is thrown down|Trumpet 5, with 3½ years left|The man-child is caught up to God. Michael fights the dragon, and Satan is thrown to the earth. He is angry, because his time is short.|Rev 12:5; Rev 12:7-12|Rev 12:9|
n|The overcomers who are caught up bring on this war. Satan loses his place in heaven.|Rev 12:5.3; Rev 12:7.1; Rev 12:9.1
v|The overcomers had already defeated him on the earth, by the blood of the Lamb, by the word of their testimony, and by not loving their lives.|Rev 12:10-11
n|His short time is the 3½ years of the great tribulation.|Rev 12:12.3
l|When the overcomers reach heaven, there is no more room there for him.|revelation/38
o|The footnotes tie this war to the man-child’s arrival, and Satan’s fall to the fifth trumpet. The two are close together at the start of the 3½ years.
# key|Locusts from the abyss|Trumpet 5, the first woe · 5 months|Satan has fallen to the earth. He is given the key and opens the abyss.|Rev 9:1-12|Rev 9:1-2|
n|The fallen star is Satan, cast down from heaven.|Rev 9:1.1
n|Smoke and locusts come out. The locusts are possessed by demons.|Rev 9:3.1
n|The angel of the abyss, their king, is the beast, Antichrist.|Rev 9:11.1
v|His name is Abaddon in Hebrew and Apollyon in Greek.|Rev 9:11
v|The key is given to him. God is still the One who allows it.|Rev 9:1; Rev 20:1
v|They torment people for five months, but they may not kill, and they may not touch anyone with the seal of God.|Rev 9:4-6
n|The abyss is where the demons are kept.|Rev 9:1.2
n|This is the first of the three woes. Satan falls from heaven, Antichrist comes up from the abyss, and the two work together.|Rev 9:12.1
l|These are not normal locusts.|revelation/24
@ man
# sand|The dragon stands by the sea|Revelation 12:18 and 13:1|He stands on the sand of the sea and waits for his man. The beast comes up out of the sea.|Rev 12:18; Rev 13:1; Dan 7:3; Luk 8:31|Rev 13:1|beasts:sea
n|His spirit comes up from the abyss. That is why Revelation says both: out of the sea, and out of the abyss.|Rev 13:1.2; Rev 17:8.1
n|The sea and the abyss are not the same place, but they are linked. The sea may be the mouth of the abyss.|Rev 13:1.2
v|The abyss is where the demons were afraid to be sent.|Luk 8:31; Rom 10:7
# looks|What he looks like|Revelation 13:2|A leopard’s body, a bear’s feet and a lion’s mouth. Greece, Persia and Babylon all come together in him.|Rev 13:1-2; Dan 7:4-7|Rev 13:2|beasts:sea
n|All the beasts of Daniel 7 are summed up in this one.|Rev 13:2.1
v|Daniel saw them in order: lion, bear, leopard. John looks back, and sees leopard, bear, lion.|Dan 7:4-6; Rev 13:2
v|Seven heads, ten horns, and ten crowns on the horns.|Rev 13:1
# deal|He takes what Jesus refused|Revelation 13:2|Satan once offered the Lord all the kingdoms of the world. He said no. Antichrist says yes, and receives power, a throne and great authority.|Rev 13:2; Mat 4:8-10; Luk 4:5-8|Mat 4:8-10|beasts:dragon
l|What the Lord refused in the wilderness, Antichrist will accept.|revelation/43
v|So Daniel could say: mighty, but not by his own power.|Dan 8:24
# wound|He receives a death stroke|The middle of the seven years|One of his heads is slain to death. The seventh Caesar is killed, as the others were.|Rev 13:3; Rev 13:14; Rev 17:8|Rev 13:3|
n|This head is the seventh Caesar, who is slain.|Rev 13:3.1
v|Revelation 13:14 says it was the stroke of a sword.|Rev 13:14
l|He will probably be slain near the middle of the last seven years.|revelation/43
# spirit|A spirit comes up from the abyss|Revelation 17:8|The spirit of Nero, the fifth Caesar, comes up and enters the body of the seventh. He lives again, and the whole world is amazed.|Rev 17:8; Rev 13:3-4; Rev 11:7|Rev 17:8|beasts:heads
n|The beast was, and is not, and will come up out of the abyss. This is Nero’s spirit, which has been kept there.|Rev 17:8.1; Rev 13:3.1
v|People ask: Who is like the beast?|Rev 13:4
# eighth|He is the eighth, out of the seven|The last 3½ years|The body is the seventh. The spirit is the fifth, Nero. Together he is the eighth, and he is still out of the seven.|Rev 17:11; Rev 13:5|Rev 17:11|beasts:heads
v|He goes to destruction.|Rev 17:11
# mind|The ten have one mind|Revelation 17:13, 17|They agree together and hand their power and authority to the beast. God puts it into their hearts, until His words are fulfilled.|Rev 17:12-13; Rev 17:17|Rev 17:13|beasts:toes
v|One mind, one purpose, and one man over them all.|Rev 17:13; Rev 17:17
n|It is of God that they destroy the apostate church. God uses them to judge her.|Rev 17:17.1
l|It may be only after he is killed and lives again that all ten give him everything.|revelation/43
# middle|He breaks it in the middle|3½ years and 3½ years|He stops the sacrifice and puts an abomination in the holy place. The last half is the great tribulation.|Dan 9:27; Mat 24:15; Mat 24:21; Rev 11:2; Rev 13:5; Rev 13:1-8; Rev 17:8-11; 2Th 2:3-4|Mat 24:15|
v|One length of time, told in four ways: half a week; a time, times and half a time; forty-two months; 1,260 days.|Dan 9:27; Dan 7:25; Rev 13:5; Rev 12:6
n|The abomination is the idol, the image of Antichrist, set up in the temple.|Mat 24:15.2
n|Daniel 12 adds 30 days to cleanse the temple, and then 45 more before the full blessing.|Dan 12:11.2; Dan 12:12.1
n|He speaks against God, fights the saints and ruins the holy city for forty-two months.|Rev 13:5.1
l|Now he shows who he is. He seemed to be a friend of Israel, and now he breaks his word.|revelation/43
l|The fourth beast was first the old Roman Empire with its Caesars. In the end it is the coming Antichrist.|revelation/40
# sits|He sits in the temple as God|The middle of the seven years|He stops all other worship, takes the seat in God’s temple, and says that he is God.|2Th 2:4; Dan 11:36; Dan 9:27; Mat 24:15|2Th 2:4|
n|He opposes God and exalts himself above everything that is worshipped.|2Th 2:4.1
n|The temple is the one built again in Jerusalem.|2Th 2:4.2
v|This is the sign the Lord gave: when you see it, flee.|Mat 24:15-18
# prophet|A second beast helps him|Revelation 13:11-15|The false prophet looks like a lamb and speaks like a dragon. He makes fire come down, and he gives breath to the image.|Rev 13:11-15; Rev 16:13; Rev 19:20|Rev 13:11-12|beasts:land
v|Dragon, beast and false prophet: three who work as one, against the Triune God.|Rev 16:13
n|This second beast is the false prophet.|Rev 13:11.1
n|He comes up out of the earth. The earth here means the nation of Israel, so he will come out of the Jews. The footnote says this may be Judas Iscariot.|Rev 13:11.2
n|Satanic power gives him great signs, like calling down fire as Elijah did. It will be hard to tell the real prophets from him.|Rev 13:13.1
n|The last idol is made to speak like a living image, a marvelous sign that makes people worship it.|Rev 13:15.2
# mark|No mark, no buying or selling|Through the 42 months|Everyone, small and great, must take a mark on the right hand or the forehead. Without it no one can buy or sell.|Rev 13:11-18; Rev 14:9-12; Mat 24:15|Rev 13:16-17|
v|The mark is the name of the beast or the number of his name.|Rev 13:17
v|God warns everyone not to take it.|Rev 14:9-11
v|Those who refuse the mark overcome him.|Rev 15:2; Rev 20:4
n|Believers are still on the earth during this time. They are the rest of the woman’s seed: the Jews who keep God’s commandments, and the believers who keep the testimony of Jesus. They are not yet raptured.|Rev 13:7.1; Rev 14:12.2
n|The ones who overcome the beast and his worship are the late overcomers. They are martyred, raised and raptured to stand on the glassy sea, to reign with Christ in the millennium.|Rev 15:2.2; Rev 15:2.3
l|Unless people are marked, they will not be able to buy or sell.|revelation/44
# number|The number is 666|Revelation 13:18|In Hebrew every letter is also a number. Write Caesar Nero in Hebrew, add the letters, and you get 666.|Rev 13:18|Rev 13:18|beasts:land
n|Nero is 50, 200, 6 and 50, which makes 306. Caesar is 100, 60 and 200, which makes 360. Together they are 666.|Rev 13:18.2
# harlot|The woman on the beast|Revelation 17:1-6|A woman in purple and scarlet sits on a beast with seven heads and ten horns. She looks rich and holy, but her golden cup is full of evil.|Rev 17:1-6; Rev 17:15; Rev 17:18|Rev 17:3-4|beasts:harlot
v|She is drunk with the blood of the saints and of the witnesses of Jesus.|Rev 17:6
n|Purple stands for dignity, and scarlet is the color of the dragon and the beast.|Rev 17:4.1; Rev 17:3.3
n|She is called a mystery, because she is truly hard to see through.|Rev 17:5.1
# burn|They burn the harlot|Early in the 3½ years|Antichrist wants all worship for himself. He and the ten kings hate the false church and burn her with fire.|Rev 17:1-6; Rev 17:16; Rev 17:17; Rev 14:8|Rev 17:16|beasts:harlot
v|The same ten kings then make war with the Lamb, and the Lamb overcomes them.|Rev 17:14
n|This is religious Babylon. It falls when he ends all other worship, at the beginning of the great tribulation.|Rev 14:8.1
n|They strip her, rob her and burn her, until nothing is left.|Rev 17:16.1
n|He puts himself above all gods, so every other religion has to go.|Rev 14:8.1
l|This happens after the firstfruits are taken, and before the harvest.|revelation/47
l|She has holy things, but she has mixed unclean things into them.|revelation/51
@ half
# woman|The woman is kept|1,260 days|Satan chases God’s people. God carries them to the wilderness on eagle’s wings and feeds them there.|Rev 12:6; Rev 12:13-17|Rev 12:14
n|After the man-child is caught up, the woman is still on the earth. God has a place ready to feed her.|Rev 12:6.1
n|The great eagle is God. He once carried Israel out of Egypt in the same way.|Rev 12:14.1
v|The serpent sends a flood after her, but the earth opens its mouth and swallows it.|Rev 12:15-16
n|The water is the armies Satan sends to destroy God’s people. The earth opens, as in Numbers 16, and swallows them.|Rev 12:15.1; Rev 12:16.1
v|Then he fights the rest: those who keep God’s commandments and those who have the testimony of Jesus.|Rev 12:17
n|The first are Israelites, and the second are believers who are still on the earth.|Rev 12:17.1
l|The woman is all God’s people. Here it is the part still on the earth.|revelation/37
# saints|He makes war with the saints|42 months|He wears out the saints for three and a half years, and he is allowed to kill them. Those who refuse him are the ones who overcome.|Dan 7:21; Dan 7:25; Rev 13:5-10; Rev 12:17; Rev 15:2|Rev 13:7|
n|Revelation 13:7 shows that some of God’s people are still on earth then.|Rev 13:7.1; Rev 12:17.1
v|They overcome him, even when he kills them.|Rev 15:2; Rev 12:11
# witness|The two witnesses|1,260 days|Moses and Elijah speak for God in Jerusalem. They are killed, and after 3½ days they stand up and rise.|Rev 11:3-12; Zec 4:11-14|Rev 11:3-4; Rev 11:11-12
n|The two witnesses are Moses and Elijah.|Rev 11:3.2
v|They are the two olive trees and the two lampstands.|Rev 11:4; Zec 4:11-14
v|They shut the sky so that it does not rain, and they turn water into blood.|Rev 11:6
v|The beast from the abyss kills them. Their bodies lie in the street, and the world sends gifts to celebrate.|Rev 11:7-10
n|The 3½ days are still inside the 1,260 days.|Rev 11:11.1
n|That they stood on their feet shows they were resurrected. Their resurrection is separate from the one in 1 Thessalonians 4:16.|Rev 11:11.3
n|They are caught up on the last day, which is also the last day of the great tribulation.|Rev 11:12.1
l|Their time is the same as the time of the great tribulation.|revelation/27
# gospel|An angel preaches to all|During the 3½ years|The eternal gospel is for every nation: fear God and worship Him. The nations will be judged by it.|Rev 14:6-7; Mat 24:14|Rev 14:6-7
n|This is not the gospel of grace, which men preach in the church age. An angel preaches this one in the air.|Rev 14:6.1
n|The living nations will be measured by it when they stand before the Lord.|Rev 14:7.2
v|Fear God and give Him glory, because the hour of His judgment has come.|Rev 14:7
l|It turns people away from following Antichrist, back to the God who made heaven and earth.|revelation/47
# late|The late overcomers|Near the end of the 3½ years|Some believers left behind refuse the beast and die for it. They rise, and sing on the glassy sea.|Rev 15:2-4; Rev 14:12-13; Rev 20:4|Rev 15:2-3
n|They go through the great tribulation and overcome the beast. They are killed, and then raised to reign with Christ.|Rev 15:2.2
n|Standing on the glassy sea shows that they have been raised and taken up, above all judgment.|Rev 15:2.3
v|They sing the song of Moses and the song of the Lamb.|Rev 15:3-4
l|This is the third group of overcomers. The man-child had died, the firstfruits were living, and these are killed for refusing the beast.|revelation/49
# army|His wars|Daniel 11:40-45|South and north attack him, and he sweeps through many lands. Egypt falls, and the Libyans and Cushites follow him.|Dan 11:40-45|Dan 11:42-43|map
v|He enters the Beautiful Land. Edom, Moab and the best of Ammon escape.|Dan 11:41
v|Egypt does not escape, and the Libyans and Cushites are at his steps.|Dan 11:42-43
v|News from the east and the north troubles him. Then he sets up his tents between the sea and the holy mountain, and there he comes to his end.|Dan 11:44-45
c|Libya is west of Egypt. Cush is the land south of Egypt, today mostly Sudan.
n|He comes to his end when Christ, the stone, comes with His bride.|Dan 11:45.2
# east|Two hundred million horsemen|Trumpet 6, the second woe · 13 months|A vast army comes from the east, and a third of mankind is killed.|Rev 9:13-21; Rev 16:12|Rev 9:15-16|
v|Four angels are let go at the Euphrates, and the horsemen ride.|Rev 9:14-16
v|The river Euphrates dries up, so that the way is ready for the kings from the rising of the sun.|Rev 16:12
n|The two hundred million horsemen join the war at Armageddon.|Rev 9:16.1
n|Their time is thirteen months, one day and one hour.|Rev 9:15.1
l|These are real horses. They come from the east, and the land with the most horses is Mongolia.|revelation/25
c|Many people say China. The Bible does not name it. It says only the east, the rising of the sun.
v|Even after this, those who are left do not turn from their idols.|Rev 9:20-21
@ day
# trumpet7|The kingdom of Christ comes|Trumpet 7, the last trumpet|The kingdom of the world becomes Christ’s. The seven bowls are inside.|Rev 11:15-19; Rev 10:7; 1Co 15:52|Rev 11:15
n|The seventh trumpet has two sides. On one side is judgment: the seven bowls, and the end of those who ruin the earth.|Rev 11:15.1
v|On the other side is joy: the dead are raised, God’s servants get their reward, and the kingdom comes.|Rev 11:15; Rev 11:18; 1Co 15:52
n|This is the last woe. It marks the end of the great tribulation.|Rev 11:14.1
v|When this trumpet sounds, the mystery of God is finished.|Rev 10:7
l|The seventh seal held the trumpets. The seventh trumpet holds the bowls.|revelation/28
# cloud|He comes on the clouds|At the end of the 3½ years|Until now He came secretly, wrapped in a cloud. Now He sits on the cloud, and every eye will see Him.|Rev 10:1; Rev 14:14; Mat 24:29-31; Rev 1:7|Mat 24:30; Rev 1:7
n|Clothed with a cloud means He is coming secretly. On the cloud means He is coming openly.|Rev 10:1.2
n|Now His coming is made public in the air.|Rev 14:14.1
n|All the tribes of the land will see Him. This is the open side of His coming.|Mat 24:30.4
l|His coming is secret from the first seal to the sixth trumpet. Then every tribe of the earth sees Him.|revelation/26
# harvest|The harvest is caught up|In a moment, at the last trumpet|The dead in Christ rise first. The living believers are changed, and together they meet Him in the air.|1Th 4:15-17; 1Co 15:51-52; Rev 14:14-16; Rev 11:15|1Th 4:16-17
n|Caught up means snatched away quickly, with a power no one can resist.|1Th 4:17.1
n|This is most of the believers. The hard years have helped them to ripen.|Rev 14:15.1
n|It comes after Antichrist has forced people to worship him, so these believers have been through the great tribulation.|Rev 14:16.2
v|We will all be changed in a moment, in the twinkling of an eye, at the last trumpet.|1Co 15:51-52
n|The last trumpet is the seventh one.|Rev 11:15.1
l|Firstfruits come before the harvest, and gleanings after it. So the raptures come in steps, as the crop ripens.|revelation/48
# bema|The judgment seat of Christ|When He comes, in the air|Only believers stand here. It is not about being saved. It is about reward or loss for how each one lived.|2Co 5:10; Rom 14:10; 1Co 3:12-15; Rev 11:18; Mat 25:19|2Co 5:10; 1Co 3:13-15
n|It is not about eternal salvation. It is about the reward in the coming kingdom.|2Co 5:10.2
v|Good work is gold, silver and precious stones. Poor work is wood, grass and stubble, and it burns. Yet the person is saved.|1Co 3:12-15
n|This is not the great white throne. That one comes a thousand years later, for the dead who did not believe.|Rom 14:10.1
n|Here the Lord decides who is rewarded and who still needs discipline.|Rev 11:18.3
n|The judging of the dead in Revelation 11:18 is not the great white throne. At the close of this age, before the millennium, the dead are judged as to who shares in the resurrection of life now and who is left for the resurrection of condemnation after the millennium.|Rev 11:18.2
n|It takes place after the believers have been caught up.|Rev 22:12.2
v|The faithful hear: Enter into the joy of your master.|Mat 25:21
n|He judges the believers at His judgment seat in the air. Only after that does He judge the living nations on the earth.|Mat 25:32.1
n|Even the servant who gained nothing comes to the judgment seat in the air. That shows he was saved and raptured.|Mat 25:24.1
l|The judgment seat comes after the resurrection and rapture. It decides who among the saved is worthy of a reward and who needs more discipline.|revelation/28
o|This, the wedding, the bowls and the battle all belong to one last day. The footnote gives the order of the first events: the rapture, the judgment seat, the wedding, then His coming and Armageddon at the sixth bowl. How the seven bowls line up inside that day is not told.
n|There are two sections of God’s salvation. Redemption by Christ’s death is accomplished. The saving by His life is a daily matter, unto glorification.|Rom 5:10.2; Rom 5:10.3
v|Do you not know that those who run on a racecourse all run, but one receives the prize? Run in this way, that you may lay hold.|1Co 9:24
n|The incorruptible crown is a reward in addition to salvation. Salvation is settled once for all, but whether we are rewarded depends on how we run the race.|1Co 9:25.1
n|Paul was alert not to be disapproved at the judgment seat and found unworthy of the reward of the coming kingdom.|1Co 9:27.5
v|The crown of righteousness, with which the Lord, the righteous Judge, will recompense in that day all who have loved His appearing.|2Ti 4:8
n|This crown is a prize in addition to salvation. It is not of grace but of righteousness through works, so the Judge is the Lord as the righteous Judge. The Lord’s appearing is a warning, an encouragement and an incentive, and we should love it.|2Ti 4:8.2; 2Ti 4:8.5
n|The prize of the upward calling is the uttermost enjoyment of Christ in the millennial kingdom, a reward to the victorious runners.|Php 3:14.3
v|For whom the Lord loves He disciplines, and He scourges every son whom He receives.|Heb 12:6
# slave|The faithful and evil slaves|Parable 1 of 3 · Matthew 24:45-51|One gives the household its food. The other says, My master delays, and beats his fellow slaves. Then the master comes.|Mat 24:45-51; Luk 12:42-48; 1Co 4:1-2|Mat 24:45-51
l|On the Mount of Olives the Lord told the church two things. In life, watch and be ready. In service, be faithful and prudent. Three parables carry these two things.|matthew/64
n|The slaves and the virgins live now, in the church age. Their stories end here, at the judgment seat and at the wedding feast.|Mat 25:19.1; Mat 25:19.3; Mat 25:10.5
v|Who is the faithful and prudent slave, whom the master has set over his household to give them food at the proper time?|Mat 24:45
n|The household is the believers, who are the church. The food is the word of God, and Christ as the life supply.|Mat 24:45.2; Mat 24:45.3
n|Faithfulness is toward the Lord, and prudence is toward the believers. Watchfulness is for being raptured, and faithfulness is for reigning in the kingdom.|Mat 24:45.1
v|Blessed is that slave whom his master, when he comes, finds so doing. He will set him over all his possessions.|Mat 24:46-47
n|This is a reward: authority to rule when the kingdom is manifested.|Mat 24:46.1; Mat 24:47.1
v|The evil slave says in his heart, My master delays. He beats his fellow slaves, and eats and drinks with the drunken.|Mat 24:48-49
n|He mistreats his fellow believers, and keeps company with people who are drunk with the things of the world.|Mat 24:49.1; Mat 24:49.2
n|Yet he is a saved believer. The Lord appointed him, he calls the Lord “my Master,” and he believes that the Lord is coming.|Mat 24:48.1
l|His trouble is not that he does not know the Lord is coming. He does not expect Him, and he does not like to live a life that is ready for Him.|matthew/63
v|The master comes on a day when he does not expect him, cuts him asunder, and appoints his portion with the hypocrites.|Mat 24:50-51
n|To be cut asunder is to be cut off from Christ in His glory and from the glory of His kingdom. It is not to perish forever. It is to be disciplined for a time.|Mat 24:51.1; Mat 24:51.2
# talents|Five talents, two, and one|Parable 2 of 3 · the church age|The master goes abroad and leaves his possessions with his slaves. Two put them to use. One digs in the earth and hides his.|Mat 25:14-18; Rom 12:6; 1Pe 4:10; Luk 19:12-13|Mat 25:14-18
v|A man about to go abroad called his own slaves and delivered to them his possessions.|Mat 25:14
n|The man is Christ, who went into the heavens. The slaves are the believers, seen from the side of service.|Mat 25:14.2; Mat 25:14.3
v|To one he gave five talents, to another two, and to another one, to each according to his own ability.|Mat 25:15
n|A talent was the largest unit of weight, worth 6,000 denarii. Here the talents are spiritual gifts, given for the Lord’s work.|Mat 25:15.1
v|A denarius was a day’s pay, so even one talent was a great sum.|Mat 20:2
l|The talents are the master’s own possessions put into our hands: the gospel, the truth, the believers and the church.|matthew/65
v|The one with five traded with them and gained five more. The one with two gained two more.|Mat 25:16-17
n|To trade is to use the gift the Lord has given. To gain as much again is to use it to the fullest, with no loss and no waste.|Mat 25:16.1; Mat 25:16.2
v|The one who had received one went off, dug in the earth, and hid his master’s money.|Mat 25:18
n|The earth is the world. To be involved with the world buries the gift, and any excuse for not using it hides it.|Mat 25:18.2; Mat 25:18.3
n|The parable looks most closely at the one with one talent. Whoever has the smallest gift can most easily neglect it.|Mat 25:18.1
# accounts|The master settles accounts|Parable 2 of 3 · the judgment seat|The five and the two hear the same words: Well done. The one who hid his talent loses it, and misses the joy of his master.|Mat 25:19-30; 2Co 5:10; 1Co 4:5; Luk 19:15-26|Mat 25:19-21; Mat 25:26-30
v|After a long time the master of those slaves came and settled accounts with them.|Mat 25:19
n|The long time is the whole church age. The settling is the Lord’s judging at His judgment seat in the air.|Mat 25:19.1; Mat 25:19.3
v|Well done, good and faithful slave. You were faithful over a few things; I will set you over many things. Enter into the joy of your master.|Mat 25:21
n|The few things are the Lord’s work in this age. The many things are responsibilities in the coming kingdom. The joy is the enjoyment of the Lord Himself, and that is the greatest reward.|Mat 25:21.1; Mat 25:21.3; Mat 25:21.4
n|The one with two hears the very same words. The reward does not depend on how large the work is, but on faithfulness in using the gift.|Mat 25:23.2
v|The third says: I was afraid, and went off and hid your talent in the earth. Behold, you have what is yours.|Mat 25:25
n|To keep the gift and not lose it is not enough. We must gain a profit by using it.|Mat 25:25.3
v|His master calls him evil and slothful. The talent is taken from him and given to the one who has ten.|Mat 25:26-28
n|He too was saved and raptured. No unsaved person can come to the judgment seat of Christ.|Mat 25:24.1
v|Cast out the useless slave into the outer darkness.|Mat 25:30
n|This part answers the evil slave of Matthew 24. Both are about faithfulness in the Lord’s work.|Mat 25:30.3
l|This is not eternal perdition. It is punishment during the coming kingdom age, for a genuine believer who was not faithful.|matthew/66
# virgins|Ten virgins take their lamps|Parable 3 of 3 · the church age|All ten have lamps that burn. Five also carry oil in their vessels. The bridegroom delays, and they all fall asleep.|Mat 25:1-5; 2Co 11:2; Pro 20:27; Mat 24:40-41|Mat 25:1-5
v|Ten virgins took their lamps and went forth to meet the bridegroom.|Mat 25:1
n|The virgins are the believers, seen from the side of life. They go out of the world to meet Christ, the Bridegroom.|Mat 25:1.3; Mat 25:1.5; Mat 25:1.6
v|The spirit of man is the lamp of Jehovah.|Pro 20:27
n|The lamp is the believer’s spirit, and the oil is the Holy Spirit. All ten have this oil, for all ten lamps are burning.|Mat 25:1.4; Mat 25:3.1; Mat 25:8.2
v|The foolish did not take oil with them. The prudent took oil in their vessels with their lamps.|Mat 25:3-4
n|The vessel is the soul. The prudent have the Spirit not only dwelling in their spirit, but also filling and saturating their soul.|Mat 25:4.1
n|The foolish are not false. In nature they are the same as the prudent. Five and five does not mean half and half. It means that every believer is responsible to be filled.|Mat 25:2.1; Mat 25:2.2
v|While the bridegroom delayed, they all became drowsy and slept.|Mat 25:5
n|To sleep here is to die. While the Lord delays His return, most of the believers fall sick and die.|Mat 25:5.1; Mat 25:5.2
n|Ten is the greater part of twelve. The ten are the many believers who die before He comes, and the two in the field or at the mill are the ones still alive.|Mat 25:1.2
# midnight|A cry at midnight|Parable 3 of 3 · the dead arise|Behold, the bridegroom! All ten arise and trim their lamps. Five lamps are going out, and no one can lend them oil.|Mat 25:6-9; 1Th 4:16; Zec 4:11-14; Rev 11:3-4|Mat 25:6-9
v|At midnight there was a cry: Behold, the bridegroom! Go forth to meet him!|Mat 25:6
n|Midnight is the darkest time of this dark age, the great tribulation at its end. The cry is the voice of the archangel.|Mat 25:6.1; Mat 25:6.2
v|Then all those virgins arose and trimmed their own lamps.|Mat 25:7
n|They arose: this is the resurrection of the dead, the one in 1 Thessalonians 4:16. To trim the lamp is to deal with our living for the Lord’s testimony. What was not perfected before we died still has to be dealt with then.|Mat 25:7.1; Mat 25:7.2
v|The foolish said: Give us some of your oil, for our lamps are going out.|Mat 25:8
n|Their lamps did burn, but there was not enough oil. They had the Spirit in them, but had not been filled with Him.|Mat 25:8.2
v|The prudent answered: Go rather to those who sell, and buy for yourselves.|Mat 25:9
n|No one can be filled with the Spirit for someone else.|Mat 25:9.1
n|To buy is to pay a price: to give up the world, deal with self, and love the Lord above all. If we do not pay it today, we will have to pay it after we are resurrected.|Mat 25:9.3
n|Those who sell oil must be the two witnesses, the two olive trees and two sons of oil of the great tribulation.|Mat 25:9.2
# door|The door is shut|Parable 3 of 3 · the wedding feast|Those who are ready go in with Him to the wedding feast. The other five come later, and the door is already shut.|Mat 25:10-13; Luk 13:25; Rev 19:9; Mat 24:42-44|Mat 25:10-13
v|While they were going away to buy, the bridegroom came. Those who were ready went in with him to the wedding feast, and the door was shut.|Mat 25:10
n|This feast is the marriage dinner of the Lamb. It is a reward for believers who were filled with the Holy Spirit before they died.|Mat 25:10.5; Mat 25:10.2
n|This is not the door of salvation. It is the door into the enjoyment of the wedding feast.|Mat 25:10.6
v|Later the rest came also, saying, Lord, lord, open to us! He answered, I do not know you.|Mat 25:11-12
n|Here “I do not know you” means that He does not approve them for the feast. They paid the price too late. They miss the reward, but they do not lose their eternal salvation.|Mat 25:12.1
v|Watch therefore, for you do not know the day nor the hour.|Mat 25:13
n|To watch and be ready is our daily exercise: always to have oil in the vessel, always to be filled with the Spirit.|Mat 25:10.3
n|The thief in Matthew 24 is about believers who are alive. The ten virgins complete it with those who have died and are raised.|Mat 25:13.1
l|The two parables belong together. For life we need the filling of the Spirit, and for service we need the gifts of the Spirit.|matthew/66
o|The notes place this rising with the resurrection at the last trumpet. The man-child, overcomers who had died, is caught up earlier. The notes on this parable do not say how the two fit together.|Mat 25:7; Rev 12:5
# wedding|The wedding of the Lamb|When He comes|The overcomers are His bride. They wear bright linen, the righteous life they lived by Christ.|Rev 19:6-9; Mat 22:1-14; Mat 25:1-13|Rev 19:7-8
n|The wedding comes after the harvest and the judgment seat, and before Antichrist is destroyed.|Rev 19:7.1
n|His wife is the church. Here she is the overcomers. After the thousand years she is all the saved.|Rev 19:7.2
n|There are two garments. The first is Christ Himself, for salvation. The second is the linen, for the wedding.|Rev 19:8.2
n|The wedding dinner is a reward. The five foolish virgins miss it, but they will share in New Jerusalem in eternity.|Rev 19:9.1
l|The ten virgins picture the believers who have died. The two in the field picture those who are living.|matthew/64
l|He is the Bridegroom at the feast, and then the fighter with His bride at His side.|revelation/54
o|The footnotes place the dinner before He comes down to fight. The Life-study also sees the feast lasting through the thousand years, and says the Bible does not fully settle it.
# outer|The outer darkness|During the kingdom age|Believers who were not faithful miss the feast. They are still saved, but they are disciplined outside the glory.|Mat 25:14-30; Mat 22:11-14; Mat 24:48-51; 1Co 3:15|Mat 25:30; 1Co 3:15
n|It is the darkness outside the bright glory of the kingdom.|Mat 8:12.2
n|To be cast out here is not to perish. It is to be kept from the joy of the kingdom.|Mat 22:13.2
v|He himself will be saved, yet so as through fire.|1Co 3:15
l|To be cast into outer darkness is not eternal perdition. It is the discipline of the defeated ones.|matthew/58
o|The Bible gives no exact length for each person.
@ bowl
# bowls|Seven bowls are poured out|A short time, at the very end|Seven angels come out of the temple with the seven last plagues. This is the third woe, and it finishes God’s anger.|Rev 15:1; Rev 15:5-8; Rev 16:1|Rev 15:1; Rev 16:1
n|The seven bowls are the third woe. They come when the seventh trumpet sounds.|Rev 15:1.1
n|A bowl has a limit. If God’s anger had no limit, the whole earth would be gone.|Rev 16:1.1
v|The trumpets struck a third. Now there is no third. Everything in the sea dies.|Rev 8:9; Rev 16:3
v|They fall on the land, the sea, the rivers, the sun, the beast’s throne, the Euphrates and the air.|Rev 16:2-17
v|Even here the Lord warns: Blessed is he who watches.|Rev 16:15
n|That warning is for the believers still left on the earth.|Rev 16:15.1
l|The harvest has already been taken. The believers still on the earth at this word are the gleanings, a small number who ripen after the harvest.|revelation/50; revelation/49
o|The footnote calls them the remaining majority, which would put the harvest after this word. The Life-study calls them the gleanings, after the harvest. This page follows the Life-study. Both agree that some believers are still on the earth then.
n|The footnote puts the seventh trumpet’s events on one last day: His coming, the wedding, Armageddon at the sixth bowl, and the bowls poured out at the same time.|Rev 19:20.1
n|The bowls are God’s wrath at full strength. Bowls 2 to 4 are worse than their trumpets, 5 and 6 are tied to theirs, and 1 and 7 aren’t compared.|Rev 16:12.1
l|The bowls are for judging the beast, his kingdom and his land.|revelation/50
# bowl1|Sores on those with the mark|Bowl 1|An evil sore breaks out on everyone who took the mark of the beast and worshipped his image.|Rev 16:2; Exo 9:9-11|Rev 16:2
n|They took the mark of the beast. So God puts a mark of His own on them.|Rev 16:2.1
v|Egypt had boils too, and even the magicians could not stand before Moses.|Exo 9:9-11
l|People marked themselves for the beast, and this mark is God’s answer.|revelation/50
# bowl2|The sea turns to blood|Bowl 2|It becomes like the blood of a dead man. Every living thing in it dies.|Rev 16:3; Exo 7:17-20|Rev 16:3
n|Every soul of life means every animal in the sea that has a soul.|Rev 16:3.1
v|At the second trumpet it was a third of the sea. Now it is all of it.|Rev 8:8-9; Rev 16:3
l|This is worse than the second trumpet.|revelation/50
# bowl3|The rivers turn to blood|Bowl 3|They poured out the blood of saints and prophets, and now they are given blood to drink.|Rev 16:4-7|Rev 16:5-7
v|The angel of the waters says: You are righteous.|Rev 16:5-6
n|Even the altar answers: true and righteous are Your judgments.|Rev 16:7.1
l|This is worse than the third trumpet. And still God’s judgments are true and right.|revelation/50
# bowl4|The sun scorches men|Bowl 4|The sun burns people with great heat. They blaspheme God, and they still do not repent.|Rev 16:8-9|Rev 16:8-9
v|At the fourth trumpet the sun was darkened. Now it is made hotter.|Rev 8:12; Rev 16:8
v|They know that God has the authority over these plagues, but they will not give Him glory.|Rev 16:9
l|This is worse than the fourth trumpet, and still they will not turn.|revelation/50
# bowl5|The kingdom of the beast goes dark|Bowl 5|The bowl falls on his throne. His whole kingdom is darkened, and men bite their tongues for pain.|Rev 16:10-11|Rev 16:10-11
n|All seven bowls are meant for the beast, his kingdom and his land.|Rev 16:10.1
v|He was given a throne by the dragon. Now it goes dark.|Rev 13:2; Rev 16:10
n|This bowl goes with the fifth trumpet. There Antichrist torments men. Here his own throne is struck.|Rev 16:12.1
l|In the pain and the dark they blaspheme God, and do not turn from their works.|revelation/50
@ war
# bowl6|The Euphrates dries up|Bowl 6|The great river is dried up, so that the way is ready for the kings from the east.|Rev 16:12-16|Rev 16:12
v|The way is open for the kings of the east.|Rev 16:12
n|This bowl goes with the sixth trumpet. Both are at the same river, the Euphrates.|Rev 16:12.1
v|God once dried up the Red Sea to save His people. Here He dries a river to bring His enemies to their judgment.|Exo 14:21; Rev 16:12
n|All of them are gathered to one place, Armageddon.|Rev 16:16.1
l|Armies from the west, the north and the east are gathered at Armageddon.|revelation/50
# frogs|Three spirits like frogs|Revelation 16:13-14|They come out of the mouths of the dragon, the beast and the false prophet, and go out to gather the kings of the whole world.|Rev 16:13-16|Rev 16:13-14|
n|Three unclean spirits work signs to bring the kings together for war.|Rev 16:13.1
v|In the middle of this the Lord says: Behold, I come as a thief. Blessed is he who watches.|Rev 16:15
n|This word is for believers who are still on the earth.|Rev 16:15.1
# gog|Gog, from the far north|Ezekiel 38:1-4|God speaks against Gog of the land of Magog, prince of Rosh, Meshech and Tubal. God puts hooks in his jaws and turns him around.|Ezk 38:1-4; Ezk 38:15; Ezk 39:1-2|Ezk 38:2-3|map
n|Gog and Magog must be Russia. Rosh, Meshech and Tubal match Russia, Moscow and Tobolsk.|Rev 20:8.1
n|This war is probably the same as Armageddon, and Gog and Magog may lead it.|Ezk 38:2.1
c|Many scholars instead place Meshech and Tubal in what is now Turkey, and do not read Rosh as Russia.
# names|Who marches with Gog|Ezekiel 38:5-6, 13|Persia, Cush and Put march with him, and Gomer and the house of Togarmah from the far north. Sheba, Dedan and Tarshish only look on and ask why.|Ezk 38:5-6; Ezk 38:13|Ezk 38:5-6|map
v|Persia, Cush, Put, Gomer and the house of Togarmah.|Ezk 38:5-6
c|Persia is Iran. Put is Libya. Cush is Sudan, south of Egypt. Gomer and Togarmah are in Turkey.
c|Sheba and Dedan are in Arabia. Tarshish is somewhere far to the west by sea.
o|The verses give the old names only. Turkey, Iran, Libya and Sudan are where old maps and many Bible students place them.
# comes|They cover the land like a cloud|Ezekiel 38:8-16|In the last years they come against Israel, a people brought back from many nations and living without walls.|Ezk 38:8-12; Ezk 38:15-16|Ezk 38:16|map
v|God Himself brings them, so that the nations may know Him.|Ezk 38:16; Ezk 38:23
v|All the nations will be gathered against Jerusalem.|Zec 14:2; Jol 3:2
l|Russia, from the far north, takes the lead against Israel.|revelation/50; revelation/55
# armies|Three armies meet in one place|Armageddon|Antichrist comes from the west, Russia from the north, and the horsemen from the east. All of them meet in the land of Israel.|Rev 16:14-16; Rev 19:19; Zec 14:2; Dan 11:44-45; Zec 14:1; Jol 3:9-14; Ezk 38:1-9|Rev 16:16|map
n|Armageddon means the mountain of Megiddo, a place of slaughter.|Rev 16:16.1; Rev 16:16.2
l|There are three groups: the west under Antichrist, the north with Russia, and the east. The American forces may not be included, and there is no hint that they will be there.|revelation/48; revelation/50
v|The army from the far north and the horsemen from the east are two different armies.|Ezk 38:15; Rev 16:12
n|Antichrist kills two thirds of the Jews in the land. One third is brought through.|Zec 14:2.1
# bowl7|“It is done”|Bowl 7|Poured into the air. The greatest earthquake ever, and the cities fall.|Rev 16:17-21|Rev 16:17-18
n|It is done: everything needed for God’s judgment is finished.|Rev 16:17.2
n|This is the same earthquake as the one at the seventh trumpet.|Rev 16:18.1
v|Islands flee, mountains are not found, and hailstones fall, as heavy as a talent.|Rev 16:20-21
v|Great Babylon is remembered before God.|Rev 16:19
n|The great city split in three is Jerusalem.|Rev 16:19.1
n|Babylon the Great here is the material Babylon, the city of Rome. The religious Babylon was destroyed at the start of the great tribulation, and this one falls right after Armageddon.|Rev 16:19.2
n|Even under the hail, people only blaspheme. They have no intention of repenting.|Rev 16:21.2
l|After these words come lightnings, voices, thunders and the earthquake.|revelation/50
# shake|God fights against them|Ezekiel 38:18-22|The earth shakes, and each man’s sword is against his brother. God rains down hail, fire and brimstone. The same things come with the seventh bowl.|Ezk 38:18-23; Rev 16:17-21; Zec 14:12-13|Ezk 38:19-22|
v|Ezekiel has a great quake, swords against brothers, hail, fire and brimstone.|Ezk 38:19-22
v|Revelation has the greatest earthquake ever, and hailstones as heavy as a talent.|Rev 16:18; Rev 16:21
# rider|Heaven opens|Revelation 19:11-16|The Lord Jesus comes on a white horse, with His army in clean white linen. He is the Word of God, King of kings and Lord of lords.|Rev 19:11-16; Rev 17:14; Zec 14:3; Rev 19:17-21; Rev 14:17-20; Isa 63:1-6; Ezk 39:1-6|Rev 19:11-14|
n|He comes to fight with Antichrist and his armies.|Rev 19:11.1
n|His army is the overcomers, who have just been at His wedding feast.|Rev 19:14.1
v|He wins by the word of His mouth. The sharp sword comes out of His mouth, and the rest are killed by it.|Rev 19:15; Rev 19:21
l|Those who had just been married to Him come with Him to fight, and Israel is set free.|revelation/55
# press|The winepress is trodden|182 miles|Blood flows for 1,600 stadia, from Bozrah in the south to Armageddon in the north.|Rev 14:18-20; Isa 63:1-6; Jol 3:9-14; Rev 19:15|Rev 14:20|map
n|1,600 stadia is about 182 miles, the distance from Bozrah to Armageddon.|Rev 14:20.3
n|The winepress is the place of the battle, the valley of Jehoshaphat.|Rev 14:19.1; Jol 3:2.1
n|The Jews are likened to the fig tree, the believers to wheat, and the wicked Gentiles to the grapevine. The grapes are ripe when they are full to the brim with sin, and their judgment has come.|Rev 14:18.2
v|He comes from Bozrah in red garments. He has trodden the winepress alone.|Isa 63:1-3
# birds|The supper for the birds|Ezekiel 39 and Revelation 19|God calls the birds to eat what is left of the armies. Israel burns the weapons for seven years and buries the dead for seven months.|Rev 19:17-21; Ezk 39:4-6; Ezk 39:9-16; Ezk 39:17-20|Ezk 39:17-18|
v|Both chapters call the birds to the same kind of feast.|Ezk 39:17-20; Rev 19:17-18
v|The burial place is called the valley of Hamon-gog.|Ezk 39:11-12
n|This is one reason to read Ezekiel 38 and 39 and Armageddon as one war.|Ezk 38:2.1
# lake|The beast and the false prophet|Revelation 19:20|Both are seized and thrown alive into the lake of fire. He is broken without human hands, just as Daniel said.|Rev 19:19-20; Dan 7:11; Dan 7:26; Dan 8:25; Dan 11:45; 2Th 2:8|Rev 19:20|
v|He comes to his end, and no one helps him.|Dan 11:45
v|He is broken without hands.|Dan 8:25
v|The Lord slays him by the breath of His mouth.|2Th 2:8
n|They are the first two in the lake of fire.|Rev 19:20.1
# romefall|Babylon the city falls|One hour|Rome, the material Babylon, is burned and gone in one hour. The kings and merchants weep from far away.|Rev 18:1-10; Rev 18:18-21; Rev 16:19|Rev 18:8; Rev 18:10
n|Babylon has two sides. Religious Babylon is burned at the beginning of the great tribulation. This is the city of Rome, at the end.|Rev 16:19.2; Rev 18:2.1
v|A strong angel throws a stone like a great millstone into the sea, and says that the city will be thrown down like that.|Rev 18:21
v|Heaven is told to rejoice over her.|Rev 18:20
l|The merchants who grew rich with her stand far off and mourn.|revelation/53
o|One footnote says it falls right after Armageddon. Another says perhaps in the same hour.
n|Perhaps the city and the armies are destroyed in the same hour.|Rev 18:19.2
# olives|His feet on the Mount of Olives|Zechariah 14|The mountain splits in two. Israel looks on the One whom they have pierced, and mourns, and is saved.|Zec 14:3-5; Zec 12:10; Rom 11:26; Act 1:11-12; Zec 13:8-9|Zec 14:4|
n|He comes back to the same mountain from which He went up.|Zec 14:4.1
v|All Israel will be saved.|Rom 11:26
v|The valley that opens is Israel’s way of escape.|Zec 14:4-5
v|Two thirds in the land will have died. The third that is left is refined and saved.|Zec 13:8-9
n|God pours out the Spirit of grace, and all Israel then living turns to the Lord.|Zec 12:10.1
l|He left from this mountain, and He comes back to it. Then He is King over all the earth.|zechariah/14
# nations|The sheep and the goats|After Armageddon|Christ sits on the throne of His glory in Jerusalem and judges the nations still living, by how they treated His own.|Mat 25:31-46; Jol 3:1-2|Mat 25:31-33
n|All the nations are the people still living on the earth when He comes. He judges the living before the thousand years, and the dead after it.|Mat 25:32.1
v|The sheep fed and clothed the Lord’s brothers and visited them in prison.|Mat 25:35-40
n|The brothers are the Christians and Jews who suffered under Antichrist.|Rev 14:7.2
n|The sheep become the people of the kingdom, under Christ and the overcomers.|Mat 25:34.1
n|The goats go into the lake of fire at this point, before the thousand years.|Mat 25:41.1
l|The sheep are not born again. They are restored to how man was made in the beginning.|matthew/67; revelation/58
@ king
# bound|Satan is locked in the abyss|1,000 years|An angel comes with a key and a great chain. For a thousand years Satan can deceive no one.|Rev 20:1-3|Rev 20:1-3
n|He is bound so that the earth can be cleared and the kingdom of Christ can come.|Rev 20:2.1
n|The abyss is the place where the demons are kept.|Rev 9:1.2
v|The beast and the false prophet are already in the lake of fire. Satan is kept, because God will use him once more.|Rev 19:20; Rev 20:3
l|The abyss is in the heart of the earth.|revelation/56
# cleanse|The temple is made clean|30 + 45 days|Thirty days to cleanse the temple, then forty-five more to bring back the worship. Israel is blessed.|Dan 12:11-12; Dan 8:14; Ezk 43:1-5|Dan 12:11-12
n|1,260 days plus 30 is 1,290. In those thirty days the temple is cleansed.|Dan 12:11.2
n|Plus 45 more is 1,335, the day Daniel calls blessed. The worship is fully restored.|Dan 12:12.1
v|The glory of the God of Israel comes from the east, and fills the house.|Ezk 43:1-5
l|These days follow the last 3½ years, as the kingdom begins.|daniel/17
# mountain|The stone fills the whole earth|Daniel 2 and 7|The statue is gone like chaff. The Son of Man receives the kingdom, and the saints possess it with Him.|Dan 2:35; Dan 2:44; Dan 7:13-14; Dan 7:18; Dan 7:22; Dan 7:27; Rev 11:15|Dan 7:13-14|beasts:stone
v|The kingdom of the world has become the kingdom of our Lord and of His Christ.|Rev 11:15
# feast|The kingdom feast|1,000 years|The overcomers shine like the sun in their Father’s kingdom. They feast with the Lord and reign as kings and priests.|Rev 20:4-6; Mat 13:43; Mat 8:11; Mat 26:29; Luk 22:28-30; Rev 2:7|Mat 13:43; Rev 20:6
n|They are given thrones. The kingdom is theirs, and they enjoy it.|Rev 20:4.1
n|As priests they draw near to God. As kings they care for the nations.|Rev 20:6.4
n|In the thousand years New Jerusalem is a prize for the overcomers, and the tree of life is theirs to eat.|Rev 2:7.7; Rev 3:12.3
n|The kingdom of the Father is the heavenly part of the thousand years.|Mat 13:43.2
v|Many come from the east and the west and recline with Abraham, Isaac and Jacob.|Mat 8:11
v|The Lord said He would drink it new with them in the kingdom of His Father.|Mat 26:29; Luk 22:28-30
l|The overcomers of the Old and New Testaments reign with Christ as His co-kings over the nations.|revelation/56
# earth|The earth is restored|1,000 years|Israel’s saved remnant are priests who teach the nations. The nations are the citizens, and creation rests.|Isa 2:2-4; Isa 11:6-9; Zec 8:20-23; Isa 30:26; Isa 35:1-2|Isa 11:6; Isa 2:3-4
n|The saved Jews become priests. They teach the nations God’s way and bring them to Him.|Zec 8:20.1
n|The wolf rests with the lamb, because the poison of Satan is taken out of the creatures.|Isa 11:6.1
n|The sun shines seven times brighter, not to burn but to make things grow.|Isa 30:26.1
n|The heavenly part belongs to the overcomers. On the earth, Israel serves and the nations live under the kingdom.|Mat 25:34.1
v|The wilderness blossoms like a rose, and swords are beaten into plowshares.|Isa 35:1-2; Isa 2:4
l|Everything cursed through Adam’s fall is restored, even the animals and the trees.|revelation/56
# thousand|Where everyone is for 1,000 years|Revelation 20:1-6|Overcomers reign with Christ. Israel and the sheep live on the earth. Satan is in the abyss, and the lost who died wait in Hades.|Rev 20:1-6; Mat 25:31-34; Mat 25:30; Isa 60:10-12; Zec 8:20-23|Rev 20:4|
v|The overcomers live and reign with Christ for a thousand years.|Rev 20:4; Rev 20:6
n|Believers who were not faithful are in the outer darkness. They are saved, but disciplined for a time.|Mat 22:13.2; Mat 25:30.2
v|Israel serves God and leads the nations.|Isa 60:10-12; Zec 8:23
v|The nations who were like sheep inherit the kingdom on the earth.|Mat 25:34
n|Those who fear God’s name are the sheep of Matthew 25:33-40. They heed the eternal gospel and do not worship Antichrist. In the great tribulation they care for the Lord’s needy little brothers, and they are transferred into the kingdom to be the nations on the earth.|Rev 11:18.4
v|The rest of the dead do not live again until the thousand years are finished.|Rev 20:5
n|The first resurrection is the best one: the resurrection of reward, the out-resurrection Paul sought, which lets the overcomers reign as co-kings with Christ.|Rev 20:5.2
n|The goats go into the lake of fire before the thousand years begin.|Mat 25:41.1
n|They sit on thrones, because the kingdom has been given to them.|Rev 20:4.1
n|The heavenly part of the kingdom is for the overcomers. The earthly part is for Israel and the nations.|Mat 13:43.2; Mat 25:34.1
n|Satan is locked up, and the sheep are the nations on the earth.|Rev 20:2.1; Rev 21:24.1
@ judge
# letout|Satan is let out|A little while|He is released for a little while, to test the nations who only knew the kingdom.|Rev 20:7-8; Rev 20:3|Rev 20:7-8
n|The abyss was only a jail for a time. God uses him to test mankind one last time.|Rev 20:7.1
n|After a thousand good years the heart of man is still the same. Satan finds many who will follow him.|Rev 20:8.2
l|This last test brings out what is still in man, so that it can be taken away.|revelation/57
# loosed|The last rebellion|Right after the 1,000 years|Gog and Magog lead the nations against Jerusalem and the camp of the saints. Fire from heaven burns them up.|Rev 20:7-10|Rev 20:7-9|
n|This is another war, after the kingdom. Ezekiel 38 and 39 comes before it.|Rev 20:8.1
n|This is the last war on earth, and man’s last rebellion.|Rev 20:8.2
n|The camp of the saints is the overcomers. The beloved city is Jerusalem, where the remnant of Israel lives.|Rev 20:9.1
v|They come from the four corners of the earth, like the sand of the sea.|Rev 20:8-9
l|Fire comes down from God before they can do anything.|revelation/57
# devil|Satan is finished|Forever|He is thrown into the lake of fire, where the beast and the false prophet already are. He never comes out.|Rev 20:10; Mat 25:41|Rev 20:10
n|He joins the beast and the false prophet, who have been there for a thousand years.|Rev 20:10.1
n|The eternal fire was prepared for the devil and his angels.|Mat 25:41.1
v|He was cast from heaven to earth, from earth to the abyss, and from the abyss to the lake of fire.|Rev 12:9; Rev 20:3; Rev 20:10
l|The beast and the false prophet went straight into the fire. Satan was kept back for one last use.|revelation/56
# white|The great white throne|After the 1,000 years|All who died without Christ are raised and judged by the books. No name in the book of life means the lake of fire.|Rev 20:11-15; Jhn 5:28-29|Rev 20:11-12
n|White means righteous. This throne is for judgment, and it is fair.|Rev 20:11.1
n|The One on the throne is the Lord Jesus. The Father has given all judgment to the Son.|Rev 20:11.2
n|The dead stand, which shows that they have been raised.|Rev 20:12.1
n|The books show what they did. The book of life shows whether they believed.|Rev 20:15.1
v|Believers are not judged here. They stood before the judgment seat a thousand years earlier.|Jhn 5:24; 2Co 5:10
l|The demons will probably be judged here also.|revelation/57
# death|Death and Hades are ended|Forever|The last enemy is thrown away. Hades is empty, and there will never be another grave.|Rev 20:13-14; 1Co 15:26|Rev 20:13-14
n|Death is the last enemy to be destroyed. The lake of fire takes everything that is against God.|Rev 20:14.1
n|Hades was the jail for a time. It is not needed any more.|Rev 6:8.2
v|The lake of fire is the second death. It has no power over those who overcome.|Rev 20:6; Rev 2:11; Rev 20:14
l|This is the last clearing away, and the new heaven and new earth can come.|revelation/57
@ new
# renew|All things are made new|After the last judgment|The old heaven and earth pass away by fire, and God brings them back new. No sea, no tears, no death.|Rev 21:1; Rev 21:4-5; 2Pe 3:10-13|Rev 21:1; Rev 21:4-5
n|God always goes on from the first to the second: the first man and the second, the old creation and the new.|Rev 21:1.2
n|The sea is gone, because it was left from an earlier judgment.|Rev 21:1.3
n|There is no more death, because death has gone into the lake of fire.|Rev 21:4.2
n|God’s work through all the ages leads to this new heaven and new earth.|Rev 21:1.1
n|The heavens pass away after the thousand years.|2Pe 3:10.4
l|It is the same heaven and earth, burned clean and made new, as a person in Christ is a new creation.|revelation/58
o|Where the nations will be while the earth is renewed is not told.
# descend|New Jerusalem comes down|Forever|The bride is now the wife of the Lamb: all God’s redeemed, from both Testaments, built into one city.|Rev 21:2-3; Rev 21:9-14; Heb 11:10|Rev 21:2; Rev 21:10
n|She is not a material city. She is a living person: a bride to Christ, and a dwelling to God.|Rev 21:2.3
n|A bride is for the wedding day, and a wife is for the whole life. For a thousand years, like one day, she is the bride. Then she is the wife forever.|Rev 21:9.2
n|The names of the twelve tribes are on the gates, so the saints of the Old Testament are in the city.|Rev 21:12.4
n|The names of the twelve apostles are on the foundations, so the saints of the New Testament are in it too.|Rev 21:14.2
n|Now every believer is here. In the kingdom it was a prize. Now it is the home of all.|Rev 21:7.1
v|Abraham was waiting for this city, whose Architect and Builder is God.|Heb 11:10
l|All the work of God through the ages ends in this one city.|revelation/59
# golden|A golden mountain|12,000 stadia long, wide and high|One street winds from the gates up to the throne. Twelve pearl gates, twelve foundations, and no need for the sun.|Rev 21:15-23; Rev 21:12-14|Rev 21:16; Rev 21:21-23
n|It is 12,000 stadia each way. Twelve is complete, and this is a thousand times that.|Rev 21:16.2
n|The city is like a mountain. Its wall is 144 cubits of jasper.|Rev 21:17.1
n|Pure gold like clear glass: the whole city is God’s nature, with nothing dark in it.|Rev 21:18.3
n|A pearl forms when an oyster is wounded. So we come in by the death and the life of Christ.|Rev 21:21.1
n|There is still a sun, but the city does not need it. God is the light, and the Lamb is the lamp.|Rev 21:23.1
l|The measure is a golden reed. The city is measured by the nature of God Himself.|revelation/61
# river|The river and the tree of life|Forever and ever|Living water flows from the throne with the tree of life beside it. God’s sons see His face, serve Him and reign.|Rev 22:1-5; Rev 21:6-7|Rev 22:1-2
n|There is one river, and it flows to every side of the city.|Rev 22:1.2
n|One tree grows along both sides of the river like a vine. It was closed to Adam, and now it is open forever.|Rev 22:2.1
v|It gives fresh fruit every month.|Rev 22:2
n|They serve Him as priests.|Rev 22:3.4
n|They reign as kings, forever. That is the last blessing.|Rev 22:5.4
l|In the beginning there was a garden with a river and a tree. At the end there is a city with them.|revelation/65
# peoples|The nations around the city|Forever|The nations who stayed true live on the new earth. They walk by the city’s light, and its leaves keep them healed.|Rev 21:24-26; Rev 22:2; Rev 21:3|Rev 21:24; Rev 22:2
n|These nations come from the sheep. They are not born again, but restored to how God made man.|Rev 21:24.1
n|After the thousand years part of the nations followed Satan and were burned by fire from heaven. The rest are brought to the new earth.|Rev 21:24.1
n|They have kings of their own. God’s sons are kings over these kings, and Christ is the King of kings.|Rev 21:24.3
n|Believers eat the fruit, which is life inside. The nations are healed by the leaves, which guide them from outside.|Rev 22:2.5
n|There are the sons of God in the city, and the peoples of God around it.|Rev 21:7.2
l|The nations around the city are restored and purged, but not regenerated. They live outside New Jerusalem and enjoy the common blessings.|revelation/58
l|The city reigns over the nations, and they walk in its light.|revelation/65
l|The saints in the city have the tree of life as their eternal portion. The nations enjoy the common blessings.|revelation/66; revelation/58
# forever|Forever|Forever and ever|God lives with man, His sons reign, and the nations walk in the light of the city. All evil is outside, in the lake of fire.|Rev 21:3; Rev 22:5; Rev 21:8; Rev 22:14-15|Rev 21:3; Rev 22:5
n|The city is the tabernacle of God with men. God lives in man, and man lives in God.|Rev 21:3.1
n|To reign forever and ever is the last word about God’s people.|Rev 22:5.4
n|The lake of fire holds everything that is against God. It is outside the city.|Rev 21:8.2; Rev 22:15.1
l|The city is God’s expression, His kingdom and His rest.|revelation/66
# respond|What do we do with all this?|Today|Daniel read, and then he prayed. The Lord says to be watchful and beseech at every time. And John answers: Come, Lord Jesus!|Dan 9:3; 2Pe 1:19; Luk 21:36; Rev 22:20; 2Ti 4:8; Dan 12:3|2Pe 1:19|
v|The prophetic word is a lamp in a dark place, until the day dawns.|2Pe 1:19
v|Watch, and pray at every time.|Luk 21:36
v|There is a crown for all who have loved His appearing.|2Ti 4:8
v|He says: I come quickly. And we answer: Come, Lord Jesus!|Rev 22:20
`;

export const STEPS = [];
let ch = null, cur = null;
for (const l of SRC.trim().split('\n')) {
  if (l[0] === '@') ch = CHAPTERS.find((c) => c.id === l.slice(2).trim());
  else if (l[0] === '#') {
    const [id, t, when, say, refs, key, see] = l.slice(2).split('|');
    STEPS.push(cur = { i: STEPS.length, id, ch, t, when, say, refs: parseRefs(refs), key: parseRefs(key), see: see ? see.split(':') : null, lines: [] });
  } else {
    const [k, text, src] = l.split('|'), list = (src || '').split(';').map((x) => x.trim()).filter(Boolean);
    cur.lines.push({ k, text, refs: k === 'n' || k === 'l' ? [] : parseRefs(src || ''), notes: k === 'n' || k === 'l' ? list.filter((x) => !x.includes('/')) : [], ls: k === 'n' || k === 'l' ? list.filter((x) => x.includes('/')) : [] });
  }
}
for (const c of CHAPTERS) c.steps = STEPS.filter((s) => s.ch === c);

// The questions people ask first, with the step that answers each
export const ASK = `
Are wars and earthquakes proof that the end is here?|No. The Lord calls them only the beginning of birth pangs, and they have run through the whole age. The end is not yet.|pains
What is the greatest sign?|The preaching of the gospel of the kingdom to all the inhabited earth, then the end comes. Israel as the fig tree is also a sign to believers.|kgospel
Is it ten heads, or ten horns?|Ten horns on seven heads. The horns are ten kings together. The heads are seven Caesars in a row.|toes
Is Antichrist from Greece or from Rome?|Probably both. He comes from a Gentile nation around the Mediterranean, probably Greece. Daniel 7 and Revelation 17 put him on the throne of Rome.|both
Why does the Bible say seven mountains?|It is Rome, the city on seven hills. Everyone in John’s day knew it by that name.|city
Is the small horn a country or a person?|A person. In Daniel 8 it is Antiochus, and in Daniel 7 it is Antichrist.|eleventh
Is Antichrist one of the ten kings?|It could be either. Daniel says he comes up among them and after them, and the Life-study says he buds out of one of the ten horns.|eleventh
Which three kings does he bring down?|The Bible does not say which three, or exactly when.|three
How do the ten become one?|They have one mind and give their power to the beast. God puts it into their hearts.|mind
Which countries are the ten?|The lands of the old Roman Empire. The Bible gives no list.|where
Who is the eighth king?|The body of the seventh Caesar with the spirit of the fifth, Nero.|eighth
Does he come from the sea or from the abyss?|Both. His body comes from the nations around the sea, and his spirit from the abyss.|sand
Is Daniel 8 about the past or the future?|Both. Antiochus did it in the past, and he is a picture of Antichrist.|type
Are Russia and China in it?|Russia fits the far north. For the east, the Bible names no country.|armies
Is Ezekiel 38 the same as Armageddon?|Probably. The same enemies, the same storm from God, and the same supper for the birds.|names
How do the seals, trumpets and bowls fit together?|One inside the other. The seventh seal holds the seven trumpets, and the seventh trumpet holds the seven bowls.|silence
Where are the dead right now?|In Hades. The saved rest in Paradise, the lost are in torment, and a great chasm lies between them.|hades
Are all believers caught up at the same time?|No. The overcomers are taken first, before the last 3½ years. Most believers go at the last trumpet.|harvest
Will the church go through the great tribulation?|The watchful are kept out of that hour. Those who are not ripe go through it.|thief
Is the judgment seat the same as the white throne?|No. The judgment seat is for believers, before the 1,000 years. The white throne is for the unsaved dead, after it.|bema
What is the oil in the vessels of the ten virgins?|The Holy Spirit filling the soul. All ten had the Spirit in their spirit, the lamp. Only five were filled.|virgins
Are the five foolish virgins saved?|Yes. They were raised and caught up. They miss the wedding feast, but not eternal salvation.|door
What are the talents?|Spiritual gifts, given to each believer for the Lord’s work. They are to be used, not hidden.|talents
Was the slave who hid his talent saved?|Yes. He stood at the judgment seat, where only believers come. He lost the reward and was disciplined.|accounts
Is the outer darkness hell?|No. It is discipline during the kingdom age for believers who were not faithful. They are still saved.|outer
Who are the 144,000?|There are two groups: Israelites who are sealed on the earth, and firstfruits who stand with the Lamb in heaven.|sealed
Who lives in the New Jerusalem, and who lives around it?|All of God’s redeemed are the city. The nations live on the new earth around it.|peoples`.trim().split('\n').map((l) => { const [q, a, id] = l.split('|'); return { q, a, s: STEPS.find((s) => s.id === id) }; });
