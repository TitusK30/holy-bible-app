// A wall of the names of God, of Christ and of the Spirit, in the order they first appear in the Bible.
import { parseRefs, lines } from './data.js';
import { P, $, h, esc, hue, calm } from './fx.js';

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
The Almighty|2|Rev 1:8|Παντοκράτωρ Pantokrator|He who is and who was and who is coming.|Rev 4:8`),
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
The bright morning star|2|Rev 22:16|ὁ ἀστὴρ ὁ πρωϊνός ho aster ho proinos|He appears just before the day.|2Pe 1:19`),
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
The seven Spirits|2|Rev 1:4|ἑπτὰ Πνεύματα hepta Pneumata|One Spirit, seven times stronger, for the end of the age.|Rev 5:6`),
];
NAMES.forEach((n, i) => { n.i = i; n.gr = NGROUPS.find((g) => g.id === n.g); });
const ORDER = 'Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split(' ');
const rank = (n) => ORDER.indexOf(n.r.book) * 1e6 + n.r.c1 * 1e3 + n.r.v1;
const PARTS = [['The Law', 'Deu'], ['Joshua to Esther', 'Est'], ['Job to Song of Songs', 'Sng'], ['The Prophets', 'Mal'], ['The Gospels', 'Jhn'], ['Acts and the letters', 'Jud'], ['Revelation', 'Rev']];

export function namesView(host, ctx) {
  host.innerHTML = '<div class="nm-keys"></div><div class="nmw panel-body"></div>'; const keys = $('.nm-keys', host), box = $('.nmw', host); let only = null, key = '', io = null;
  function build() {
    key = P.bg + P.ink; keys.replaceChildren(...NGROUPS.map((g) => { const b = h('button', '', `<i></i>${esc(g.name)}`); b.style.setProperty('--c', hue(g.hue)); b.dataset.g = g.id; b.onclick = () => { only = only === g.id ? null : g.id; filter(); if (box.scrollTop > 60) box.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); }; return b; }));
    box.replaceChildren(); const all = [...NAMES].sort((a, b) => rank(a) - rank(b)); let k = 0;
    PARTS.forEach(([t, last]) => { const lim = (ORDER.indexOf(last) + 1) * 1e6, w = h('div', 'nm-w'); while (k < all.length && rank(all[k]) < lim) { const n = all[k++], b = h('button', `nm-t z${n.z}`, esc(n.t)); b.dataset.g = n.g; b.style.cssText = `--c:${hue(n.gr.hue)};--t:${hue(n.gr.hue, 1, P.dark ? 8 : -10)};--s:${hue(n.gr.hue, P.dark ? 0.18 : 0.12)}`; b.onclick = () => ctx.sheets.nameOf(n); w.append(b); } const s = h('section', '', `<h3>${t}</h3>`); s.append(w); box.append(s); });
    io?.disconnect(); io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: box, rootMargin: '0px 0px -30px 0px' }); box.querySelectorAll('.nm-t').forEach((e) => io.observe(e)); filter();
  }
  function filter() { keys.querySelectorAll('button').forEach((b) => { b.classList.toggle('dim', !!only && b.dataset.g !== only); b.setAttribute('aria-pressed', b.dataset.g === only); }); box.querySelectorAll('.nm-t').forEach((b) => { b.hidden = !!only && b.dataset.g !== only; }); box.querySelectorAll('section').forEach((s) => { s.hidden = ![...s.querySelectorAll('.nm-t')].some((b) => !b.hidden); }); }
  return { show() { if (!key) build(); }, hide() {}, theme() { if (key) { const s = box.scrollTop; build(); box.scrollTop = s; } }, destroy() { io?.disconnect(); } };
}
