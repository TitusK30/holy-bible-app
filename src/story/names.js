// A wall of the names of God, of Christ and of the Spirit, in the order they first appear in the Bible.
import { parseRefs, lines } from './data.js';
import { P, $, h, esc, hue, calm, seg } from './fx.js';

// name | size 1-3 | first place | in the original | what it says | more verses
const list = (g, s) => lines(s).map(([t, z, r, or, line, more]) => { const m = /^([\u0590-\u05ff\u0370-\u03ff\u1f00-\u1fff ,·]+) (.+)$/.exec(or || ''); return { g, t, z: +z, r: parseRefs(r)[0], sc: m?.[1] || '', tr: m?.[2] || or || '', line, more: parseRefs(more) }; });
export const NGROUPS = [{ id: 'god', name: 'God', hue: 42 }, { id: 'christ', name: 'Christ', hue: 350 }, { id: 'spirit', name: 'The Spirit', hue: 200 }];
export const NAMES = [
  ...list('god', `
God|3|Gen 1:1|אֱלֹהִים Elohim|The Mighty One. The Hebrew word is plural in form, and the first verb with it is singular.|Deu 6:4
Jehovah|3|Gen 2:4|יהוה YHWH|He who was, who is, and who will be: the name He gave to His own people.|Exo 3:14-15
God the Most High|2|Gen 14:18|אֵל עֶלְיוֹן El Elyon|High above all, Possessor of heaven and earth.|Psa 91:1
The Lord Jehovah|1|Gen 15:2|אֲדֹנָי יהוה Adonai YHWH|Master and Owner. Abraham calls Him this while he waits for a son.|Isa 61:1
The God who reveals Himself|1|Gen 16:13|אֵל רֳאִי El Roi|Hagar's name for Him, by a well in the desert. She was seen, and she saw.|
The All-sufficient God|3|Gen 17:1|אֵל שַׁדַּי El Shaddai|He has everything we need and never runs out.|Gen 28:3
The Judge of all the earth|1|Gen 18:25||Abraham's plea for Sodom: this Judge always does right.|Heb 12:23
The Eternal God|2|Gen 21:33|אֵל עוֹלָם El Olam|Without beginning and without end.|Isa 40:28; Psa 90:2
Jehovah-jireh|2|Gen 22:14|יהוה יִרְאֶה YHWH Yireh|Jehovah will provide: a ram in the place of Isaac.|Rom 8:32
The God of Abraham, Isaac and Jacob|1|Exo 3:6||God ties His name to people, and stays with them.|Mat 22:32
The Shepherd|2|Gen 49:24|רֹעֶה Roeh|Jacob says it at the end of his life. David later made a song of it.|Psa 23:1; Psa 80:1
I AM WHO I AM|3|Exo 3:14|אֶהְיֶה אֲשֶׁר אֶהְיֶה Ehyeh asher ehyeh|He depends on nothing. Whatever we need, He is.|Jhn 8:58
Jehovah who heals you|2|Exo 15:26|יהוה רֹפְאֶךָ YHWH Rophe|Said beside bitter water that had just turned sweet.|Psa 103:3
Jehovah-nissi|2|Exo 17:15|יהוה נִסִּי YHWH Nissi|Jehovah my banner: the victory is His.|
A jealous God|1|Exo 20:5|אֵל קַנָּא El Qanna|He loves too much to share His people with idols.|Exo 34:14
Jehovah who sanctifies you|1|Exo 31:13|יהוה מְקַדִּשְׁכֶם YHWH Meqaddishkem|He sets His people apart, and makes them holy Himself.|
The living God|1|Deu 5:26|אֱלֹהִים חַיִּים Elohim Chayyim|Not an image or an idea, but a God who speaks and acts.|1Th 1:9
The Rock|3|Deu 32:4|הַצּוּר HaTsur|His work is perfect. You can stand on Him.|Psa 18:2; 1Co 10:4
Jehovah-shalom|2|Jdg 6:24|יהוה שָׁלוֹם YHWH Shalom|Jehovah is peace, said to a frightened man.|Eph 2:14
Jehovah of hosts|2|1Sa 1:3|יהוה צְבָאוֹת YHWH Tsevaot|Lord of all the armies of heaven.|Psa 46:7
My Fortress|1|2Sa 22:2|מְצוּדָה Metsudah|David's word for Him after years in caves and strongholds.|Psa 91:2
My Redeemer|2|Job 19:25|גֹּאֵל Goel|The kinsman who buys back what was lost. Job knew that He lives.|Isa 41:14; Rut 4:14
The King of glory|2|Psa 24:7|מֶלֶךְ הַכָּבוֹד Melek HaKavod|Lift up your heads, O gates.|
The God of glory|1|Psa 29:3|אֵל הַכָּבוֹד El HaKavod|He appeared to Abraham, and Abraham left everything.|Act 7:2
Our dwelling place|1|Psa 90:1|מָעוֹן Maon|Moses, who never had a settled home, calls God his home.|
The Creator|2|Ecc 12:1|בּוֹרֵא Bore|He made the ends of the earth, and He is not weary.|Isa 40:28
Your Husband|1|Isa 54:5|בֹּעֵל Boel|Your Maker, and the One who loves you.|Hos 2:16
Our Potter|1|Isa 64:8|יֹצֵר Yotser|We are the clay.|Rom 9:21
The fountain of living waters|2|Jer 2:13|מְקוֹר מַיִם חַיִּים Meqor mayim chayyim|His people left Him for broken cisterns.|Jhn 4:14
Jehovah our righteousness|2|Jer 23:6|יהוה צִדְקֵנוּ YHWH Tsidqenu|He Himself is what makes us right.|1Co 1:30
Jehovah Is There|2|Ezk 48:35|יהוה שָׁמָּה YHWH Shammah|The last words of Ezekiel, and the name of a city.|Rev 21:3
The Ancient of Days|2|Dan 7:9|עַתִּיק יוֹמִין Attiq Yomin|White as snow, on a throne of fire.|Dan 7:13
Our Father|3|Mat 6:9|Πάτερ ἡμῶν Pater hemon|Jesus taught us to begin here.|Isa 63:16; Jhn 20:17
Abba|2|Mrk 14:36|Αββα Abba|A child's word for father. Jesus used it in Gethsemane, and now we can.|Rom 8:15; Gal 4:6
The God of peace|1|Rom 15:33|Θεὸς τῆς εἰρήνης Theos tes eirenes|He will crush Satan under your feet.|Rom 16:20
The God of all comfort|1|2Co 1:3|Θεὸς πάσης παρακλήσεως Theos pases parakleseos|He comforts us so that we can comfort others.|
The Father of lights|1|Jas 1:17|Πατὴρ τῶν φώτων Pater ton photon|With Him there is no change, and no shadow.|
The Almighty|2|Rev 1:8|Παντοκράτωρ Pantokrator|He who is and who was and who is coming.|Rev 4:8
Your Father|2|Deu 32:6|אָבִיךָ Avikha|Moses asks Israel if this is how they repay Him: is He not the Father who made you?|Isa 63:16; Mal 2:10
Your shield|2|Gen 15:1|מָגֵן Magen|The first words of God to Abraham in a vision: do not fear.|Psa 3:3; Psa 84:11
God, Possessor of heaven and earth|2|Gen 14:19|קֹנֵה שָׁמַיִם וָאָרֶץ Qoneh shamayim va'arets|Melchizedek blesses Abram with it. Everything belongs to Him.|Psa 24:1
The God of heaven|1|Gen 24:7|אֱלֹהֵי הַשָּׁמַיִם Elohe hashamayim|An old servant on a long road, sure that He would send His angel ahead.|Neh 1:4
The Dread of Isaac|1|Gen 31:42|פַּחַד יִצְחָק Pachad Yitzchak|Jacob's name for the God his father trembled before.|
The God of Bethel|1|Gen 31:13|הָאֵל בֵּית־אֵל Ha'El Beth-El|The God who met Jacob at the stairway, and kept every promise.|Gen 35:7
God, the God of Israel|1|Gen 33:20|אֵל אֱלֹהֵי יִשְׂרָאֵל El Elohe Yisrael|Jacob, newly named Israel, builds an altar and gives God that same name.|
The Mighty One of Jacob|2|Gen 49:24|אֲבִיר יַעֲקֹב Avir Yaaqov|Jacob remembers the hands that held him up.|Isa 49:26; Psa 132:2
My strength and song|2|Exo 15:2|עָזִּי וְזִמְרָת Azzi vezimrat|Sung on the far shore of the sea, with Egypt behind.|Psa 118:14
My Salvation|2|Exo 15:2|יְשׁוּעָה Yeshuah|The same word as the name Jesus.|Psa 27:1; Isa 12:2
A Man of war|1|Exo 15:3|אִישׁ מִלְחָמָה Ish milchamah|Jehovah is His name. He fought for them, and they were quiet.|
The God of the spirits of all flesh|1|Num 16:22|אֱלֹהֵי הָרוּחֹת לְכָל־בָּשָׂר Elohe haruchot|Moses and Aaron fall on their faces and plead for the whole crowd.|
God of gods and Lord of lords|2|Deu 10:17|אֱלֹהֵי הָאֱלֹהִים וַאֲדֹנֵי הָאֲדֹנִים Elohe ha'elohim va'adone ha'adonim|The great, mighty and awesome God, who takes no bribe and loves the stranger.|Rev 17:14
A consuming fire|2|Deu 4:24|אֵשׁ אֹכְלָה Esh okhelah|His love is so strong that nothing false can stand next to it.|Heb 12:29
The Lord of all the earth|1|Jos 3:11|אֲדוֹן כָּל־הָאָרֶץ Adon kol ha'arets|The ark goes ahead into the Jordan, and the water stops.|Zec 4:14
The horn of my salvation|1|2Sa 22:3|קֶרֶן יִשְׁעִי Qeren yishi|David's song, after Jehovah delivered him from all his enemies.|Luk 1:69
The Holy One|2|Job 6:10|קָדוֹשׁ Qadosh|Job, in pain, still says he has not denied His words.|Hos 11:9; Hab 3:3
My portion|1|Psa 16:5|חֶלְקִי Cheleqi|Jehovah is the portion of my inheritance and my cup.|Psa 73:26
My King|2|Psa 5:2|מַלְכִּי Malki|Listen to my cry, my King and my God.|Psa 44:4
My Light|2|Psa 27:1|אוֹרִי Ori|Jehovah is my light and my salvation. Whom shall I fear?|Mic 7:8
My Helper|1|Psa 33:20|עֶזְרֵנוּ Ezrenu|Our soul waits for Jehovah. He is our help and our shield.|Heb 13:6
My Refuge|2|Psa 46:1|מַחֲסֶה Machseh|God is our refuge and strength, a very present help in trouble.|Psa 91:2
The One who hears prayer|2|Psa 65:2|שֹׁמֵעַ תְּפִלָּה Shomea tefillah|Unto You all flesh will come.|1Jn 5:14
The Holy One of Israel|2|Psa 71:22|קְדוֹשׁ יִשְׂרָאֵל Qedosh Yisrael|Isaiah returns to this name again and again.|Isa 1:4; Isa 41:14
Our Maker|1|Psa 95:6|עֹשֵׂנוּ Osenu|Come, let us bow down and kneel before Jehovah our Maker.|Job 35:10; Isa 54:5
The high and exalted One|2|Isa 57:15|רָם וְנִשָּׂא Ram venissa|He lives forever, and still lives with the crushed and lowly.|
The King of the ages|2|1Ti 1:17|βασιλεὺς τῶν αἰώνων basileus ton aionon|Incorruptible, invisible, the only God.|1Ti 6:15
God our Savior|1|1Ti 1:1|Θεὸς σωτήρ Theos soter|Paul begins by saying who sent him.|1Ti 2:3; Tit 3:4
The only wise God|1|Rom 16:27|μόνος σοφὸς Θεός monos sophos Theos|Paul's letter closes with praise to Him through Jesus Christ.|
The Father of compassions|2|2Co 1:3|ὁ πατὴρ τῶν οἰκτιρμῶν ho pater ton oiktirmon|Paired with the God of all comfort, in the same sentence.|
The Father of glory|1|Eph 1:17|ὁ πατὴρ τῆς δόξης ho pater tes doxes|Paul prays that we receive a spirit of wisdom and revelation from Him.|
The God of hope|1|Rom 15:13|ὁ Θεὸς τῆς ἐλπίδος ho Theos tes elpidos|May He fill you with all joy and peace in believing.|
The God of grace|1|1Pe 5:10|ὁ Θεὸς πάσης χάριτος ho Theos pases charitos|After you have suffered a little, He will perfect, establish and strengthen you.|
The faithful Creator|1|1Pe 4:19|πιστὸς κτίστης pistos ktistes|Entrust your souls to Him while you suffer.|
The Father of spirits|1|Heb 12:9|ὁ πατὴρ τῶν πνευμάτων ho pater ton pneumaton|We submit to Him, and live.|
The true God|1|1Jn 5:20|ὁ ἀληθινὸς Θεός ho alethinos Theos|The true God and eternal life.|Jhn 17:3
God is love|3|1Jn 4:8|ὁ Θεὸς ἀγάπη ἐστίν ho Theos agape estin|Not only that He loves. Love is what He is.|1Jn 4:16
God is light|2|1Jn 1:5|ὁ Θεὸς φῶς ἐστιν ho Theos phos estin|In Him there is no darkness at all.|Jas 1:17
The Alpha and the Omega|3|Rev 1:8|τὸ Ἄλφα καὶ τὸ Ὦ to Alpha kai to O|First and last letters of the Greek alphabet: He is every letter between.|Rev 21:6; Rev 22:13
The One who is, and was, and is coming|2|Rev 1:4|ὁ ὢν καὶ ὁ ἦν καὶ ὁ ἐρχόμενος ho on kai ho en kai ho erchomenos|The Greek echoes Jehovah, the One who is.|Exo 3:14`),
  ...list('christ', `
The seed of the woman|2|Gen 3:15|זֶרַע Zera|The first promise of Him, on the day man fell.|Gal 4:4
The Angel of Jehovah|1|Gen 16:7|מַלְאַךְ יהוה Malak YHWH|Sent by God, and yet speaking as God.|Exo 3:2
Shiloh|1|Gen 49:10|שִׁילֹה Shiloh|The One to whom the scepter belongs.|
The Star out of Jacob|1|Num 24:17|כּוֹכָב Kokav|Balaam saw Him from far away.|Mat 2:2
The Captain of Jehovah's army|1|Jos 5:14|שַׂר־צְבָא־יהוה Sar tseva YHWH|Joshua took off his sandals before Him.|
God's Anointed|2|Psa 2:2|מָשִׁיחַ Mashiach|The nations rage against Him, and He is King all the same.|Act 4:26-27
Beloved|1|Isa 5:1|יָדִיד Yadid|"This is My Son, the Beloved."|Mat 3:17
The Shoot of Jehovah|2|Isa 4:2|צֶמַח Tsemach|New life from God, beautiful and glorious.|Jer 23:5; Zec 6:12
Immanuel|3|Isa 7:14|עִמָּנוּ אֵל Immanu El|God with us. Matthew writes it Emmanuel.|Mat 1:23
Wonderful Counselor|3|Isa 9:6|פֶּלֶא יוֹעֵץ Pele Yoets|He knows what to do, and He is a wonder Himself.|
Mighty God|3|Isa 9:6|אֵל גִּבּוֹר El Gibbor|A child is born, and this is His name.|
Eternal Father|2|Isa 9:6|אֲבִי־עַד Avi Ad|A Son is given, and this too is His name.|Jhn 14:9
Prince of Peace|3|Isa 9:6|שַׂר־שָׁלוֹם Sar Shalom|His government and His peace never stop growing.|Eph 2:14
The precious cornerstone|2|Isa 28:16|פִּנָּה Pinnah|Laid in Zion. Builders rejected Him, and God built on Him.|1Pe 2:6-7; Psa 118:22
My Servant|2|Isa 42:1|עַבְדִּי Avdi|He will not break a bruised reed.|Mat 12:18-20
A man of sorrows|1|Isa 53:3|אִישׁ מַכְאֹבוֹת Ish makhovot|Acquainted with grief, and they were our griefs.|Isa 53:4
Son of Man|3|Dan 7:13|בַּר אֱנָשׁ Bar Enash|The name Jesus used most for Himself.|Mat 8:20; Act 7:56
Messiah the Prince|2|Dan 9:25|מָשִׁיחַ נָגִיד Mashiach Nagid|The Anointed. In Greek, Christ.|Jhn 1:41
The Desire of all the nations|1|Hag 2:7|חֶמְדָּה Chemdah|Whether they know it or not, He is what they long for.|
The Sun of righteousness|2|Mal 4:2|שֶׁמֶשׁ צְדָקָה Shemesh Tsedaqah|Healing in His wings: the last promise before the long silence.|Luk 1:78
Jesus|3|Mat 1:1|Ἰησοῦς Iesous|Jehovah the Savior.|Mat 1:21; Php 2:9-11
Christ|3|Mat 1:1|Χριστός Christos|The Anointed One, commissioned by God.|Mat 16:16
Son of David|2|Mat 1:1|υἱὸς Δαυίδ huios Dauid|Heir of the throne. Blind men called Him this before the teachers did.|Mrk 10:47
King of the Jews|1|Mat 2:2|βασιλεὺς τῶν Ἰουδαίων basileus ton Ioudaion|Asked by wise men at His birth, and nailed above His head at His death.|Jhn 19:19
Son of God|3|Mat 4:3|υἱὸς τοῦ Θεοῦ huios tou Theou|The tempter doubted it. The centurion at the cross confessed it.|Mat 27:54; Jhn 20:31
Teacher|1|Mat 8:19|διδάσκαλος didaskalos|He spoke with authority.|Jhn 13:13
Physician|1|Mat 9:12|ἰατρός iatros|For the sick, not for those who think they are well.|
The Bridegroom|2|Mat 9:15|νυμφίος nymphios|Where He is, no one can mourn.|Mat 25:1; Jhn 3:29
The Holy One of God|1|Mrk 1:24|ὁ ἅγιος τοῦ Θεοῦ ho hagios tou Theou|Even a demon knew it.|Jhn 6:69
The rising sun|1|Luk 1:78|ἀνατολή anatole|Light for people sitting in the dark.|
Savior|3|Luk 2:11|σωτήρ soter|Good news of great joy, told to shepherds.|Jhn 4:42
The Word|3|Jhn 1:1|ὁ Λόγος ho Logos|God speaking, God expressed.|Rev 19:13
The only begotten Son|2|Jhn 1:18|μονογενής monogenes|He made known the God no one had seen.|Jhn 3:16
The Lamb of God|3|Jhn 1:29|ὁ ἀμνὸς τοῦ Θεοῦ ho amnos tou Theou|He takes away the sin of the world.|Rev 5:6
The bread of life|2|Jhn 6:35|ὁ ἄρτος τῆς ζωῆς ho artos tes zoes|Come, and never be hungry.|
The light of the world|2|Jhn 8:12|τὸ φῶς τοῦ κόσμου to phos tou kosmou|Follow Him, and you will not walk in darkness.|
The door|1|Jhn 10:7|ἡ θύρα he thyra|In, and out, and find pasture.|Jhn 10:9
The good Shepherd|2|Jhn 10:11|ὁ ποιμὴν ὁ καλός ho poimen ho kalos|He lays down His life for the sheep.|Heb 13:20; 1Pe 5:4
The resurrection and the life|2|Jhn 11:25|ἡ ἀνάστασις καὶ ἡ ζωή he anastasis kai he zoe|Not only something He does. It is who He is.|
The way, the reality and the life|2|Jhn 14:6|ὁδός, ἀλήθεια, ζωή hodos, aletheia, zoe|No one comes to the Father except through Him.|
The true vine|2|Jhn 15:1|ἡ ἄμπελος ἡ ἀληθινή he ampelos he alethine|We are the branches. Abide.|
The Author of life|1|Act 3:15|ἀρχηγὸς τῆς ζωῆς archegos tes zoes|They killed Him, and God raised Him.|
Lord of all|2|Act 10:36|πάντων Κύριος panton Kyrios|Jew and Gentile alike.|Rom 10:12
The Firstborn|1|Rom 8:29|πρωτότοκος prototokos|Of all creation, from the dead, and among many brothers.|Col 1:15; Col 1:18
The Deliverer|1|Rom 11:26|ὁ Ῥυόμενος ho Rhyomenos|He will come out of Zion, and all Israel will be saved.|
God's power and God's wisdom|1|1Co 1:24|δύναμις, σοφία dynamis, sophia|Christ crucified, who looked weak and foolish.|1Co 1:30
Our Passover|1|1Co 5:7|πάσχα pascha|Sacrificed, so that we can keep the feast.|
The last Adam|2|1Co 15:45|ὁ ἔσχατος Ἀδάμ ho eschatos Adam|He ended the old race and began a new one.|
The Head|2|Eph 1:22|κεφαλή kephale|Head over all things to the church, which is His Body.|Col 1:18
Our peace|1|Eph 2:14|ἡ εἰρήνη ἡμῶν he eirene hemon|He broke down the wall.|
The hope of glory|1|Col 1:27|ἡ ἐλπὶς τῆς δόξης he elpis tes doxes|Christ in you.|
Our life|1|Col 3:4|ἡ ζωὴ ἡμῶν he zoe hemon|When He is manifested, we will be too.|Php 1:21
The one Mediator|1|1Ti 2:5|μεσίτης mesites|Between God and men, Himself a man.|Heb 8:6
Our great God and Savior|2|Tit 2:13|ὁ μέγας Θεὸς καὶ σωτήρ ho megas Theos kai soter|The blessed hope we are waiting for.|
High Priest|2|Heb 2:17|ἀρχιερεύς archiereus|Merciful and faithful. He has been where we are.|Heb 4:14-16
The Forerunner|1|Heb 6:20|πρόδρομος prodromos|Gone in ahead of us, and for us.|
The Author and Perfecter of our faith|1|Heb 12:2|ἀρχηγὸς καὶ τελειωτής archegos kai teleiotes|He starts it, and He finishes it.|
The Chief Shepherd|1|1Pe 5:4|ἀρχιποίμην archipoimen|He is coming with an unfading crown.|
Our Advocate|1|1Jn 2:1|παράκλητος parakletos|Beside the Father, on our side.|
The Lion of the tribe of Judah|2|Rev 5:5|ὁ λέων ho leon|John turned to see the Lion, and saw a Lamb.|Gen 49:9
The First and the Last|2|Rev 1:17|ὁ πρῶτος καὶ ὁ ἔσχατος ho protos kai ho eschatos|Do not fear.|Rev 22:13
The Amen|1|Rev 3:14|ὁ Ἀμήν ho Amen|Firm, faithful, true.|2Co 1:20
Faithful and True|1|Rev 19:11|πιστὸς καὶ ἀληθινός pistos kai alethinos|On a white horse, with heaven open.|
King of kings and Lord of lords|3|Rev 17:14|βασιλεὺς βασιλέων basileus basileon|Written on His garment and on His thigh.|Rev 19:16
The bright morning star|2|Rev 22:16|ὁ ἀστὴρ ὁ πρωϊνός ho aster ho proinos|He appears just before the day.|2Pe 1:19
The Angel who has redeemed me|2|Gen 48:16|הַמַּלְאָךְ הַגֹּאֵל Hamalakh hagoel|Jacob, dying, blesses Joseph's sons in the name of the Angel who rescued him all his life.|
The Stone of Israel|2|Gen 49:24|אֶבֶן יִשְׂרָאֵל Even Yisrael|One of the first places the Bible names Him a stone.|Dan 2:34; 1Pe 2:4
A Prophet like Moses|2|Deu 18:15|נָבִיא Navi|Jehovah will raise one up from among their brothers. Listen to Him.|Act 3:22; Jhn 6:14
The Seed of Abraham|2|Gen 22:18|זֶרַע Zera|In your seed all the nations will be blessed. Paul says the seed is one: Christ.|Gal 3:16
Wisdom|2|Pro 8:22|חָכְמָה Chokmah|She was there before the earth. Paul later says Christ became wisdom to us.|1Co 1:30
Your Holy One|2|Psa 16:10|חֲסִידְךָ Chasidekha|You will not leave my soul in Sheol. Peter preached it on the day of Pentecost.|Act 2:27; Act 13:35
The Son|2|Psa 2:12|בַּר Bar|Kiss the Son, lest He be angry. Blessed are all who take refuge in Him.|Heb 1:5
My Lord|2|Psa 110:1|אֲדֹנִי Adoni|David calls his own descendant his Lord. Jesus asked the teachers how that could be.|Mat 22:44
A Priest forever|3|Psa 110:4|כֹּהֵן לְעוֹלָם Kohen leolam|According to the order of Melchizedek, with an oath.|Heb 7:17
The Rose of Sharon|2|Sng 2:1|חֲבַצֶּלֶת הַשָּׁרוֹן Chavatselet hasharon|His Bride calls Him this, and a lily of the valleys.|
Distinguished among ten thousand|2|Sng 5:10|דָּגוּל מֵרְבָבָה Dagul merevavah|Radiant and ruddy, and she says He is altogether lovely.|Sng 5:16
The Root of Jesse|2|Isa 11:10|שֹׁרֶשׁ יִשַׁי Shoresh Yishai|A Shoot from the stump, and a Root that stands as a banner for the peoples.|Isa 11:1; Rom 15:12
The Arm of Jehovah|2|Isa 53:1|זְרוֹעַ יהוה Zeroa YHWH|To whom has it been revealed? Then the chapter shows Him bearing our sins.|
A light to the nations|2|Isa 42:6|אוֹר גּוֹיִם Or goyim|Given as a covenant for the people, to open blind eyes.|Isa 49:6; Luk 2:32
The righteous Shoot|2|Jer 23:5|צֶמַח צַדִּיק Tsemach tsaddiq|A King who will reign wisely, and do justice and righteousness in the land.|Zec 3:8; Zec 6:12
The Stone cut out without hands|2|Dan 2:34|אֶבֶן Even|It struck the great image, and became a mountain that filled the earth.|Dan 2:44-45
The Ruler in Israel|2|Mic 5:2|מוֹשֵׁל Moshel|Out of Bethlehem, whose goings forth are from of old, from the days of eternity.|Mat 2:6
The man who is My Fellow|2|Zec 13:7|גֶּבֶר עֲמִיתִי Gever amiti|Strike the Shepherd, and the sheep will be scattered.|Mat 26:31
Your King|2|Zec 9:9|מַלְכֵּךְ Malkekh|Righteous and having salvation, lowly, riding on a donkey.|Mat 21:5
The Messenger of the covenant|2|Mal 3:1|מַלְאַךְ הַבְּרִית Malakh habberit|The Lord whom you seek will suddenly come to His temple.|
The Nazarene|1|Mat 2:23|Ναζωραῖος Nazoraios|He grew up in an unlikely town. Nathanael scoffed at it.|Jhn 1:46
The Beloved Son|3|Mat 3:17|ὁ υἱός μου ὁ ἀγαπητός ho huios mou ho agapetos|The Father's voice at the Jordan: in Him I have found My delight.|Mat 17:5
The Coming One|1|Mat 11:3|ὁ ἐρχόμενος ho erchomenos|John asks it from prison: are You the One who is coming?|Jhn 11:27
The Lord of the Sabbath|1|Mat 12:8|κύριος τοῦ σαββάτου kyrios tou sabbatou|Rest is not a rule. It is a Person.|Mrk 2:28
The Lord of the harvest|1|Mat 9:38|κύριος τοῦ θερισμοῦ kyrios tou therismou|Ask Him to send out workers.|
Lord|3|Mat 7:21|Κύριος Kyrios|The word the New Testament uses to translate Jehovah, said of Jesus again and again.|Act 2:36; Php 2:11
Master|1|Luk 5:5|ἐπιστάτα epistata|Said by Peter after a night of catching nothing. Then the nets broke.|
The Son of the Most High|2|Luk 1:32|υἱὸς ὑψίστου huios hypsistou|Gabriel to Mary: He will be great, and the Lord God will give Him the throne of David.|
The Horn of salvation|1|Luk 1:69|κέρας σωτηρίας keras soterias|Zechariah's song after his tongue was loosed.|2Sa 22:3
The Consolation of Israel|1|Luk 2:25|παράκλησις τοῦ Ἰσραήλ paraklesis tou Israel|Simeon waited for Him in the temple, and held Him in his arms.|
Rabbi|1|Jhn 1:38|ῥαββί rhabbi|Two disciples asked where He was staying. He said, Come and see.|Jhn 20:16
The Messiah|2|Jhn 1:41|Μεσσίας Messias|Andrew tells his brother: we have found Him.|Jhn 4:25
The King of Israel|2|Jhn 1:49|βασιλεὺς τοῦ Ἰσραήλ basileus tou Israel|Nathanael's confession, under the fig tree.|Jhn 12:13
The Savior of the world|2|Jhn 4:42|ὁ σωτὴρ τοῦ κόσμου ho soter tou kosmou|Said by Samaritans who heard Him for themselves.|1Jn 4:14
The living bread|2|Jhn 6:51|ὁ ἄρτος ὁ ζῶν ho artos ho zon|Whoever eats this bread will live forever.|Jhn 6:35
Rivers of living water|2|Jhn 7:38|ποταμοὶ ὕδατος ζῶντος potamoi hydatos zontos|He said it on the last day of the feast, about the Spirit.|Jhn 4:14
The Holy and Righteous One|1|Act 3:14|ὁ ἅγιος καὶ δίκαιος ho hagios kai dikaios|Peter to the crowd: you denied Him, and asked for a murderer.|Act 7:52
The Second Man|1|1Co 15:47|ὁ δεύτερος ἄνθρωπος ho deuteros anthropos|The first man was out of the earth, the second out of heaven.|
The Firstfruits|2|1Co 15:20|ἀπαρχή aparche|Christ is risen, the first of a harvest still to come.|1Co 15:23
The Foundation|2|1Co 3:11|θεμέλιον themelion|No one can lay another foundation than the one laid, Jesus Christ.|
The Lord of glory|2|1Co 2:8|ὁ Κύριος τῆς δόξης ho Kyrios tes doxes|If the rulers had known, they would not have crucified Him.|Jas 2:1
Our righteousness, sanctification and redemption|2|1Co 1:30|δικαιοσύνη, ἁγιασμός, ἀπολύτρωσις dikaiosyne, hagiasmos, apolytrosis|Out of God you are in Christ Jesus. He became these to us.|
One Husband|1|2Co 11:2|ἑνὶ ἀνδρί heni andri|Paul has betrothed you to Him, as a pure virgin.|Eph 5:25
The Image of the invisible God|3|Col 1:15|εἰκὼν τοῦ Θεοῦ τοῦ ἀοράτου eikon tou Theou tou aoratou|No one has seen God, and in Him God is seen.|2Co 4:4; Jhn 14:9
The Son of His love|2|Col 1:13|ὁ υἱὸς τῆς ἀγάπης αὐτοῦ ho huios tes agapes autou|He transferred us into His kingdom.|
The mystery of God|1|Col 2:2|τὸ μυστήριον τοῦ Θεοῦ to mysterion tou Theou|Christ Himself, in whom are hidden all the treasures of wisdom.|Col 4:3
The Righteous Judge|2|2Ti 4:8|ὁ δίκαιος κριτής ho dikaios krites|Paul looks ahead to the crown He will give on that day.|Act 17:31
The effulgence of God's glory|2|Heb 1:3|ἀπαύγασμα τῆς δόξης apaugasma tes doxes|As the sun's brightness is one with the sun.|
The Heir of all things|2|Heb 1:2|κληρονόμος πάντων kleronomos panton|Through whom also He made the ages.|Rom 8:17
The Apostle of our confession|1|Heb 3:1|ἀπόστολος apostolos|Sent from God, and also our High Priest.|
The surety of a better covenant|1|Heb 7:22|ἔγγυος enguos|Jesus has become the guarantee.|Heb 8:6
The great Shepherd of the sheep|2|Heb 13:20|ὁ ποιμὴν ὁ μέγας ho poimen ho megas|The God of peace brought Him up from the dead.|Jhn 10:11
The living Stone|2|1Pe 2:4|λίθος ζῶν lithos zon|Rejected by men, chosen and precious with God. We come to Him, and are built.|1Pe 2:5
The Shepherd and Overseer of your souls|2|1Pe 2:25|ποιμὴν καὶ ἐπίσκοπος poimen kai episkopos|You were like straying sheep, but now you have returned.|
The propitiation|2|1Jn 2:2|ἱλασμός hilasmos|For our sins, and not for ours only, but for the whole world.|1Jn 4:10
Eternal life|2|1Jn 1:2|ἡ ζωὴ ἡ αἰώνιος he zoe he aionios|The life which was with the Father was manifested to us.|1Jn 5:20
The Faithful Witness|2|Rev 1:5|ὁ μάρτυς ὁ πιστός ho martys ho pistos|With the Firstborn of the dead and the Ruler of the kings of the earth.|Rev 3:14
The Ruler of the kings of the earth|2|Rev 1:5|ὁ ἄρχων τῶν βασιλέων τῆς γῆς ho archon ton basileon tes ges|Who loves us and released us from our sins by His blood.|
The Living One|2|Rev 1:18|ὁ ζῶν ho zon|I was dead, and look, I am living forever and ever, and I have the keys of death and Hades.|
The Holy One and the True|2|Rev 3:7|ὁ ἅγιος, ὁ ἀληθινός ho hagios, ho alethinos|He has the key of David. What He opens, no one shuts.|
The Beginning of God's creation|1|Rev 3:14|ἡ ἀρχὴ τῆς κτίσεως τοῦ Θεοῦ he arche tes ktiseos tou Theou|Said to the church that was neither cold nor hot.|Col 1:15
The Root and the Offspring of David|2|Rev 22:16|ἡ ῥίζα καὶ τὸ γένος Δαυίδ he rhiza kai to genos Dauid|Both the One David came from, and the One who came from David.|Rev 5:5`),
  ...list('spirit', `
The Spirit of God|3|Gen 1:2|רוּחַ אֱלֹהִים Ruach Elohim|Brooding over the dark water, before there was light.|
The Spirit of Jehovah|2|Jdg 3:10|רוּחַ יהוה Ruach YHWH|He came upon the judges, and rested upon Christ.|Isa 11:2
The Spirit of grace|1|Zec 12:10|רוּחַ חֵן Ruach Chen|Poured out, so that they look on the One they pierced.|Heb 10:29
The Holy Spirit|3|Mat 1:18|Πνεῦμα Ἅγιον Pneuma Hagion|The name fills the New Testament from the first page.|Act 2:4
The Comforter|2|Jhn 14:16|Παράκλητος Parakletos|One called to our side, to be with us forever.|Jhn 14:26
The Spirit of reality|2|Jhn 14:17|Πνεῦμα τῆς ἀληθείας Pneuma tes aletheias|He guides us into all the reality.|Jhn 16:13
The Spirit of Jesus|1|Act 16:7|Πνεῦμα Ἰησοῦ Pneuma Iesou|The Spirit of the Man who suffered, leading His workers.|
The Spirit of life|2|Rom 8:2|Πνεῦμα τῆς ζωῆς Pneuma tes zoes|He frees us from the law of sin and of death.|
The Spirit of Christ|1|Rom 8:9|Πνεῦμα Χριστοῦ Pneuma Christou|To have Him is to belong to Christ.|
The life-giving Spirit|3|1Co 15:45|πνεῦμα ζωοποιοῦν pneuma zoopoioun|What the last Adam became.|Jhn 6:63
The Spirit of the living God|1|2Co 3:3|Πνεῦμα Θεοῦ ζῶντος Pneuma Theou zontos|He writes on hearts, not on stone.|
The Lord Spirit|1|2Co 3:18|Κυρίου Πνεύματος Kyriou Pneumatos|From glory to glory.|2Co 3:17
The Spirit of His Son|1|Gal 4:6|Πνεῦμα τοῦ Υἱοῦ αὐτοῦ Pneuma tou Huiou autou|In our hearts, crying, Abba, Father.|
The Spirit of Jesus Christ|1|Php 1:19|Πνεῦμα Ἰησοῦ Χριστοῦ Pneuma Iesou Christou|With a bountiful supply.|
The eternal Spirit|1|Heb 9:14|Πνεῦμα αἰώνιον Pneuma aionion|Through Him Christ offered Himself to God.|
The Spirit of glory|1|1Pe 4:14|τὸ τῆς δόξης Πνεῦμα to tes doxes Pneuma|He rests on those who are reproached for Christ.|
The seven Spirits|2|Rev 1:4|ἑπτὰ Πνεύματα hepta Pneumata|One Spirit, seven times stronger, for the end of the age.|Rev 5:6
My Spirit|3|Gen 6:3|רוּחִי Ruchi|The first time God speaks of His Spirit as His own, and says it will not strive with man forever.|Neh 9:30
Your good Spirit|1|Neh 9:20|רוּחֲךָ הַטּוֹבָה Ruchakha hatovah|You gave Your good Spirit to instruct them.|Psa 143:10
The Spirit of Your holiness|2|Psa 51:11|רוּחַ קָדְשְׁךָ Ruach qodshekha|David, after his sin: do not take it from me.|Isa 63:10
The Spirit of the Lord Jehovah|2|Isa 61:1|רוּחַ אֲדֹנָי יהוה Ruach Adonai YHWH|Jesus read this scroll in Nazareth, and said it was fulfilled that day.|Luk 4:18
The Spirit of your Father|1|Mat 10:20|τὸ Πνεῦμα τοῦ Πατρός to Pneuma tou Patros|Do not worry what to say. He speaks in you.|
The anointing|2|1Jn 2:27|τὸ χρῖσμα to chrisma|The anointing you received abides in you, and teaches you.|1Jn 2:20
The Spirit of sonship|2|Rom 8:15|πνεῦμα υἱοθεσίας pneuma huiothesias|Not slavery and fear, but sonship, in which we cry, Abba, Father.|Gal 4:6
The Spirit of holiness|1|Rom 1:4|πνεῦμα ἁγιωσύνης pneuma hagiosynes|According to which Christ was designated Son of God in resurrection.|
The Spirit of Him who raised Jesus|1|Rom 8:11|τὸ Πνεῦμα τοῦ ἐγείραντος τὸν Ἰησοῦν to Pneuma tou egeirantos ton Iesoun|Dwelling in you, He will give life to your mortal bodies too.|
The Spirit of faith|1|2Co 4:13|πνεῦμα τῆς πίστεως pneuma tes pisteos|We believe, and therefore we speak.|
The Spirit of wisdom and revelation|2|Eph 1:17|πνεῦμα σοφίας καὶ ἀποκαλύψεως pneuma sophias kai apokalypseos|Paul prays that we may know Him fully.|
The Holy Spirit of promise|1|Eph 1:13|τὸ Πνεῦμα τῆς ἐπαγγελίας to Pneuma tes epangelias|The seal, after you heard the gospel and believed.|Eph 4:30
The pledge of our inheritance|2|Eph 1:14|ἀρραβών arrabon|The first payment, promising the whole.|2Co 1:22; 2Co 5:5
The Spirit of prophecy|1|Rev 19:10|τὸ πνεῦμα τῆς προφητείας to pneuma tes propheteias|The testimony of Jesus is the spirit of prophecy.|`),
];
NAMES.forEach((n, i) => { n.i = i; n.gr = NGROUPS.find((g) => g.id === n.g); });
const ORDER = 'Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split(' ');
const rank = (n) => ORDER.indexOf(n.r.book) * 1e6 + n.r.c1 * 1e3 + n.r.v1;
const PARTS = [['The Law', 'Deu'], ['Joshua to Esther', 'Est'], ['Job to Song of Songs', 'Sng'], ['The Prophets', 'Mal'], ['The Gospels', 'Jhn'], ['Acts and the letters', 'Jud'], ['Revelation', 'Rev']];

