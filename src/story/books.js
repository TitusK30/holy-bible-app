// All 66 books: who wrote each one and when, in Bible order or in the order they were written.
// The dates and writers follow the introductions in the Recovery Version.
import { lines } from './data.js';
import { P, $, h, esc, hue, seg, calm } from './fx.js';

export const KINDS = [['law', 'Law', 32], ['story', 'History', 96], ['poem', 'Poetry', 300], ['prophet', 'Prophets', 212], ['gospel', 'Gospels and Acts', 350], ['letter', 'Letters', 150], ['rev', 'Revelation', 46]].map(([id, n, hu]) => ({ id, n, hue: hu }));
// book | kind | who | written (for the order; a book that took years sits where its introduction dates it) | how the date reads | theme in a line
export const BOOKS = lines(`
Gen|law|Moses|-1490|c. 1490 BC|God creates, man falls, and God calls one family.
Exo|law|Moses|-1490|c. 1490 BC|God brings His people out and comes to live with them.
Lev|law|Moses|-1490|c. 1490 BC|How to come near to a holy God and stay near.
Num|law|Moses|-1452|c. 1452 BC|An army for God, forty years in the wilderness.
Deu|law|Moses|-1452|c. 1452 BC|Moses says it all again to the children, at the edge of the land.
Jos|story|Joshua|-1451|1452–1426 BC|Taking the good land and dividing it up.
Jdg|story|Probably Samuel|-1050|11th century BC|Without a king, everyone does what is right in his own eyes.
Rut|story|Samuel|-1050|11th century BC|A foreigner finds rest, and a place in the line of Christ.
1Sa|story|Samuel, then Nathan and Gad|-1050|11th century BC|From the last judge to the first king.
2Sa|story|Nathan and Gad|-1050|11th century BC|David's kingdom, his fall, and God's promise of a Son.
1Ki|story|Not named|-562|After 562 BC|The temple is built, and the kingdom breaks in two.
2Ki|story|Not named|-562|After 562 BC|Two kingdoms go down into captivity, one after the other.
1Ch|story|Probably Ezra|-458|After 458 BC|From Adam to David: God's own line through history.
2Ch|story|Probably Ezra|-458|After 458 BC|The kings of Judah, measured by how they treated God's house.
Ezr|story|Ezra|-457|After 457 BC|The captives come home and build God's house again.
Neh|story|Nehemiah|-433|After 433 BC|The wall goes up, and the people return to the Word.
Est|story|Probably Mordecai|-474|c. 474 BC|God is never named, and He is behind everything.
Job|poem|Job|-2000|c. 2000 BC|A good man loses everything and gains God.
Psa|poem|David, Asaph, the sons of Korah and others|-1049|From the 11th century BC|The heart of God's people, singing, crying and praising.
Pro|poem|Solomon, Hezekiah and others|-1000|c. 1000 and 700 BC|Wisdom for every day.
Ecc|poem|Solomon|-977|c. 977 BC|Everything under the sun is vanity.
Sng|poem|Solomon|-1000|c. 1000 BC|A love story: Christ and the one who seeks Him.
Isa|prophet|Isaiah|-700|c. 760–696 BC|Jehovah saves, through His Servant.
Jer|prophet|Jeremiah|-629|From 629 BC|Tears over a city that would not listen, and a new covenant.
Lam|prophet|Jeremiah|-588|Soon after 588 BC|Weeping in the ruins. His compassions are new every morning.
Ezk|prophet|Ezekiel|-573|6th century BC|The glory leaves, dry bones live, and the glory returns.
Dan|prophet|Daniel|-534|6th century BC|Heaven rules over every empire.
Hos|prophet|Hosea|-785|c. 785–725 BC|God loves a wife who keeps leaving Him.
Jol|prophet|Joel|-800|c. 800 BC|Locusts, the day of Jehovah, and the Spirit poured out.
Amo|prophet|Amos|-787|c. 787 BC|Let justice roll down like water.
Oba|prophet|Obadiah|-587|c. 880 or 587 BC|Judgment on Edom, who stood by and watched.
Jon|prophet|Jonah|-862|c. 862 BC|A prophet runs, and a cruel city repents.
Mic|prophet|Micah|-750|c. 750–710 BC|A ruler will come out of little Bethlehem.
Nam|prophet|Nahum|-713|c. 713 BC|Nineveh's time is up.
Hab|prophet|Habakkuk|-626|c. 626 BC|The righteous one will live by his faith.
Zep|prophet|Zephaniah|-630|c. 630 BC|The day of Jehovah is near, and then He sings over His people.
Hag|prophet|Haggai|-520|c. 520 BC|Consider your ways, and build the house.
Zec|prophet|Zechariah|-520|c. 520–518 BC|Your King comes to you, humble, riding on a donkey.
Mal|prophet|Malachi|-430|c. 430 BC|God has loved you. The Sun of righteousness will rise.
Mat|gospel|Matthew|37|c. AD 37–40|Christ the King, and His kingdom.
Mrk|gospel|Mark|67|c. AD 67–70|Christ the Slave of God, always serving.
Luk|gospel|Luke|60|c. AD 60|Christ the perfect Man, who came to save the lost.
Jhn|gospel|John|90|c. AD 90|Christ is God, coming to us as life.
Act|gospel|Luke|67|AD 67 or 68|The risen Christ spreads, from Jerusalem to Rome.
Rom|letter|Paul|60.1|c. AD 60|The gospel of God, from sinners to sons in one Body.
1Co|letter|Paul|59|c. AD 59|Christ crucified is the answer to every problem in the church.
2Co|letter|Paul|60|c. AD 60|A treasure in earthen vessels.
Gal|letter|Paul|54|c. AD 54|Christ, not the law.
Eph|letter|Paul|64|c. AD 64|The church, His Body, in God's eternal purpose.
Php|letter|Paul|64|c. AD 64|To live is Christ. Joy from a prison.
Col|letter|Paul|64|c. AD 64|Christ is first in everything.
1Th|letter|Paul|54|c. AD 54|A holy life while we wait for Him.
2Th|letter|Paul|54|c. AD 54|Stand firm. The day has not come yet.
1Ti|letter|Paul|65|c. AD 65|God's household, the pillar and base of the truth.
2Ti|letter|Paul|67|c. AD 67|Paul's last words: be strong in the grace.
Tit|letter|Paul|65|c. AD 65|Set things in order in the churches.
Phm|letter|Paul|64|c. AD 64|A runaway slave comes home as a brother.
Heb|letter|Apparently Paul|67|c. AD 67|Jesus is better than everything that went before.
Jas|letter|James, the Lord's brother|50|c. AD 50|Faith you can see.
1Pe|letter|Peter|64|c. AD 64|Living hope in the middle of suffering.
2Pe|letter|Peter|69|c. AD 69|Grow, and do not be led astray.
1Jn|letter|John|90|c. AD 90–95|God is light and God is love. Abide in Him.
2Jn|letter|John|90|After 1 John|Walk in the truth, and guard the door.
3Jn|letter|John|90|After 2 John|Open the door to those who carry the truth.
Jud|letter|Jude, the Lord's brother|69|c. AD 69|Contend for the faith once for all delivered.
Rev|rev|John|90|c. AD 90|Jesus Christ unveiled: the Lamb wins, and the city comes down.
`).map(([id, k, who, y, when, theme], i) => ({ i, id, k: KINDS.find((q) => q.id === k), who, y: +y, when, theme, spoke: i > 26 && i < 39 })); // Hosea to Malachi: the introductions date the prophet's ministry
// up to this year | name | short name for the row of buttons
const TIMES = [[-1900, 'In the days of the patriarchs', 'Patriarchs', 32], [-1400, 'Moses and Joshua', 'Moses', 12], [-900, 'Samuel, David and Solomon', 'David', 42], [-600, 'The prophets before the exile', 'Prophets', 212], [-500, 'The exile and the first return', 'Exile', 280], [-400, 'Ezra and Nehemiah’s days', 'Ezra', 170], [60.9, 'The gospel goes out', 'AD 37–60', 350], [80, 'Before Jerusalem fell', 'AD 64–70', 200], [200, 'John’s last writings', 'AD 90–95', 46]];

