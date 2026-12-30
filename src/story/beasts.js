// The beasts of Daniel and of Revelation: the statue first, then one picture after another with what each part means.
import { parseRefs, lines } from './data.js';
import { P, $, h, esc, hue, seg, calm, ICON } from './fx.js';
import { defs, beastArt, coin } from './beastart.js';
import { homeOf } from './endtimes-beasts.js';

const STATUE = `<svg viewBox="7 6 106 316" preserveAspectRatio="xMidYMax meet" class="stat"><g class="pt p4"><path d="M36 294h20v18c0 5-5 6-12 6H28c-6 0-6-6-2-9zM64 294h20l10 15c4 3 4 9-2 9H76c-7 0-12-1-12-6z" fill="url(#bm-iron)"/><path d="M40 300l8 3-3 7-9-2zM30 311l7 1-1 6h-7zM72 299l9 2 1 8-9-1zM83 311l8 0 1 6-8 1zM48 311h6l-1 6h-5z" fill="url(#bm-clay)"/>${[24, 29.500, 35, 40.500, 46].map((x) => `<path d="M${x} 313.500v4.500" stroke="#4e555d" stroke-width="1.200"/>`).join('')}${[74, 79.500, 85, 90.500, 96].map((x) => `<path d="M${x - 2} 313.500v4.500" stroke="#4e555d" stroke-width="1.200"/>`).join('')}</g>
  <g class="pt p3"><path d="M36 212h21l-1 82H37c2-22-4-52-1-82zM63 212h21c3 30-3 60-1 82H64z" fill="url(#bm-iron)"/><path d="M42 216c0 24 2 50 1 74M70 216c0 24-1 50 0 74" stroke="#a8b1bb" stroke-width="2.500" fill="none" opacity=".6"/><path d="M37 236q10 5 19 0M64 236q10 5 19 0" stroke="#4e555d" stroke-width="1.500" fill="none"/></g>
  <g class="pt p2"><path d="M37 122h46c2 14 6 24 6 40l-3 50H63l-3-34-3 34H34l-3-50c0-16 4-26 6-40z" fill="url(#bm-bronze)"/><path d="M36 128h48M34 138h52" stroke="#8a5528" stroke-width="1.600"/><path d="M44 142c-3 20-4 44-2 66" stroke="#dea36b" stroke-width="3" fill="none" opacity=".6"/></g>
  <g class="pt p1"><path d="M47 56h26l20 7c8 3 11 11 12 20l5 58c0 6-9 7-10 1L91 92l-8 30H37l-8-30-9 50c-1 6-10 5-10-1l5-58c1-9 4-17 12-20z" fill="url(#bm-silver)"/><path d="M60 62v54M44 78q8 8 16 2 8 6 16-2M46 96h28M47 107h26" stroke="#8a929b" stroke-width="1.700" fill="none"/><path d="M34 70q6-5 12-6" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>
  <g class="pt p0"><path d="M52 46h16v12c-4 4-12 4-16 0z" fill="#c8932f"/><path d="M60 12c12 0 17 9 16 20-1 12-8 20-16 20s-15-8-16-20c-1-11 4-20 16-20z" fill="url(#bm-gold)"/><path d="M42 21l3-15 7 8 8-11 8 11 7-8 3 15c-10 4-26 4-36 0z" fill="#f2c75a" stroke="#c8932f" stroke-width="1"/><path d="M52 31h5M63 31h5M55 42q5 3 10 0M60 32v5" stroke="#8a5f14" stroke-width="1.700" fill="none" stroke-linecap="round"/></g></svg>`;