const SHORT = ['Law', 'History', 'Poetry', 'Prophets', 'Gospels', 'Letters', 'Revelation'];
const script = (n) => (n.sc ? `<u lang="${/[\u0590-\u05ff]/.test(n.sc) ? 'he' : 'el'}">${esc(n.sc)}</u>` : '');

export function namesView(host, ctx) {
  host.innerHTML = '<div class="re-bar"></div><div class="nm-list panel-body"></div><div class="lv-jump"></div>';
  const list = $('.nm-list', host), jump = $('.lv-jump', host), count = (g) => NAMES.filter((n) => !g || n.g === g).length;
  let only = '', key = '', secs = [], io = null, raf = 0, cur = -1;
  const view = seg([['', `All <small>${count()}</small>`], ...NGROUPS.map((g) => [g.id, `${esc(g.name)} <small>${count(g.id)}</small>`])], '', (v) => { only = v; filter(); list.scrollTop = 0; mark(); }, 'Show names of');
  $('.re-bar', host).append(view.el);
  function build() {
    key = P.bg + P.ink; cur = -1; io?.disconnect();
    const all = [...NAMES].sort((a, b) => rank(a) - rank(b)); let k = 0;
    secs = PARTS.map(([t, last], pi) => {
      const lim = (ORDER.indexOf(last) + 1) * 1e6, s = h('section', 'nm-sec'), rows = [];
      while (k < all.length && rank(all[k]) < lim) {
        const n = all[k++], c = hue(n.gr.hue, 1, P.dark ? 8 : -10);
        const b = h('button', `nm-row z${n.z}`, `<i></i><span><b>${esc(n.t)}</b><small>${esc(n.line)}</small></span><em>${script(n)}<s>${esc(ctx.label(n.r))}</s></em>`);
        b.dataset.g = n.g; b.style.cssText = `--c:${hue(n.gr.hue)};--t:${c};--s:${hue(n.gr.hue, P.dark ? 0.16 : 0.1)}`; b.onclick = () => ctx.sheets.nameOf(n); rows.push(b);
      }
      s.append(h('h3', '', `${esc(t)}<small></small>`), ...rows); s._short = SHORT[pi]; s._rows = rows; return s;
    });
    list.replaceChildren(h('p', 'bk-note', 'In the order each name first appears. Tap one to see where and what it says.'), ...secs);
    jump.replaceChildren(...secs.map((s) => { const b = h('button', '', esc(s._short)); b.onclick = () => list.scrollTo({ top: s.offsetTop, behavior: calm() ? 'auto' : 'smooth' }); s._b = b; return b; }));
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: list, rootMargin: '0px 0px -20px 0px' });
    list.querySelectorAll('.nm-row').forEach((e) => io.observe(e)); filter();
  }
  function filter() {
    secs.forEach((s) => { let n = 0; s._rows.forEach((r) => { const off = !!only && r.dataset.g !== only; r.hidden = off; if (!off) n++; }); s.hidden = !n; s._b.hidden = !n; s.firstChild.lastChild.textContent = n; });
    list.querySelector('.bk-note').hidden = !!only;
  }
  function mark() {
    raf = 0; const y = list.scrollTop + 40; let n = -1; secs.forEach((s, i) => { if (!s.hidden && s.offsetTop <= y) n = i; });
    if (n < 0) n = secs.findIndex((s) => !s.hidden);
    if (list.scrollTop > 40 && list.scrollTop + list.clientHeight > list.scrollHeight - 4) n = secs.map((s) => !s.hidden).lastIndexOf(true);
    if (n === cur) return; cur = n;
    secs.forEach((s, i) => { s._b.classList.toggle('on', i === n); if (i === n) jump.scrollTo({ left: s._b.offsetLeft - (jump.clientWidth - s._b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); });
  }
  list.addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
  return { show() { if (!key) build(); requestAnimationFrame(() => { view.set(view.value); mark(); }); }, hide() {}, theme() { if (key) { const t = list.scrollTop; build(); list.scrollTop = t; cur = -1; mark(); } }, destroy() { io?.disconnect(); } };
}
