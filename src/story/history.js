// From the apostles until He comes: church history beside the seven churches of Revelation 2 and 3, and what was recovered when.
import { parseRefs, lines } from './data.js';
import { CHURCHES } from './study.js';
import { P, $, h, esc, hue, calm } from './fx.js';

// year (for the order) | how it reads | church 0-6 | size | title | one line | more | what came back | verses
export const STEPS = lines(`
33|AD 33|0|1|The church begins|On the day of Pentecost the Spirit is poured out in Jerusalem, and about three thousand are added.|They continued in the teaching and fellowship of the apostles, the breaking of bread and the prayers, and met from house to house.||Act 2:1-4; Act 2:41-47
64|c. AD 64|0|2|Nero’s persecution|Rome burns, and the emperor blames the Christians.|Early writers say that Paul and Peter both gave their lives in Rome in Nero’s days.||2Ti 4:6-8; 2Pe 1:14
70|AD 70|0|1|The temple is destroyed|Titus and the Roman army burn Jerusalem and the temple, as the Lord had said.|Not one stone was left upon another. The old way of worship came to an end, and the church went on among the nations.||Mat 24:1-2; Luk 19:43-44; Luk 21:20-24
90|c. AD 90|0|2|John on Patmos|The last apostle writes to seven real churches, and draws the whole story ahead of time.|The seven letters were for seven cities, and also a picture of the church from that day until the Lord returns.||Rev 1:9-11; Rev 1:19-20
156|c. 155|1|2|Polycarp|“Eighty-six years I have served Him, and He has done me no wrong.”|He led the church in Smyrna and is said to have known John. He was burned for refusing to curse Christ.||Rev 2:10
303|303 to 311|1|2|The last great persecution|Diocletian orders the Scriptures burned and the meeting places torn down.|It was the worst of them all. The church came out of it poor, and alive.||Rev 2:9-10
313|313|2|1|Constantine|Persecution ends, and the emperor becomes the church’s friend.|What suffering could not do, favor did. Crowds came in without new life, and the church and the world were joined.||Rev 2:13-15; Jas 4:4
325|325|2|3|Nicaea|Is Christ truly God? The council answers yes.|Athanasius spent his life standing for this truth, and was sent into exile five times for it.||Jhn 1:1; Col 2:9
367|367|2|3|The New Testament list|Athanasius names the same twenty-seven books we have today.|They had been read and treasured in the churches for generations before.||2Ti 3:16; 2Pe 3:15-16
386|386|2|3|Augustine|A restless man hears a child sing, “Take up and read,” and opens Romans.|“You have made us for Yourself, and our heart is restless until it rests in You.”||Rom 13:13-14; Eph 2:8-9
405|c. 405|2|3|The Latin Bible|Jerome finishes the translation that the West would read for a thousand years.|In time few people knew Latin, and the Bible became a closed book to them.||
590|590|3|1|The papal system|With Gregory the Great the bishop of Rome holds a power no bishop had held before.|The Life-study dates the full Roman Catholic Church from about this time. In the centuries that followed, most people could not read the Word for themselves.||Rev 2:18-20
1054|1054|3|3|East and West divide|Rome and Constantinople part ways.|The Roman Catholic and Eastern Orthodox churches have been separate ever since.||
1173|c. 1173|3|1|Waldo|A rich merchant of Lyons gives his goods away and has the Gospels put into the people’s language.|His followers, the Waldenses, learned long passages by heart, went out two by two, and were hunted for centuries.|The Scriptures for ordinary people|Mat 19:21; Psa 119:130
1382|c. 1382|3|1|Wycliffe|The whole Bible in English, copied by hand.|He taught that the Scriptures stand above the pope. His followers carried hand-copied pages from village to village.|The authority of the Word|Mat 4:4; Isa 40:8
1415|1415|3|2|John Huss|Burned at Constance for preaching what he found in the Bible.|His followers in Bohemia lived on as the Brethren there, and three hundred years later some of them came to Herrnhut.||Rev 2:10
1455|c. 1455|3|3|Gutenberg’s press|The first great book off the press is a Bible.|What took a scribe a year could now be printed by the hundred.||2Th 3:1
1517|1517|4|1|Martin Luther|Ninety-five statements in Wittenberg, and one recovered truth: we are justified by faith.|“The righteous shall have life and live by faith.” He also gave Germany the Bible in its own language.|Justification by faith|Rom 1:17; Rom 3:28; Gal 2:16
1525|1525|4|2|Baptized as believers|In Zurich a few young believers baptize one another, against the law.|Others called them Anabaptists. Many were drowned or burned for it.|The baptism of believers|Act 8:36-38; Rom 6:3-4
1526|1526|4|2|Tyndale|The New Testament in English from the Greek, smuggled into England in bales of cloth.|He was put to death in 1536, praying that the king’s eyes would be opened. Much of the later King James Version is his wording.|The Word in plain English|Psa 119:105
1536|1536|4|3|John Calvin|He sets out the teaching of the Bible in order, in Geneva.|He wrote much on the sovereignty of God and on His grace.||Eph 1:4-5
1611|1611|4|3|The King James Version|Forty-seven scholars, seven years, one Bible for the English-speaking world.|||Neh 8:8
1685|1685|3|2|Madame Guyon|Inside the Catholic Church, a few learn to turn within and touch the Lord.|She wrote a short book on prayer, and later spent years in prison for it. Father Fenelon and others were helped by her.|The inner life|Col 3:3; Jhn 15:4
1727|1727|4|1|Zinzendorf and Herrnhut|Refugees from many groups stop arguing, and the Lord pours out His blessing.|They began to pray around the clock, and it went on for a hundred years. From one small village they sent out missionaries to the ends of the earth.|Oneness and brotherly love|Psa 133:1-3; Act 1:14
1738|1738|4|1|John Wesley|His heart is “strangely warmed,” and he preaches in the open air for fifty years.|George Whitefield preached to thousands in the fields, and his brother Charles gave them hymns to sing.|The new birth and a holy life|Jhn 3:7; 1Th 4:3; Heb 12:14
1793|1793|4|2|William Carey|A shoemaker sails for India with a Bible to translate.|“Expect great things from God; attempt great things for God.”|The gospel to every nation|Isa 54:2-3; Mat 28:19
1827|c. 1827|5|1|The Brethren|In Dublin a few believers begin to break bread together simply as brothers.|They laid down every name except the Lord’s. The largest meeting grew up in Plymouth from 1831. John Nelson Darby and others opened up the Bible as few had since the apostles.|The church as brothers, and the Lord’s table|Mat 18:20; 1Co 10:17; Rev 3:8
1836|1836|5|3|George Müller|An orphan house in Bristol, and no one told of the need but God.|He cared for about ten thousand children in his lifetime.|Living by faith and prayer|Mat 6:33; Psa 68:5
1848|1848|6|1|Laodicea|The brothers who had seen so much begin to divide, and some of the assemblies grow lukewarm.|Some went on closed, others open, and more divisions followed. The footnotes read Laodicea this way: a recovered church, rich in knowledge, that lost its love in less than a century. The Lord still stands at the door and knocks.||Rev 3:14-20; 1Co 8:1
1865|1865|5|2|Hudson Taylor|The China Inland Mission begins with ten pounds in the bank.|He found that he did not need to strive to abide: he was already a branch in the vine.|Christ as our life for service|Jhn 15:5; Gal 2:20
1875|1875|5|2|Keswick|Believers gather each summer to hear how Christ lives His overcoming life in us.|Andrew Murray, F. B. Meyer and others spoke there. Many took their consecration seriously for the first time.|The overcoming life|Rom 6:11-13; Gal 2:20
1904|1904|5|2|Revival in Wales|A young miner, Evan Roberts, prays, “Bend me, O Lord.”|About a hundred thousand people came to the Lord within a year. Jessie Penn-Lewis wrote about the cross and our spirit in those days.|The cross and the Spirit|Isa 57:15; Rom 6:6
1922|1922|5|1|Watchman Nee|In Foochow a few young believers break bread in a home, under no other name.|He gathered up what others had seen: Christ as life, the cross, the spirit, and the church as one Body. He saw one church in one city. He was in prison for his faith from 1952 and died there in 1972.|The Body of Christ and the local church|1Co 12:12-13; 1Co 1:2; Eph 4:4-6
1932|1932|5|2|Witness Lee|The church in Chefoo begins, and he gives his life to the same work.|He moved to Taiwan in 1949, and in 1962 to the United States. He spoke often of the Triune God dispensing Himself into us as life.|Christ as the life-giving Spirit|1Co 15:45; 2Co 13:14
1974|1974|5|2|The Life-study|Through the Bible book by book, one message at a time.|The New Testament was finished in 1984 and the Old in 1995. These are the messages in the Study part of this app.|The whole Bible opened for life|Jhn 6:63; Neh 8:8
1985|1985|5|2|The Recovery Version|The New Testament with outlines, footnotes and cross references.|The whole Bible followed in 1999, and with the notes in 2003. It is the Bible you are reading here.||Psa 119:130; Col 1:25
2100|Any day|5|1|“I come quickly”|The Lord is coming back, and the last four churches are all still here to meet Him.|“Hold fast what you have that no one take your crown.”||Rev 3:11; Rev 22:20
`).map(([y, when, c, z, t, line, more, back, refs], i) => ({ i, y: +y, when, ch: CHURCHES[+c], c: +c, z: +z, t, line, more, back, refs: refs ? parseRefs(refs) : [] }));