// ---------- What each one is ----------
// "# id|side|chip|title|small line|hue|statue part|sentence|footnotes|Life-study|verse to open"  then  what you see|what it means|verse
export const BEASTS = [];
for (const r of lines(`
# babylon|D|Babylon|Babylon|606 to 538 BC|42|0|A lion with eagle's wings: Nebuchadnezzar and his empire, the fiercest and proudest of them all.|Dan 2:32.1; Dan 7:4.1|daniel/9|Dan 7:4
The head of gold|Daniel told the king that this part of the statue was him.|Dan 2:36-38
Eagle's wings|It was in the air, which belongs to Satan, and it moved swiftly.|Dan 7:4; Eph 2:2
The wings plucked|Its power to move was taken away. The king lived like an animal in the field.|Dan 4:31-33
A man's heart|He looked up to heaven, and his mind came back to him.|Dan 4:34-37
# persia|D|Persia|Medo-Persia|538 to 333 BC|212|1|A bear: slower than the lion, and just as cruel.|Dan 7:5.1; Dan 8:3.1; Dan 8:4.1|daniel/9|Dan 7:5
Breast and arms of silver|A second kingdom, lower than Babylon.|Dan 2:39
Raised up on one side|Media and Persia became one empire. In Daniel 8 the higher horn shows that Persia was the stronger.|Dan 7:5; Dan 8:3
Three ribs in its teeth|Three kingdoms it had devoured: Babylon, Asia Minor and Egypt.|Dan 7:5
Told to eat much flesh|It went on to swallow more nations.|Dan 7:5
# greece|D|Greece|Greece|333 to 63 BC|28|2|A leopard: Alexander the Great, faster than anyone before him. He died at 32.|Dan 7:6.1; Dan 8:8.2|daniel/9|Dan 7:6
Belly and thighs of bronze|A third kingdom, ruling over all the earth.|Dan 2:39
Four wings|His four generals, who made him so swift.|Dan 7:6
Four heads|After he died, the same four divided the empire into four kingdoms.|Dan 8:21-22
# rome|D|Rome|Rome|From 63 BC|236|3|Dreadful and very strong. Daniel names no animal for it.|Dan 2:33.1; Dan 7:7.1; Dan 7:12.1|daniel/9|Dan 7:7
Legs of iron|One empire in two parts, east and west.|Dan 2:40
Iron teeth, bronze claws|It devoured and crushed, and trampled whatever was left.|Dan 7:19
Its years|Jesus was born under Rome, and Rome crucified Him.|Luk 2:1; Jhn 19:15-16
Still here|The form of the empire is gone, but its culture and spirit live on until the end.|Dan 7:12
# toes|D|Ten kings|The ten kings and the small horn|After Rome, to the end|352|4|The Roman Empire comes back at the end, and one king rises above the other ten: Antichrist.|Dan 2:33.1; Dan 7:8.1; Dan 7:8.2; Dan 7:25.2|daniel/10|Dan 7:8
Feet of iron and clay|The nations from the fall of Rome until Christ comes. Partly the rule of one man and partly the rule of the people, and it never holds together.|Dan 2:41-43
Ten toes, ten horns|Only the toes are the ten kings. They rule together at the very end, under Antichrist.|Dan 7:24; Rev 17:12-13
Three horns pulled out|Three of the ten fall before him, and he becomes the strongest.|Dan 7:8
Eyes like a man's|He sees sharply into things.|Dan 7:8
A mouth speaking great things|He speaks against God.|Dan 7:25; Rev 13:5-6
Time, times and half a time|Three and a half years, the great tribulation. Then his kingdom is taken away.|Dan 7:25-26
# duel|D|Ram and goat|The ram and the goat|Daniel 8, about 552 BC|18|-1|Daniel saw the four beasts about 555 BC. About 552 BC he saw Persia and Greece again, this time in a fight.|Dan 8:3.1; Dan 8:5.1; Dan 8:9.1; Dan 8:14.1|daniel/11|Dan 8:3-8
A ram with two horns|Media and Persia. The longer horn came up last: Persia, under Cyrus.|Dan 8:3; Dan 8:20
Pushing west, north and south|It took Babylon, Assyria and Egypt.|Dan 8:4
A goat from the west|Greece, coming so fast that it did not touch the ground.|Dan 8:5; Dan 8:21
One great horn, broken|Alexander broke the ram, and then died suddenly when he was strongest.|Dan 8:7-8
Four horns in its place|Macedonia, Asia Minor, Egypt and Syria.|Dan 8:22
A little horn|Antiochus Epiphanes of Syria, 175 to 164 BC. He stopped the sacrifices and defiled the temple: a picture of Antichrist.|Dan 8:9-12; Dan 8:23-25
The sanctuary cleansed|Judas Maccabeus won the temple back in 165 BC.|Dan 8:13-14
# stone|D|The stone|The stone that ends them all|When He comes|150|-1|Christ comes, and every kingdom of man is gone at once.|Dan 2:34.1; Dan 2:34.2; Dan 2:35.3; Dan 7:13.1|daniel/13|Dan 2:34-35
Cut out without hands|Christ, put to death and raised up by God.|Dan 2:34
One like a Son of Man|This is His ascension. After redemption was accomplished, He came before the throne of God to receive the kingdom. Then He comes back to rule.|Dan 7:13-14
It strikes the feet|He comes with His overcomers against Antichrist and the ten kings.|Dan 2:44-45; Rev 19:19-21
Everything falls together|All human rule, from Babel to the end, is blown away like chaff.|Dan 2:35
It becomes a great mountain|God's kingdom fills the whole earth forever.|Dan 2:35; Rev 11:15
# dragon|R|Dragon|The great red dragon|Revelation 12|356|-1|Satan himself. He stands behind everything the beast does.|Rev 12:3.1; Rev 12:3.2; Rev 12:4.1; Rev 12:9.1|revelation/37|Rev 12:3-4
Red|The blood he has shed. He was a murderer from the beginning.|Jhn 8:44
A dragon now|In Genesis he was a serpent, small and subtle. By now he has grown large and cruel.|Gen 3:1; Rev 12:9
Seven heads, ten horns|The beast has the same ones, because the two are one.|Rev 12:3; Rev 13:1
A third of the stars|The angels who followed him when he rebelled.|Rev 12:4
Ready to devour the child|He has fought against God's people ever since Genesis 3:15.|Rev 12:4-5
Thrown down|He is cast out of heaven to the earth, and knows his time is short.|Rev 12:9-12
# sea|R|The beast|The beast out of the sea|Revelation 13|12|-1|Antichrist, the last Caesar: everything the four empires were, gathered into one man.|Rev 13:1.1; Rev 13:1.2; Rev 13:2.1; Rev 13:3.1; Rev 13:5.1|revelation/40|Rev 13:1-2
Out of the sea|He comes from one of the nations around the Mediterranean. His spirit comes from the abyss.|Rev 13:1; Rev 17:8
Where he is from|Probably Greece or old Macedonia, because the little horn comes out of one of Greece's four kingdoms.|Dan 8:8-9; Dan 8:21-23
Ten horns with crowns|Ten kings who give him their power. They are the ten toes of the statue.|Rev 17:12-13
Names of blasphemy|The Caesars called themselves gods, and so will he.|Rev 13:1; 2Th 2:4
The dragon's throne|Satan gives him his own power and authority.|Rev 13:2
One head killed and healed|He is killed and comes back, a false copy of the resurrection, and the whole earth follows him.|Rev 13:3-4
Forty-two months|The great tribulation, the last half of the seven years. It begins when he breaks his covenant with Israel.|Rev 13:5; Dan 9:27
War with the saints|Against the Jews who keep God's commandments, and the believers still on earth.|Rev 13:7; Rev 12:17
# heads|R|Seven heads|The seven heads|Revelation 17|268|-1|Seven Caesars, as the footnotes read it. Each was one with Satan, and claimed to be God.|Rev 17:8.1; Rev 17:10.1; Rev 17:11.1; Rev 13:18.2|revelation/52|Rev 17:9-11
The eighth, out of the seven|The seventh is killed. The spirit of Nero, the fifth, raises his body, and the two together are the eighth.|Rev 17:11; Rev 13:3
666|The number of a man. The Hebrew letters of "Caesar Nero" add up to it.|Rev 13:18
# land|R|False prophet|The beast out of the earth|Revelation 13|48|-1|The false prophet, who makes the world worship the first beast.|Rev 13:11.1; Rev 13:11.2; Rev 13:13.1; Rev 13:15.2|revelation/44|Rev 13:11
Out of the earth|The land stands for Israel. He will come from among the Jews.|Rev 13:11
Two horns like a lamb|He looks like a lamb.|Rev 13:11
A voice like a dragon|When he speaks, it is Satan's voice.|Rev 13:11
Fire from heaven|His signs look like Elijah's, so it will be hard to tell him from a true prophet.|Rev 13:13; 1Ki 18:36-38
An image that speaks|No idol could ever speak before. This one can.|Rev 13:14-15
The mark|No one can buy or sell without it.|Rev 13:16-17
# harlot|R|The harlot|The harlot and the woman|Revelation 17|330|-1|Two things in one picture, as the footnotes read it. The harlot is the apostate Roman Church, and the woman is the city of Rome.|Rev 17:3.4; Rev 17:4.4; Rev 17:5.1; Rev 17:9.1; Rev 17:16.1; Rev 17:18.1|revelation/51|Rev 17:3-6
The harlot|Babylon the Great as a religion, the apostate Roman Church.|Rev 17:1; Rev 17:5
The woman|The city of Rome, the material Babylon. It ruled over the kings of the earth when John wrote.|Rev 17:18
A scarlet beast|The Roman Empire and Antichrist, in the same color as the dragon. It carries her.|Rev 17:3
Gold, stones and pearls|What New Jerusalem is built with, the harlot only wears on the outside.|Rev 17:4; Rev 21:18-21
A golden cup|It looks like something of God, but it is full of idols.|Rev 17:4
Seven mountains|The city of Rome is built on seven hills.|Rev 17:9
Many waters|The peoples and nations the harlot sits on.|Rev 17:1; Rev 17:15
The harlot's end|At the beginning of the great tribulation, Antichrist and the ten kings turn on her and burn her.|Rev 17:16-17
The city's end|Rome itself falls later, at the end of the great tribulation.|Rev 18:2
# end|R|The end|How it ends|Revelation 19 and 20|150|-1|The harlot is already gone. The beast, the false prophet and the kings go against the Lamb, and the Lamb overcomes.|Rev 17:14.1; Rev 19:20.1|revelation/55|Rev 19:19-20
The last war|The beast and the kings gather at Armageddon to fight against Him.|Rev 16:14-16; Rev 19:19
The Lamb overcomes|He is Lord of lords and King of kings, and those with Him are called and chosen and faithful.|Rev 17:14
The lake of fire|The beast and the false prophet are thrown into it alive.|Rev 19:20
The dragon bound|He is locked in the abyss for a thousand years, and afterward thrown into the same fire.|Rev 20:1-3; Rev 20:10
`)) {
  if (r[0].startsWith('#')) BEASTS.push({ id: r[0].slice(2), side: r[1], chip: r[2], t: r[3], d: r[4], hue: +r[5], part: +r[6], line: r[7], notes: r[8].split(';').map((x) => x.trim()), ls: r[9], ref: parseRefs(r[10]), rows: [] });
  else BEASTS.at(-1).rows.push({ t: r[0], line: r[1], refs: parseRefs(r[2]) });
}
const CAESARS = [['Julius Caesar', 'Fallen'], ['Tiberius', 'Fallen'], ['Caligula', 'Fallen'], ['Claudius', 'Fallen'], ['Nero', 'Fallen'], ['Domitian', 'Ruling when John wrote'], ['Antichrist', 'Not yet come']];
const col = (x) => `--c:${hue(x)};--t:${hue(x, 1, P.dark ? 8 : -9)};--s:${hue(x, P.dark ? 0.2 : 0.12)}`;

