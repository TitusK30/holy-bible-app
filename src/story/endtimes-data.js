// The End times page: Daniel, Ezekiel 38 and Revelation as one walk, in the order the verses unfold. Own-words summaries only.
// Every line says where it comes from: v the verse itself, n a footnote, l the Life-study, h history, c a common view that the
// Bible does not state, o something the Bible leaves open. Phones with the private study themes also see their own topic beside each step.
import { parseRefs } from './data.js';

export const FROM = {
  v: ['The verse', 205], n: ['Footnote', 28], l: ['Life-study', 150], h: ['History', 265], c: ['A common view', 320], o: ['Not told', 12],
};
export const CHAPTERS = [
  { id: 'image', name: 'Four beasts', full: 'Four kingdoms, twice', r: 'Daniel 2 and 7', hue: 42 },
  { id: 'ram', name: 'Ram and goat', full: 'The ram and the goat', r: 'Daniel 8:1–8', hue: 28 },
  { id: 'horn', name: 'Little horn', full: 'The little horn of Daniel 8', r: 'Daniel 8:9–27 and 11', hue: 12 },
  { id: 'weeks', name: '70 weeks', full: 'The seventy weeks', r: 'Daniel 9 and 10', hue: 205 },
  { id: 'ten', name: 'Ten kings', full: 'Ten kings and three subdued', r: 'Daniel 7 and Revelation 17', hue: 268 },
  { id: 'heads', name: 'Seven Caesars', full: 'Seven heads, and the eighth', r: 'Revelation 17, 12, 9 and 13', hue: 352 },
  { id: 'man', name: 'Antichrist', full: 'What Antichrist is like', r: 'Revelation 13 and Daniel 11', hue: 335 },
  { id: 'war', name: 'Armageddon', full: 'Ezekiel 38 and Armageddon', r: 'Ezekiel 38–39 and Revelation 16–19', hue: 20 },
  { id: 'end', name: 'The end', full: 'How it ends, and what we do', r: 'Daniel 2 and 7, Revelation 19–20', hue: 160 },
];