export function booksView(host, ctx) {
  host.innerHTML = '<div class="re-bar"></div><div class="bk-list panel-body"></div><div class="lv-jump"></div>';
  const list = $('.bk-list', host), jump = $('.lv-jump', host); let key = '', secs = [], raf = 0, cur = -1;
  const view = seg([['bible', 'Bible order'], ['date', 'By date written']], localStorage.getItem('storyBooks') === 'date' ? 'date' : 'bible', (x) => { localStorage.setItem('storyBooks', x); build(); list.scrollTop = 0; mark(); }, 'Order'); $('.re-bar', host).append(view.el);
  const groups = () => {
    if (view.value === 'bible') return KINDS.map((k) => ({ n: k.n, short: { gospel: 'Gospels' }[k.id] || k.n, hue: k.hue, list: BOOKS.filter((b) => b.k === k) }));
    const all = [...BOOKS].sort((a, b) => a.y - b.y || a.i - b.i); return TIMES.map(([to, n, short, hu], i) => ({ n, short, hue: hu, list: all.filter((b) => b.y <= to && (!i || b.y > TIMES[i - 1][0])) }));
  };
  function build() {
    key = P.bg + P.ink; cur = -1;
    secs = groups().map((g) => {
      const s = h('section', 'bk-sec'); s.append(h('h3', '', esc(g.n))); s.style.setProperty('--t', hue(g.hue, 1, P.dark ? 8 : -9));
      for (const b of g.list) { const e = h('button', 'bk-row', `<i></i><span><b>${esc(ctx.name(b.id))}</b><small>${esc(b.who)}</small></span><em>${esc(b.when)}</em>`); e.style.setProperty('--c', hue(b.k.hue)); e.dataset.id = b.id; e.onclick = () => ctx.sheets.bookOf(b); s.append(e); }
      s._g = g; return s;
    });
    list.replaceChildren(h('p', 'bk-note', 'Dates come from the introductions in the Recovery Version.'), ...secs);
    jump.replaceChildren(...secs.map((s) => { const b = h('button', '', esc(s._g.short)); b.onclick = () => list.scrollTo({ top: s.offsetTop, behavior: calm() ? 'auto' : 'smooth' }); return b; }));
  }
  function mark() {
    raf = 0; const y = list.scrollTop + 40; let n = 0; secs.forEach((s, i) => { if (s.offsetTop <= y) n = i; }); if (list.scrollTop > 40 && list.scrollTop + list.clientHeight > list.scrollHeight - 4) n = secs.length - 1; if (n === cur) return; cur = n;
    [...jump.children].forEach((b, i) => { b.classList.toggle('on', i === n); if (i === n) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); });
  }
  list.addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
  return {
    show(opt) { if (!key) build(); requestAnimationFrame(() => { view.set(view.value); const e = opt?.id && $(`[data-id="${opt.id}"]`, list); if (e) list.scrollTop = e.offsetTop - 120; mark(); }); }, hide() {},
    theme() { if (key) { const t = list.scrollTop; build(); list.scrollTop = t; mark(); } }, destroy() {},
  };
}