// pieces that the End times page shows too
export const findBeast = (id) => BEASTS.find((x) => x.id === id), beastTint = col;
export const caesars = () => h('ol', 'bx-cz', CAESARS.map(([n, st], i) => `<li class="${i < 5 ? 'f' : i === 5 ? 'is' : 'no'}">${coin(i < 6 ? 'caesar' : 'dragon')}<b>${n}</b><small>${st}</small></li>`).join(''));
export function trio(go) { const w = h('div', 'bx-trio'); for (const [k, part, a] of [['babylon', 'Mouth', 'of a lion'], ['greece', 'Body', 'like a leopard'], ['persia', 'Feet', 'like a bear’s']]) { const q = findBeast(k), b = h('button', '', `${coin(k)}<b>${part}</b><small>${a}</small><em>${esc(q.chip)}</em>`); b.style.cssText = col(q.hue); b.onclick = () => go(k); w.append(b); } return w; }
export function beastRows(rows, ctx) { const l = h('div', 'bx-rows'); for (const q of rows) { const b = h('button', '', `<b>${esc(q.t)}</b><span>${esc(q.line)}</span><small>${esc(q.refs.map((r) => ctx.label(r)).join('; '))}</small>`); b.onclick = () => ctx.peek(q.refs); l.append(b); } return l; }
export function statueBox(go) { // tap a part, or let the stone strike
  const one = h('div', 'bs-one', '<div class="bs-st"></div><div class="bs-rows"></div><div class="bs-mt"></div>'); let fallen = false, timer = 0;
  const st = $('.bs-st', one), rows = $('.bs-rows', one), mt = $('.bs-mt', one), E = BEASTS.filter((x) => x.part >= 0);
  one.reset = () => { fallen = false; clearTimeout(timer); one.classList.remove('hit', 'fall'); };
  const strike = () => { if (fallen) return; fallen = true; one.classList.add('hit'); clearTimeout(timer); timer = setTimeout(() => one.classList.add('fall'), calm() ? 0 : 620); };
  st.innerHTML = STATUE + '<i class="bs-rock"></i>'; st.querySelectorAll('.pt').forEach((g) => { g.onclick = () => go(E[+g.classList[1][1]].id); });
  rows.replaceChildren(...E.map((e) => { const b = h('button', 'bs-r', `${beastArt(e.id)}<span><b>${esc(e.id === 'toes' ? 'Feet and ten toes' : e.t)}</b><small>${esc(e.id === 'toes' ? 'After Rome' : e.d)}</small></span>`); b.style.cssText = col(e.hue); b.onclick = () => go(e.id); return b; }));
  const k = h('button', 'bs-stone', '<b>And then the stone</b><small>Tap to see what it does</small>'); k.style.cssText = col(150); k.onclick = strike; rows.append(k);
  mt.innerHTML = '<svg viewBox="0 0 100 70" preserveAspectRatio="none"><path d="M-70 72C-30 56 -4 42 16 27C24 21 28 23 34 17C42 8 50 4 55 3C62 5 68 12 76 20C80 24 84 23 90 28C110 44 140 58 170 72z"/></svg><div><b>A kingdom that will never be destroyed</b><span>The stone became a great mountain and filled the whole earth.</span><button class="peek-go solid">What the stone is</button><button class="bs-again">Stand it up again</button></div>'; $('.peek-go', mt).onclick = () => go('stone'); $('.bs-again', mt).onclick = one.reset; return one;
}