// "@ chapter"   "# id|title|when|what you see, in a line or two|verses|verse printed in the reading mode|page it links to"   then "kind|text|sources"
const SRC = `
@ image
# image|A king dreams of a great image|Daniel 2|Gold, silver, bronze, iron, and feet of iron and clay. One statue shows all human government, from Babylon until Christ comes.|Dan 2:31-35; Dan 2:36-45|Dan 2:31-33|beasts:babylon
v|Nebuchadnezzar saw one image made of different metals, and Daniel told him what each part meant.|Dan 2:26-28; Dan 2:36
n|The image is a picture of human government from beginning to end.|Dan 2:31.1
v|Later Daniel saw the same kingdoms himself, this time as four beasts coming up out of the Great Sea.|Dan 7:1-3; Dan 7:17
n|The Great Sea is the Mediterranean. The four winds stirred it up to bring the four kingdoms.|Dan 7:2.1; Dan 7:2.2; Dan 7:3.1
# gold|Babylon: the gold and the lion|606 to 538 BC|The head of gold is Nebuchadnezzar and his kingdom. Daniel sees it again as a lion with eagle’s wings.|Dan 2:37-38; Dan 7:4|Dan 2:38|beasts:babylon
v|Daniel told the king: you are the head of gold.|Dan 2:38
n|The lion is Babylon. The wings show how swift it was, and the man’s heart shows how God humbled the king.|Dan 2:32.1; Dan 7:4.1
l|The years 606 to 538 follow the Recovery Version. Another way of counting gives 605 to 539.|daniel/9; revelation/40
# silver|Medo-Persia: the silver and the bear|538 to 333 BC|Two arms, one empire: the Medes and the Persians. The bear is raised up on one side, because Persia became the stronger.|Dan 2:39; Dan 7:5; Dan 5:28-31|Dan 7:5|beasts:persia
n|The bear is Medo-Persia. The three ribs in its teeth are Babylon, Asia Minor and Egypt.|Dan 7:5.1
v|Babylon fell in one night. Belshazzar was killed and Darius the Mede received the kingdom.|Dan 5:30-31
# bronze|Greece: the bronze and the leopard|From about 333 BC|Alexander the Great is the leopard, swift with four wings. Its four heads are the four kingdoms that came after him.|Dan 2:39; Dan 7:6|Dan 7:6|beasts:greece
n|The leopard is Greece with Alexander. The four wings and four heads are his four generals.|Dan 7:6.1
v|Daniel 8 tells this part again more closely, with a ram and a goat. That is the next chapter here.|Dan 8:20-22
# iron|Rome: the iron and the fourth beast|27 BC to AD 476, and again at the end|The legs are iron, two legs for east and west. The fourth beast is so dreadful that Daniel names no animal for it.|Dan 2:40; Dan 7:7; Dan 7:19; Dan 7:23|Dan 7:7|beasts:rome
n|The two legs are the eastern and the western Roman Empire.|Dan 2:33.1
n|The form of the empire is gone, but it is not finished. It comes back at the end, with ten horns.|Dan 7:7.1; Dan 7:12.1
l|Augustus became the first emperor in 27 BC, and the western empire fell about AD 476.|daniel/9; revelation/40
# toes|Ten toes and ten horns|After Rome, until Christ comes|The feet are iron mixed with clay. The ten toes of the statue and the ten horns of the beast are the same ten kings.|Dan 2:41-43; Dan 7:7-8; Dan 7:24|Dan 7:24|beasts:toes
n|The feet are the nations from the fall of Rome until Christ returns: partly the rule of one strong man, partly the rule of the people.|Dan 2:33.1
n|The ten toes are the ten kings at the very end. They have not come yet.|Dan 7:7.1; Rev 17:12.1
v|Toes in Daniel 2, horns in Daniel 7, horns with crowns in Revelation 13. Revelation 17 says it plainly: ten horns are ten kings.|Dan 2:42; Dan 7:24; Rev 13:1; Rev 17:12
v|It is ten horns on seven heads, not ten heads. The horns are ten kings who rule together. The heads are seven Caesars, one after another.|Rev 13:1; Rev 17:9-10; Rev 17:12
# stone|A stone strikes the feet|When Christ comes|A stone cut without hands hits the toes, and the whole statue is crushed. The stone grows into a mountain that fills the earth.|Dan 2:34-35; Dan 2:44-45|Dan 2:34-35|beasts:stone
n|The stone is Christ, and His overcomers come with Him. He strikes the ten kings and Antichrist, and with them all human government.|Dan 2:34.1; Dan 2:35.1
n|The mountain is the eternal kingdom of God.|Dan 2:35.3
@ ram
# shushan|Daniel stands by a river|About 552 BC|Babylon still rules. In a vision Daniel is in Shushan, by the river Ulai, in the land that will conquer Babylon.|Dan 8:1-2|Dan 8:1-2|map
v|This is the third year of Belshazzar, the last ruler in Babylon.|Dan 8:1
l|The vision came about 552 BC, some fourteen years before Babylon fell.|daniel/11
# ramhorns|A ram with two horns|Medo-Persia|Both horns are high, but one is higher, and the higher one comes up last. They are Media and Persia, and Persia is the higher.|Dan 8:3; Dan 8:20|Dan 8:20|beasts:duel
v|Gabriel gives the meaning himself: the ram with two horns is the kings of Media and Persia.|Dan 8:16; Dan 8:20
n|Media was first. Then Persia under Cyrus rose higher.|Dan 8:3.1
l|The ram was a sign of Persia, and the goat was a sign of Greece.|revelation/40
# rampush|The ram pushes three ways|538 BC, Babylon falls|West, north and south. Nothing can stand before it. Babylon is taken in one night, and Medo-Persia rules.|Dan 8:4; Dan 5:25-31; Isa 45:1|Dan 8:4|map
n|West is Babylon, north is Assyria, and south is Egypt.|Dan 8:4.1
v|The writing on the wall told Belshazzar his kingdom was given to the Medes and Persians. That night he was slain.|Dan 5:25-28; Dan 5:30-31
v|God had named Cyrus long before.|Isa 44:28; Isa 45:1
n|The ram did as it pleased and made itself great. That is how pride works in every one of these kingdoms.|Dan 8:4.2
# goat|A goat runs from the west|334 BC|It crosses the whole earth without touching the ground. It is Greece, and the horn between its eyes is Alexander the Great.|Dan 8:5; Dan 8:21|Dan 8:21|beasts:duel
v|The shaggy goat is the king of Javan, which is Greece. The great horn is its first king.|Dan 8:21
n|The west is Europe. Not touching the ground shows how fast he moved.|Dan 8:5.1; Dan 8:5.2
h|Alexander became king in 336 BC and crossed into Asia in 334 BC.
# strike|The goat breaks the ram|333 to 330 BC|It runs at the ram in fury, breaks both horns, throws it down and tramples it. No one can rescue the ram.|Dan 8:6-7|Dan 8:7|map
n|Alexander conquered Medo-Persia.|Dan 8:7.1; Dan 11:3.1
h|He won at Granicus in 334, at Issus in 333, and at Gaugamela in 331 BC.
h|That is why some date the end of Persia to 333 BC, when its king first lost, and others to 330, when that king died.
# broken|The great horn is broken|323 BC|At the height of his strength, Alexander suddenly dies. He is 32 years old.|Dan 8:8; Dan 11:3-4|Dan 8:8|beasts:greece
n|He died as soon as he became strong.|Dan 8:8.1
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
n|The small horn in Daniel 8 is Antiochus Epiphanes from Syria, 175 to 164 BC.|Dan 8:9.1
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
l|It also looks ahead to Antichrist, who will reach for the heavens in the last days.|revelation/40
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
# origin|His line is Greek|Daniel 8 and Revelation 13|The goat is Greece, and the small horn grows out of it. John later sees Antichrist with a leopard’s body. The leopard is Greece too.|Dan 8:8-9; Dan 8:21-23; Dan 7:6; Rev 13:2|Dan 8:21-23|beasts:sea
v|The small horn does not come from Persia or Babylon. It comes out of the Greek kingdom, out of one of its four parts.|Dan 8:8-9; Dan 8:21-22
v|The angel says the vision reaches to the time of the end. So the small horn is more than a king of long ago.|Dan 8:17; Dan 8:19
n|Antiochus is that small horn first. In all that is said of him, he is a picture of Antichrist.|Dan 8:9.1; Dan 8:23.3
v|Daniel saw the leopard as Greece. John sees Antichrist like a leopard, with a bear’s feet and a lion’s mouth.|Dan 7:6; Rev 13:2
h|Antiochus was a Greek king. His family came from Macedonia, from Alexander’s general Seleucus, even though he ruled in Syria.
n|Zechariah calls him and his men the sons of Greece.|Zec 9:13.1
l|Put together, Antichrist is probably a Greek himself, from Greece or Macedonia.|revelation/41; revelation/42
o|No verse names the place where he is born. Greek kings once ruled from Macedonia to Syria and Egypt, so a Greek line does not have to mean the country of Greece today.
# city|Rome, the city on seven hills|Revelation 17:9 and 17:18|Villages on the hills by the Tiber grew into one city. When John wrote of seven mountains, his readers knew the place.|Rev 17:9; Rev 17:18|Rev 17:9; Rev 17:18|beasts:heads
v|The angel gives two clues. The woman sits on seven mountains, and she is the great city that rules over the kings of the earth.|Rev 17:9; Rev 17:18
n|Both clues point to the city of Rome.|Rev 17:9.1; Rev 17:18.1
h|The seven are the Palatine, Capitoline, Aventine, Caelian, Esquiline, Viminal and Quirinal.
h|The Romans told it this way: the twins Romulus and Remus were nursed by a wolf, and in 753 BC Romulus began the city on the Palatine hill.
h|The marshes between the hills were drained, and the villages became one city. In time one wall went around all seven hills.
h|The emperors lived on the Palatine. Our word palace comes from its name.
h|Rome’s own poets called it by its hills. Virgil wrote that it put one wall around seven heights.
h|A Roman coin from AD 71 shows Rome as a woman sitting on seven hills. The emperor on it is Vespasian, the father of Domitian, who was Caesar when John wrote.
# both|Greek by birth, Roman by throne|One man, two sides|In Daniel 8 he comes out of Greece. In Daniel 7 he comes up on the fourth beast, which is Rome. One is his line, the other is his throne.|Dan 7:7-8; Dan 8:9; Dan 9:26-27; Rev 17:9-11; Rev 17:18|Dan 7:8; Dan 8:9|beasts:sea
v|The people of the prince who will come destroy the city and the sanctuary.|Dan 9:26
n|That was the Roman army under Titus in AD 70. Titus is a picture of Antichrist too, so there is a Greek picture and a Roman one.|Dan 9:26.2; Dan 9:27.1
n|He is the last of the seven Caesars, and the city of Rome will be the center of his rule.|Rev 17:10.1; Rev 17:18.1
h|The two worlds had already grown together. Rome took over Greece in 146 BC, but the east went on speaking Greek. Even the New Testament was written in Greek.
h|Antiochus himself lived in both. He was a Greek king who had spent years in Rome as a hostage before he took the throne in 175 BC.
n|The small horn is the man himself, not a separate country.|Dan 7:8.1; Dan 7:8.2
n|He comes up out of the sea, from one of the nations around the Mediterranean. Greece and Rome both lie on it.|Rev 13:1.2
o|The verses do not say how a man of Greek blood comes to rule from Rome.
@ weeks
# pray|Daniel sets his face and prays|Daniel 9 and 10|He reads Jeremiah, sees that the time is near, and turns to God with prayer and fasting. The answer is the greatest timetable in the Bible.|Dan 9:2-3; Dan 9:20-23; Dan 10:2-3; Dan 10:11|Dan 9:3|
v|While he was still praying, Gabriel came.|Dan 9:20-23
v|Later he fasted for three weeks, and an angel told him he was a man of preciousness.|Dan 10:2-3; Dan 10:11
# unseen|A war behind the answer|Daniel 10|Daniel was heard on the first day. For twenty-one days the prince of Persia stood in the way, until Michael came to help.|Dan 10:12-14; Dan 10:20-21; Dan 12:1; Eph 6:12|Dan 10:12-13|
n|Evil spirits stand behind nations such as Persia and Greece, and Michael fights for Israel.|Dan 10:11.1; Dan 12:1.1
v|Our own struggle is not with flesh and blood, but with powers in the heavenlies.|Eph 6:12
v|At the end Michael stands up again, in the time of trouble.|Dan 12:1; Rev 12:7
# weeks|Seventy weeks are counted out|Daniel 9:24-26|One week is seven years. Seven weeks and sixty-two weeks run from the order to rebuild Jerusalem until Messiah is cut off.|Dan 9:24-26; Neh 2:1-8|Dan 9:25-26|prophecies
n|Seven weeks are 49 years, sixty-two weeks are 434 years, and the last week is 7 years.|Dan 9:24.1; Dan 9:25.1
n|The count starts with the order in Nehemiah 2. Messiah cut off is the Lord Jesus crucified.|Dan 9:25.1; Dan 9:26.1
n|After that the city and the temple are destroyed. Titus did this in AD 70.|Dan 9:26.2; Dan 9:26.3
# gap|A gap no one saw|The church age|After the sixty-ninth week the clock stops. The church age lies here, and Daniel was not told about it.|Dan 9:26-27; Eph 3:3-6; Act 1:6-7|Eph 3:5-6|
n|Between week 69 and week 70 is a gap. Its length is not known. It is the age of the church.|Dan 9:25.1
v|That Gentiles and Jews would be one Body was a mystery, hidden in other generations.|Eph 3:3-6
v|The disciples asked if the kingdom would come at once. The Lord said it was not for them to know the times.|Act 1:6-7
# covenant|The last week begins|7 years|Antichrist makes a firm covenant with Israel for seven years. The clock starts again.|Dan 9:27; Dan 9:26|Dan 9:27|revanim:covenant
n|The prince who is to come makes the covenant at the beginning of the last seven years.|Dan 9:27.1
n|The temple of God will be built again in Jerusalem before the Lord comes back.|2Th 2:4.2
o|No verse gives the date. The covenant is the sign that the last seven years have begun.
# middle|He breaks it in the middle|3½ years and 3½ years|He stops the sacrifice and puts an abomination in the holy place. The last half is the great tribulation.|Dan 9:27; Mat 24:15; Mat 24:21; Rev 11:2; Rev 13:5|Mat 24:15|revanim:beast
v|One length of time, told in four ways: half a week; a time, times and half a time; forty-two months; 1,260 days.|Dan 9:27; Dan 7:25; Rev 13:5; Rev 12:6
n|The abomination is the idol, the image of Antichrist, set up in the temple.|Mat 24:15.2
n|Daniel 12 adds 30 days to cleanse the temple, and then 45 more before the full blessing.|Dan 12:11.2; Dan 12:12.1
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
# eleventh|A small horn comes up among them|Daniel 7:8|An eleventh king rises after the ten. He starts small. He has eyes like a man’s eyes and a mouth that speaks great things.|Dan 7:8; Dan 7:20; Dan 7:24|Dan 7:8|beasts:toes
n|The small horn is Antichrist. His eyes show insight, and his mouth speaks against God.|Dan 7:8.1; Dan 7:8.2
l|He buds out of one of the ten horns.|revelation/40
v|So he is not one of the first ten. He comes up among them, after them.|Dan 7:8; Dan 7:24
# three|Three kings go down|Daniel 7:8, 24|Three of the first horns are pulled out by the roots in front of him. He becomes greater than all the others.|Dan 7:8; Dan 7:20; Dan 7:24|Dan 7:20|beasts:toes
v|He will bring down three kings.|Dan 7:24
o|The Bible does not say which three they are, or exactly when. Later Revelation still speaks of ten kings, and it does not explain how the three are replaced.
o|Seven kings staying does not make him the eighth. The eighth in Revelation 17 is about the seven Caesars, not about these horns.
# mind|The ten have one mind|Revelation 17:13, 17|They agree together and hand their power and authority to the beast. God puts it into their hearts, until His words are fulfilled.|Rev 17:12-13; Rev 17:17|Rev 17:13|beasts:toes
v|One mind, one purpose, and one man over them all.|Rev 17:13; Rev 17:17
n|It is of God that they destroy the apostate church. God uses them to judge her.|Rev 17:17.1
l|It may be only after he is killed and lives again that all ten give him everything.|revelation/43
# burn|They burn the harlot|Early in the 3½ years|Antichrist wants all worship for himself. He and the ten kings hate the false church and burn her with fire.|Rev 17:1-6; Rev 17:16|Rev 17:16|beasts:harlot
n|The harlot is the apostate Roman Church. She is destroyed when the great tribulation begins.|Rev 17:16.1
v|The same ten kings then make war with the Lamb, and the Lamb overcomes them.|Rev 17:14
@ heads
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
# seventh|One has not yet come|The first 3½ years|The seventh Caesar is Antichrist. When he comes he remains only a little while, and then he is killed.|Rev 17:10; Dan 9:27|Rev 17:10|beasts:heads
n|He is the seventh. He stays a short while and is then slain.|Rev 17:10.1; Rev 17:11.1
l|As the seventh he makes the covenant and seems to be a friend of Israel. As the eighth he breaks it.|revelation/43
# cast|Satan is thrown down|The middle of the seven years|The man-child is caught up to God. Michael fights the dragon, and Satan is thrown to the earth. He is angry, because his time is short.|Rev 12:5; Rev 12:7-12|Rev 12:9|revanim:war
n|The overcomers who are caught up bring on this war. Satan loses his place in heaven.|Rev 12:5.3; Rev 12:7.1; Rev 12:9.1
n|What he has left is the last three and a half years.|Rev 12:12.3
# key|He is given a key|The fifth trumpet|A star has fallen to the earth. It is Satan. He is given the key to the pit of the abyss, and he opens it.|Rev 9:1-3; Rev 9:11|Rev 9:1-2|revanim:abyss
n|The fallen star is Satan, cast down from heaven.|Rev 9:1.1
n|Smoke and locusts come out. The locusts are possessed by demons.|Rev 9:3.1
n|The angel of the abyss, their king, is Antichrist. His name means destroyer.|Rev 9:11.1
v|The key is given to him. God is still the One who allows it.|Rev 9:1; Rev 20:1
# sand|The dragon stands by the sea|Revelation 12:18 and 13:1|He stands on the sand of the sea and waits for his man. The beast comes up out of the sea.|Rev 12:18; Rev 13:1; Dan 7:3; Luk 8:31|Rev 13:1|beasts:sea
n|The sea is the Mediterranean. Antichrist’s body comes from a Gentile nation around it.|Rev 12:18.2; Rev 13:1.2
n|His spirit comes up from the abyss. That is why Revelation says both: out of the sea, and out of the abyss.|Rev 13:1.2; Rev 17:8.1
n|The sea and the abyss are not the same place, but they are linked. The sea may be the mouth of the abyss.|Rev 13:1.2
v|The abyss is where the demons were afraid to be sent.|Luk 8:31; Rom 10:7
# wound|He receives a death stroke|The middle of the seven years|One of his heads is slain to death. The seventh Caesar is killed, as the others were.|Rev 13:3; Rev 13:14; Rev 17:8|Rev 13:3|revanim:beast
n|This head is the seventh Caesar, who is slain.|Rev 13:3.1
v|Revelation 13:14 says it was the stroke of a sword.|Rev 13:14
l|He is assassinated about the middle of the seven years.|revelation/43
# spirit|A spirit comes up from the abyss|Revelation 17:8|The spirit of Nero, the fifth Caesar, comes up and enters the body of the seventh. He lives again, and the whole world is amazed.|Rev 17:8; Rev 13:3-4; Rev 11:7|Rev 17:8|beasts:heads
n|The beast was, and is not, and will come up out of the abyss. This is Nero’s spirit, which has been kept there.|Rev 17:8.1; Rev 13:3.1
l|It is a copy of the Lord’s death and resurrection, made to deceive the world.|revelation/43
v|People ask: Who is like the beast?|Rev 13:4
# eighth|He is the eighth, out of the seven|The last 3½ years|The body is the seventh. The spirit is the fifth, Nero. Together he is the eighth, and he is still out of the seven.|Rev 17:11; Rev 13:5|Rev 17:11|beasts:heads
n|The eighth is one person with the body of the seventh Caesar and the spirit of the fifth.|Rev 17:11.1; Rev 17:8.1
v|He goes to destruction.|Rev 17:11
# number|The number is 666|Revelation 13:18|In Hebrew every letter is also a number. Write Caesar Nero in Hebrew, add the letters, and you get 666.|Rev 13:18|Rev 13:18|beasts:land
n|Nero is 50, 200, 6 and 50, which makes 306. Caesar is 100, 60 and 200, which makes 360. Together they are 666.|Rev 13:18.2
@ man
# looks|What he looks like|Revelation 13:2|A leopard’s body, a bear’s feet and a lion’s mouth. Greece, Persia and Babylon all come together in him.|Rev 13:1-2; Dan 7:4-7|Rev 13:2|beasts:sea
n|All the beasts of Daniel 7 are summed up in this one.|Rev 13:2.1
v|Daniel saw them in order: lion, bear, leopard. John looks back, and sees leopard, bear, lion.|Dan 7:4-6; Rev 13:2
v|Seven heads, ten horns, and ten crowns on the horns.|Rev 13:1
# deal|He takes what Jesus refused|Revelation 13:2|Satan once offered the Lord all the kingdoms of the world. He said no. Antichrist says yes, and receives power, a throne and great authority.|Rev 13:2; Mat 4:8-10; Luk 4:5-8|Mat 4:8-10|beasts:dragon
v|The dragon gave him his power and his throne and great authority.|Rev 13:2
l|What the Lord refused in the wilderness, Antichrist will accept.|revelation/43
v|So Daniel could say: mighty, but not by his own power.|Dan 8:24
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
# sits|He sits in the temple as God|The middle of the seven years|He stops all other worship, takes the seat in God’s temple, and says that he is God.|2Th 2:4; Dan 11:36; Dan 9:27; Mat 24:15|2Th 2:4|revanim:beast
n|He opposes God and exalts himself above everything that is worshipped.|2Th 2:4.1
n|The temple is the one built again in Jerusalem.|2Th 2:4.2
v|This is the sign the Lord gave: when you see it, flee.|Mat 24:15-18
# prophet|A second beast helps him|Revelation 13:11-15|The false prophet looks like a lamb and speaks like a dragon. He makes fire come down, and he gives breath to the image.|Rev 13:11-15; Rev 16:13; Rev 19:20|Rev 13:11-12|beasts:land
n|The beast out of the earth is the false prophet. The earth here is the land of Israel, so he comes from among the Jews.|Rev 13:11.1; Rev 13:11.2
n|He looks like a lamb, but his words give him away.|Rev 13:11.3
v|Dragon, beast and false prophet: three who work as one, against the Triune God.|Rev 16:13
n|He gives breath to the image, so that it can speak.|Rev 13:15.2
# mark|No mark, no buying or selling|Revelation 13:16-17|Everyone, small and great, must take a mark on the right hand or the forehead. Without it no one can buy or sell.|Rev 13:16-17; Rev 14:9-12|Rev 13:16-17|revanim:mark
v|The mark is the name of the beast or the number of his name.|Rev 13:17
v|God warns everyone not to take it.|Rev 14:9-11
v|Those who refuse the mark overcome him.|Rev 15:2; Rev 20:4
# saints|He makes war with the saints|42 months|He wears out the saints for three and a half years. In Jerusalem two witnesses stand up to him for 1,260 days.|Dan 7:21; Dan 7:25; Rev 13:5-7; Rev 11:3-7; Rev 12:13-17|Rev 13:7|revanim:witness
n|Revelation 13:7 shows that some of God’s people are still on earth then.|Rev 13:7.1; Rev 12:17.1
n|The two witnesses are Moses and Elijah.|Rev 11:3.2
v|God keeps the woman in the wilderness for the same time.|Rev 12:6; Rev 12:14
# army|His wars|Daniel 11:40-45|South and north attack him, and he sweeps through many lands. Egypt falls, and the Libyans and Cushites follow him.|Dan 11:40-45|Dan 11:42-43|map
v|He enters the Beautiful Land. Edom, Moab and the best of Ammon escape.|Dan 11:41
v|Egypt does not escape, and the Libyans and Cushites are at his steps.|Dan 11:42-43
v|News from the east and the north troubles him. Then he sets up his tents between the sea and the holy mountain, and there he comes to his end.|Dan 11:44-45
c|Libya is west of Egypt. Cush is the land south of Egypt, today mostly Sudan.
n|He comes to his end when Christ, the stone, comes with His bride.|Dan 11:45.2
@ war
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
# east|Two hundred million from the east|The sixth trumpet and bowl|Four angels are let go at the Euphrates. An army of horsemen kills a third of mankind. Later the river dries up for the kings from the east.|Rev 9:13-19; Rev 16:12|Rev 9:15-16|revanim:army
v|The river Euphrates dries up, so that the way is ready for the kings from the rising of the sun.|Rev 16:12
n|The two hundred million horsemen join the war at Armageddon.|Rev 9:16.1; Rev 16:12.1
n|They were made ready for one hour and day and month and year.|Rev 9:15.1
l|These are real horses. They come from the east, and the land with the most horses is Mongolia.|revelation/25
c|Many people say China. The Bible does not name it. It says only the east, the rising of the sun.
# frogs|Three spirits like frogs|Revelation 16:13-14|They come out of the mouths of the dragon, the beast and the false prophet, and go out to gather the kings of the whole world.|Rev 16:13-16|Rev 16:13-14|revanim:gather
n|Three unclean spirits work signs to bring the kings together for war.|Rev 16:13.1
v|In the middle of this the Lord says: Behold, I come as a thief. Blessed is he who watches.|Rev 16:15
n|This word is for believers who are still on the earth.|Rev 16:15.1
# armies|Three armies meet in one place|Armageddon|Antichrist comes from the west, Russia from the north, and the horsemen from the east. All of them meet in the land of Israel.|Rev 16:14-16; Rev 19:19; Zec 14:2; Dan 11:44-45|Rev 16:16|map
n|Armageddon means the mountain of Megiddo, a place of slaughter.|Rev 16:16.1; Rev 16:16.2
l|There are three groups: the west under Antichrist, the north with Russia, and the east. The United States is not among them.|revelation/48; revelation/50
v|The army from the far north and the horsemen from the east are two different armies.|Ezk 38:15; Rev 16:12
n|Antichrist kills two thirds of the Jews in the land. One third is brought through.|Zec 14:2.1
# shake|God fights against them|Ezekiel 38:18-22|The earth shakes, and each man’s sword is against his brother. God rains down hail, fire and brimstone. The same things come with the seventh bowl.|Ezk 38:18-23; Rev 16:17-21; Zec 14:12-13|Ezk 38:19-22|revanim:bowls
v|Ezekiel has a great quake, swords against brothers, hail, fire and brimstone.|Ezk 38:19-22
v|Revelation has the greatest earthquake ever, and hailstones as heavy as a talent.|Rev 16:18; Rev 16:21
# rider|Heaven opens|Revelation 19:11-16|The Lord Jesus comes on a white horse, with His army in clean white linen. He is the Word of God, King of kings and Lord of lords.|Rev 19:11-16; Rev 17:14; Zec 14:3|Rev 19:11-14|revanim:armageddon
n|He comes to fight with Antichrist and his armies.|Rev 19:11.1
n|His army is the overcomers, who have just been at His wedding feast.|Rev 19:14.1
v|Those with Him are called, chosen and faithful.|Rev 17:14
# press|The winepress is trodden|182 miles|Blood flows for 1,600 stadia, from Bozrah in the south to Armageddon in the north.|Rev 14:18-20; Isa 63:1-6; Jol 3:9-14; Rev 19:15|Rev 14:20|map
n|1,600 stadia is about 182 miles, the distance from Bozrah to Armageddon.|Rev 14:20.3
n|The winepress is the place of the battle, the valley of Jehoshaphat.|Rev 14:19.1; Jol 3:2.1
v|He comes from Bozrah in red garments. He has trodden the winepress alone.|Isa 63:1-3
# birds|The supper for the birds|Ezekiel 39 and Revelation 19|God calls the birds to eat what is left of the armies. Israel burns the weapons for seven years and buries the dead for seven months.|Rev 19:17-21; Ezk 39:4-6; Ezk 39:9-16; Ezk 39:17-20|Ezk 39:17-18|revanim:armageddon
v|Both chapters call the birds to the same kind of feast.|Ezk 39:17-20; Rev 19:17-18
v|The burial place is called the valley of Hamon-gog.|Ezk 39:11-12
n|This is one reason to read Ezekiel 38 and 39 and Armageddon as one war.|Ezk 38:2.1
@ end
# lake|The beast and the false prophet|Revelation 19:20|Both are seized and thrown alive into the lake of fire. He is broken without human hands, just as Daniel said.|Rev 19:19-20; Dan 7:11; Dan 7:26; Dan 8:25; Dan 11:45; 2Th 2:8|Rev 19:20|revanim:armageddon
v|He comes to his end, and no one helps him.|Dan 11:45
v|He is broken without hands.|Dan 8:25
v|The Lord slays him by the breath of His mouth.|2Th 2:8
n|They are the first two in the lake of fire.|Rev 19:20.1
# mountain|The stone fills the whole earth|Daniel 2 and 7|The statue is gone like chaff. The Son of Man receives the kingdom, and the saints possess it with Him.|Dan 2:35; Dan 2:44; Dan 7:13-14; Dan 7:18; Dan 7:22; Dan 7:27; Rev 11:15|Dan 7:13-14|beasts:stone
n|The Son of Man is Christ. He ascended, and God gave Him the kingdom. When He comes back, He rules the whole world.|Dan 7:13.1; Dan 7:14.1
v|The kingdom of the world has become the kingdom of our Lord and of His Christ.|Rev 11:15
# olives|His feet on the Mount of Olives|Zechariah 14|The mountain splits in two. Israel looks on the One whom they have pierced, and mourns, and is saved.|Zec 14:3-5; Zec 12:10; Rom 11:26; Act 1:11-12|Zec 14:4|revanim:olives
n|He comes back to the same mountain from which He went up.|Zec 14:4.1
v|All Israel will be saved.|Rom 11:26
# thousand|Where everyone is for 1,000 years|Revelation 20:1-6|Overcomers reign with Christ. Israel and the sheep live on the earth. Satan is in the abyss, and the lost who died wait in Hades.|Rev 20:1-6; Mat 25:31-34; Mat 25:30; Isa 60:10-12|Rev 20:4|revanim:where
v|The overcomers live and reign with Christ for a thousand years.|Rev 20:4; Rev 20:6
n|Believers who were not faithful are in the outer darkness. They are saved, but disciplined for a time.|Mat 22:13.2; Mat 25:30.2
v|Israel serves God and leads the nations.|Isa 60:10-12; Zec 8:23
v|The nations who were like sheep inherit the kingdom on the earth.|Mat 25:34
v|Satan is bound in the abyss, and the beast and the false prophet are in the lake of fire.|Rev 20:1-3; Rev 19:20
v|The rest of the dead do not live again until the thousand years are finished.|Rev 20:5
n|The goats go into the lake of fire before the thousand years begin.|Mat 25:41.1
# loosed|Gog and Magog, one last time|After the thousand years|Satan is let out and deceives the nations again. Fire comes down, and he is thrown into the lake of fire for good.|Rev 20:7-10|Rev 20:7-9|revanim:loosed
n|This is another war, after the kingdom. Ezekiel 38 and 39 comes before it.|Rev 20:8.1
n|Satan joins the beast and the false prophet in the lake of fire.|Rev 20:10.1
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
    cur.lines.push({ k, text, refs: k === 'n' || k === 'l' ? [] : parseRefs(src || ''), notes: k === 'n' ? list : [], ls: k === 'l' ? list : [] });
  }
}
for (const c of CHAPTERS) c.steps = STEPS.filter((s) => s.ch === c);

// The questions people ask first, with the step that answers each
export const ASK = `
Is it ten heads, or ten horns?|Ten horns on seven heads. The horns are ten kings together. The heads are seven Caesars in a row.|toes
Is Antichrist from Greece or from Rome?|Both. Daniel 8 brings him out of Greece. Daniel 7 and Revelation 17 put him on the throne of Rome.|both
Why does the Bible say seven mountains?|It is Rome, the city on seven hills. Everyone in John’s day knew it by that name.|city
Is the small horn a country or a person?|A person. In Daniel 8 it is Antiochus, and in Daniel 7 it is Antichrist.|eleventh
Is Antichrist one of the ten kings?|He comes up among them, after them, as an eleventh.|eleventh
Which three kings does he bring down?|The Bible does not say which three, or exactly when.|three
How do the ten become one?|They have one mind and give their power to the beast. God puts it into their hearts.|mind
Which countries are the ten?|The lands of the old Roman Empire. The Bible gives no list.|where
Who is the eighth king?|The body of the seventh Caesar with the spirit of the fifth, Nero.|eighth
Does he come from the sea or from the abyss?|Both. His body comes from the nations around the sea, and his spirit from the abyss.|sand
Is Daniel 8 about the past or the future?|Both. Antiochus did it in the past, and he is a picture of Antichrist.|type
Are Russia and China in it?|Russia fits the far north. For the east, the Bible names no country.|armies
Is Ezekiel 38 the same as Armageddon?|Probably. The same enemies, the same storm from God, and the same supper for the birds.|names`.trim().split('\n').map((l) => { const [q, a, id] = l.split('|'); return { q, a, s: STEPS.find((s) => s.id === id) }; });