export function historyView(host, ctx) {
  host.innerHTML = '<div class="hy-now"><small></small><b></b></div><div class="hy panel-body"><div class="hy-in"></div></div><div class="hy-jump"></div>';
  const now = $('.hy-now', host), sc = $('.hy', host), box = $('.hy-in', host), jump = $('.hy-jump', host); let key = '', spy = 0, cur = -1, W = 0;
  const col = (c) => `--c:${hue(c.hue)};--t:${hue(c.hue, 1, P.dark ? 8 : -9)};--s:${hue(c.hue, P.dark ? 0.2 : 0.12)}`, LX = [16, 16, 16, 16, 28, 40, 52];
  function build() {
    key = P.bg + P.ink; box.replaceChildren(h('div', 'hy-svg'));
    for (const x of STEPS) { const b = h('button', `hy-s z${x.z}`, `<small>${esc(x.when)}</small><b>${esc(x.t)}</b><span>${esc(x.line)}</span>${x.back ? `<em>${esc(x.back)}</em>` : ''}`); b.style.cssText = col(x.ch); b.onclick = () => ctx.sheets.step(x); x.el = b; box.append(b); }
    box.append(h('p', 're-end', 'The seven churches follow the footnotes on Revelation 2 and 3. From Thyatira on, all four remain until the Lord comes, so their lines run side by side.'));
    jump.replaceChildren(...CHURCHES.map((c, i) => { const b = h('button', '', `<i></i>${esc(c.n)}`); b.style.cssText = col(c); b.onclick = () => at(STEPS.find((x) => x.c === i)); return b; }));
    now.onclick = () => { if (cur >= 0) ctx.go('churches', { n: STEPS[cur].c }); }; draw(); sync();
  }
  const at = (x, flash) => { sc.scrollTo({ top: x.el.offsetTop - 10, behavior: calm() || flash ? 'auto' : 'smooth' }); if (flash) { x.el.classList.add('flash'); setTimeout(() => x.el.classList.remove('flash'), 1400); } };
  function draw() { // the church lines down the left
    W = box.clientWidth; if (!W) return; const mid = (x) => x.el.offsetTop + 17, H = box.scrollHeight, first = CHURCHES.map((c, i) => mid(STEPS.find((x) => x.c === i))), end = mid(STEPS[STEPS.length - 1]);
    const seg1 = (i) => { const a = i ? first[i] - 14 : first[0], b = i < 3 ? first[i + 1] - 14 : end; return `M${LX[i]} ${a}V${b}`; }, br = (i) => `M${LX[i - 1]} ${first[i] - 52}C${LX[i - 1]} ${first[i] - 26} ${LX[i]} ${first[i] - 28} ${LX[i]} ${first[i]}V${end}`;
    $('.hy-svg', box).innerHTML = `<svg style="width:66px;height:${H}px">${CHURCHES.map((c, i) => `<path d="${i < 4 ? seg1(i) : br(i)}" stroke="${hue(c.hue)}"/>`).reverse().join('')}${STEPS.map((x) => `<circle cx="${LX[x.c]}" cy="${mid(x)}" r="${[0, 8, 6, 4.5][x.z]}" fill="${hue(x.ch.hue)}"/>`).join('')}</svg>`;
  }
  function sync() { spy = 0; const y = sc.scrollTop + Math.min(150, sc.clientHeight * 0.3); let k = 0; STEPS.forEach((x, i) => { if (x.el.offsetTop <= y) k = i; }); if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 6) k = STEPS.length - 1; if (k === cur) return; const c0 = STEPS[cur]?.c; cur = k; const x = STEPS[k]; now.style.cssText = col(x.ch); now.children[0].textContent = x.ch.kind; now.children[1].textContent = x.ch.n; [...jump.children].forEach((b, i) => { b.classList.toggle('on', i === x.c); if (i === x.c && c0 !== x.c) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }); }
  sc.addEventListener('scroll', () => { spy ||= requestAnimationFrame(sync); }, { passive: true }); const ro = new ResizeObserver(() => { if (key && box.clientWidth !== W) draw(); }); ro.observe(box);
  return { show(opt) { if (!key) build(); requestAnimationFrame(() => { draw(); if (opt?.i != null) at(STEPS[opt.i], true); sync(); }); }, hide() {}, theme() { if (key) { const s = sc.scrollTop; cur = -1; build(); sc.scrollTop = s; } }, destroy() { ro.disconnect(); } };
}