export function beastView(host, ctx) {
  defs(); host.innerHTML = `<div class="re-bar"></div>${['D', 'R'].map((s) => `<div class="bx" data-s="${s}" hidden><div class="bx-list panel-body"></div><div class="lv-jump"></div></div>`).join('')}`;
  const soft = () => (calm() ? 'auto' : 'smooth'), box = Object.fromEntries(['D', 'R'].map((s) => { const el = $(`[data-s="${s}"]`, host); return [s, { el, list: $('.bx-list', el), jump: $('.lv-jump', el), secs: [], cur: -1, spy: 0 }]; }));
  let key = '', one = null;
  const view = seg([['D', 'In Daniel'], ['R', 'In Revelation']], 'D', () => mode(), 'View'); $('.re-bar', host).append(view.el);
  const find = findBeast;
  function section(x) {
    const s = h('section', 'bx-sec', `<div class="bx-pic">${beastArt(x.id === 'heads' ? 'sea' : x.id)}</div><small class="bx-d">${esc(x.d)}</small><h3>${esc(x.t)}</h3><p>${esc(x.line)}</p>`); s.style.cssText = col(x.hue); s.dataset.id = x.id;
    if (x.id === 'heads') { $('.bx-pic', s).remove(); s.append(caesars()); }
    if (x.id === 'sea') s.append(trio(go)); s.append(beastRows(x.rows, ctx));
    const f = h('div', 'bx-foot'), rd = h('button', 'bx-read', `Read ${esc(ctx.label(x.ref[0]))}${ICON.go}`); rd.onclick = () => ctx.openChapter(x.ref[0].book, x.ref[0].c1, x.ref[0].v1); f.append(rd, ctx.sheets.deep(x.notes, x.ls)); const et = homeOf(x.id); if (et) { const w = h('button', 'et-link', `Watch it in End times${ICON.go}`); w.onclick = () => ctx.openStory('endtimes', { id: et }); f.append(w); } s.append(f); return s;
  }
  function statue() {
    const s = h('section', 'bx-sec bx-first', '<h3>One statue, four empires</h3><p>The king saw a statue. Daniel saw the same empires as beasts. Tap one.</p>'); s.style.cssText = col(42); s.dataset.id = 'statue'; one = statueBox(go); s.append(one); return s;
  }
  function build() {
    key = P.bg + P.ink;
    for (const [s, b] of Object.entries(box)) {
      const y = b.list.scrollTop, items = BEASTS.filter((x) => x.side === s); b.secs = [...(s === 'D' ? [statue()] : []), ...items.map(section)];
      b.list.replaceChildren(...b.secs, h('p', 're-end', 'The meanings follow the footnotes and the Life-studies of Daniel and Revelation. Animal shapes by Lorc and Delapouite, game-icons.net, CC BY 3.0.'));
      b.jump.replaceChildren(...b.secs.map((e) => { const q = h('button', '', esc(e.dataset.id === 'statue' ? 'Statue' : find(e.dataset.id).chip)); q.onclick = () => to(b, e); return q; })); b.cur = -1; b.list.scrollTop = y;
    }
  }
  const to = (b, e, how = soft()) => b.list.scrollTo({ top: b.secs[0] === e ? 0 : e.offsetTop - 6, behavior: how });
  function go(id, how) { const x = find(id); if (!x) return; if (view.value !== x.side) { view.set(x.side); mode(); how = 'auto'; } const b = box[x.side]; to(b, b.secs.find((e) => e.dataset.id === id), how); }
  function sync(b) { b.spy = 0; if (!b.secs.length || b.el.hidden) return; const l = b.list, y = l.scrollTop + l.clientHeight * 0.3; let c = 0; b.secs.forEach((e, i) => { if (e.offsetTop <= y) c = i; }); if (l.scrollTop > 0 && l.scrollTop + l.clientHeight > l.scrollHeight - 4) c = b.secs.length - 1; if (c === b.cur) return; b.cur = c; [...b.jump.children].forEach((q, i) => { q.classList.toggle('on', i === c); if (i === c) b.jump.scrollTo({ left: q.offsetLeft - (b.jump.clientWidth - q.offsetWidth) / 2, behavior: soft() }); }); }
  for (const b of Object.values(box)) b.list.addEventListener('scroll', () => { b.spy ||= requestAnimationFrame(() => sync(b)); }, { passive: true });
  function mode() { for (const [s, b] of Object.entries(box)) { b.el.hidden = s !== view.value; sync(b); } }
  return { show(opt) { if (!key) build(); mode(); requestAnimationFrame(() => { view.set(view.value); mode(); if (opt?.id) go(opt.id, 'auto'); }); }, top() { const b = box[view.value]; b.list.scrollTo({ top: 0, behavior: soft() }); }, hide() { one?.reset(); }, theme() { if (key) { build(); mode(); } }, destroy() {} };
}
