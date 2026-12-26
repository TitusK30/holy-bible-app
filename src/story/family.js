// From Adam to Jesus as two lines on one map: Matthew's list and Luke's. They run together to David, part, touch at
// Zerubbabel, and end in the same Person.
import { parseRefs, lines, LIVES, KINGS } from './data.js';
import { P, $, h, esc, hue, seg, clamp, calm } from './fx.js';
export const LINE = { m: 350, l: 150 }; // the same colours as in the Gospels tab

// name | in the lifelines under this name | brothers and sons beside the line | with (a woman Matthew names) | one line | verses
const trunk = lines(`
Adam||||The first man, "the son of God."|Luk 3:38; Gen 2:7
Seth||Cain, Abel|||Gen 4:25
Enosh|||||Gen 4:26
Cainan|Kenan|||Also written Kenan.|Gen 5:9-14
Maleleel|Mahalalel|||Also written Mahalalel.|Gen 5:15-17
Jared|||||Gen 5:18-20
Enoch|||||Gen 5:21-24
Methuselah|||||Gen 5:25-27
Lamech|||||Gen 5:28-31
Noah|||||Gen 6:8-9
Shem||Ham, Japheth|||Gen 9:26
Arphaxad|Arpachshad||||Gen 11:10-13
Cainan|-|||Only Luke gives this name. It is also in the old Greek translation of Genesis, but not in the Hebrew.|Luk 3:36
Sala|Shelah||||Gen 11:14-15
Eber|||||Gen 11:16-17
Peleg||Joktan|||Gen 10:25
Reu|||||Gen 11:20-21
Serug|||||Gen 11:22-23
Nahor|||||Gen 11:24-25
Terah|||||Gen 11:26-32
Abraham||Nahor, Haran||Matthew's list starts here.|Gen 12:1-3; Mat 1:2
Isaac||Ishmael|||Gen 21:1-5
Jacob||Esau|||Gen 25:23-26
Judah|-|Reuben, Simeon, Levi, Joseph and seven more||The fourth son of Jacob. The scepter was promised to his tribe.|Gen 29:35; Gen 49:8-10
Pharez|-|Zarah|Tamar|His twin put out a hand first, but Pharez came out ahead.|Gen 38:27-30; Rut 4:18
Hezron|-||||Rut 4:18-19
Aram|-|||Called Ram in the Old Testament.|Rut 4:19
Aminadab|-|||His daughter Elisheba married Aaron.|Exo 6:23; Rut 4:19-20
Nahshon|-|||Leader of the tribe of Judah in the wilderness.|Num 2:3; Rut 4:20
Salmon|-||||Mat 1:5; Rut 4:20-21
Boaz|||Rahab|Rahab of Jericho was his mother.|Mat 1:5; Rut 4:13
Obed|-||Ruth|The baby Naomi held in her arms.|Rut 4:13-17
Jesse|-|||The farmer of Bethlehem with eight sons.|1Sa 16:1-13; Isa 11:1
David||Eliab, Abinadab, Shammah and four more||The two lines part here: Solomon in Matthew, Nathan in Luke.|2Sa 7:12-13; Mat 1:6
`);
const kingLine = lines(`
Solomon||||The king's son.|1Ki 1:39
Rehoboam|||||1Ki 14:21
Abijah|||||1Ki 15:1-8
Asa|||||1Ki 15:9-15
Jehoshaphat|||||1Ki 22:41-43
Joram|Jehoram||||2Ki 8:16-18
Ahaziah|x|||Matthew leaves him out, along with his son and grandson.|2Ki 8:25-27; 1Ch 3:11
Joash|x|||Left out of Matthew's list.|1Ch 3:11
Amaziah|x|||Left out of Matthew's list.|1Ch 3:12
Uzziah||||Also called Azariah.|2Ch 26:3-5
Jotham|||||2Ch 27:1-6
Ahaz|||||2Ki 16:1-4
Hezekiah|||||2Ki 18:1-6
Manasseh|||||2Ch 33:10-13
Amon|||||2Ki 21:19-22
Josiah|||||2Ki 22:1-2
Jehoiakim|x|||Left out of Matthew's list.|1Ch 3:15-16
Jeconiah|Jehoiachin|||Taken to Babylon. Jeremiah said that no son of his would sit on David's throne.|Jer 22:28-30; Mat 1:11
`);
const nathan = 'Nathan Mattatha Menna Melea Eliakim Jonam Joseph Judah Simeon Levi Matthat Jorim Eliezer Joshua Er Elmadam Cosam Addi Melchi Neri'.split(' ');
const back = 'Rhesa Joanan Joda Josech Semein Mattathias Maath Naggai Esli Nahum Amos Mattathias Joseph Jannai Melchi Levi Matthat Heli'.split(' '), abiud = 'Abiud Eliakim Azor Zadok Achim Eliud Eleazar Matthan Jacob'.split(' ');
export const FAMILY = []; const LK = parseRefs('Luk 3:23-38'), MT = parseRefs('Mat 1:12-16');
const add = (o) => { o.i = FAMILY.length; FAMILY.push(o); return o; };
const full = (r, on) => add({ n: r[0], lf: r[1] === 'x' || r[1] === '-' ? null : r[1] || r[0], omit: r[1] === 'x', side: r[2], wife: r[3], line: r[4], refs: parseRefs(r[5]), on });
const T = trunk.map((r, i) => full(r, i >= 20 ? 'ml' : 'l')), K = kingLine.map((r) => full(r, 'm')); K[0].wife = 'Bathsheba';
const N1 = nathan.map((n, i) => add({ n, on: 'l', refs: i ? LK : parseRefs('2Sa 5:14; Luk 3:31'), line: i ? 'Only his name is recorded, here in Luke 3.' : 'A son of David and Bathsheba, born in Jerusalem. He never sat on the throne.' }));
const S1 = add({ n: 'Salathiel', on: 'ml', refs: parseRefs('Mat 1:12; Luk 3:27; 1Ch 3:17'), line: 'Also written Shealtiel. Both Gospels name a Salathiel and a Zerubbabel at this point. Whether they are the same two men is debated.' }), Z1 = add({ n: 'Zerubbabel', on: 'ml', lf: 'Zerubbabel', refs: parseRefs('Mat 1:12-13; Luk 3:27; Ezr 3:8'), line: 'He led the captives home and laid the foundation of the temple.' });
const N2 = back.map((n) => add({ n, on: 'l', refs: LK, line: n === 'Heli' ? 'Luke calls Joseph his son. The footnote explains that Joseph was his son-in-law, so this is the line of Mary.' : 'Only his name is recorded, here in Luke 3.', notes: n === 'Heli' ? ['Mat 1:16.1', 'Luk 3:23.3'] : null })), M2 = abiud.map((n) => add({ n, on: 'm', refs: MT, line: 'Only his name is recorded, here in Matthew 1.' }));
const J = add({ n: 'Joseph', on: 'm', refs: parseRefs('Mat 1:16; Mat 1:18-25'), line: 'The husband of Mary, a righteous man. By law he gave Jesus the place of a son of David.', notes: ['Mat 1:16.1', 'Mat 1:16.2'] }), M = add({ n: 'Mary', on: 'l', lf: 'Mary', woman: true, refs: parseRefs('Luk 1:26-38; Mat 1:16'), line: 'Of her was born Jesus, who is called Christ.', notes: ['Mat 1:16.3'] }), JC = add({ n: 'Jesus', on: 'ml', lf: 'Jesus', refs: parseRefs('Mat 1:16-17; Luk 3:23; Gal 4:4'), line: 'Son of David, Son of Abraham, Son of Man, Son of God.', notes: ['Mat 1:1.1', 'Mat 1:17.4'] });
K[17].notes = ['Mat 1:11.2']; K[6].notes = K[7].notes = K[8].notes = ['Mat 1:8.1']; K[16].notes = ['Mat 1:11.1']; T[33].notes = ['Mat 1:6.1']; T[24].notes = ['Mat 1:3.1']; T[31].notes = ['Mat 1:5.3']; T[30].notes = ['Mat 1:5.1', 'Mat 1:5.2'];
export const WOMEN = { Tamar: ['Gen 38:13-30; Mat 1:3', 'Wronged by Judah’s house, she would not be left without a son. She is the first woman in Matthew’s list.', 'Mat 1:3.2'], Rahab: ['Jos 2:1-14; Jos 6:25; Mat 1:5', 'A prostitute in Jericho who hid the spies and believed in their God.', 'Mat 1:5.1'], Ruth: ['Rut 1:16-17; Rut 4:13; Mat 1:5', 'A widow from Moab who came to take refuge under the wings of the God of Israel.', 'Mat 1:5.3'], Bathsheba: ['2Sa 12:24; 1Ki 1:28-30; Mat 1:6', 'Matthew does not write her name, only "her who had been the wife of Uriah." Grace reached even there.'.replace(/"([^"]*)"/g, '“$1”'), 'Mat 1:6.3'] };
// rows on the page: [Matthew's man, Luke's man] or one for both
const ROWS = [...T.map((x) => ({ x })), ...N1.map((l, i) => ({ l, m: K[i] || null })), { x: S1 }, { x: Z1 }, ...N2.map((l, i) => ({ l, m: M2[[0, 2, 4, 6, 8, 10, 12, 14, 16].indexOf(i)] || null })), { l: M, m: J }, { x: JC }];
const prevOf = new Map(), nextOf = new Map(); { const L = [...T, ...N1, S1, Z1, ...N2, M, JC], R = [...T.slice(20), ...K, S1, Z1, ...M2, J, JC]; for (const A of [R, L]) A.forEach((p, i) => { if (i && !prevOf.has(p)) prevOf.set(p, A[i - 1]); if (i < A.length - 1 && !nextOf.has(p)) nextOf.set(p, [A[i + 1]]); else if (i < A.length - 1 && !nextOf.get(p).includes(A[i + 1])) nextOf.get(p).push(A[i + 1]); }); }
export const kin = (p) => [prevOf.get(p), nextOf.get(p) || []];
export const lifeOf = (p) => (p.lf && LIVES.find((l) => l.n === p.lf)) || null; export const kingOf = (p) => (K.includes(p) || p.n === 'David' ? KINGS.find((k) => k.side !== 'I' && k.n === (p.lf || p.n)) : null);
const JUMP = [['Adam', T[0]], ['Noah', T[9]], ['Abraham', T[20]], ['David', T[33]], ['Exile', S1], ['Jesus', JC]];

export function familyView(host, ctx) {
  host.innerHTML = '<div class="re-bar"></div><div class="fm panel-body"><div class="fm-in"></div></div><div class="lv-jump"></div>';
  const sc = $('.fm', host), box = $('.fm-in', host), jump = $('.lv-jump', host); let key = '', spy = 0, W = 0;
  const view = seg([['ml', 'Both'], ['m', 'Matthew'], ['l', 'Luke']], 'ml', () => { box.dataset.on = view.value; }, 'Which list'); $('.re-bar', host).append(view.el); box.dataset.on = 'ml';
  const btn = (p, side) => { const b = h('button', `fm-p ${side}${p.omit ? ' omit' : ''}${p === JC ? ' jesus' : ''}${['Adam', 'Noah', 'Abraham', 'David'].includes(p.n) && p.on !== 'm' ? ' big' : ''}`, `<i></i><b>${esc(p.n)}</b>`); b.dataset.i = p.i; b.onclick = () => ctx.sheets.kin(p); return b; };
  function build() {
    key = P.bg + P.ink; box.style.setProperty('--m', hue(LINE.m)); box.style.setProperty('--l', hue(LINE.l)); box.replaceChildren(h('div', 'fm-svg')); 
    for (const r of ROWS) { const e = h('div', 'fm-row' + (r.x ? '' : ' two')); if (r.x) { e.append(btn(r.x, r.x.on === 'l' ? 'one' : 'both')); const x = r.x; if (x.wife) { const w = h('button', 'fm-w', esc(x.wife)); w.onclick = () => ctx.sheets.woman(x.wife); e.append(w); } if (x.side) e.append(h('span', 'fm-s', esc(x.side))); } else { const L = h('div', 'fm-h'), R = h('div', 'fm-h'); if (r.m) { L.append(btn(r.m, 'm')); if (r.m.wife) { const w = h('button', 'fm-w sm', esc(r.m.wife)); w.onclick = () => ctx.sheets.woman(r.m.wife); L.append(w); } } if (r.l) R.append(btn(r.l, 'l')); e.append(L, R); } r.el = e; box.append(e); }
    box.insertBefore(h('div', 'fm-lab', '<b style="color:var(--m)">The kings</b><b style="color:var(--l)">Another son of David</b>'), ROWS[34].el); box.insertBefore(h('div', 'fm-lab', '<b style="color:var(--m)">To Joseph</b><b style="color:var(--l)">To Mary</b>'), ROWS[56].el);
    jump.replaceChildren(...JUMP.map(([t, p]) => { const b = h('button', '', t); b.onclick = () => at(p); return b; })); draw(); sync();
  }
  const at = (p, quick) => { const e = box.querySelector(`[data-i="${p.i}"]`); sc.scrollTo({ top: e.closest('.fm-row').offsetTop - (p === JC ? 0 : 90), behavior: quick || calm() ? 'auto' : 'smooth' }); if (quick) { e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1400); } };
  function draw() {
    W = box.clientWidth; if (!W) return; const y = (r) => r.el.offsetTop + r.el.offsetHeight / 2, x2 = W / 2 + 22, a = 24, b = 32, Y = ROWS.map(y), H = box.scrollHeight, s1 = 33, z = 55, j = ROWS.length - 1;
    const curve = (x0, y0, x1, y1) => `C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`;
    const one = 28, m = `M${a} ${Y[20]}V${Y[j - 1]}${curve(a, Y[j - 1], one, Y[j])}`, l = `M${one} ${Y[0]}V${Y[19]}${curve(one, Y[19], b, Y[20])}V${Y[s1]}${curve(b, Y[s1], x2, Y[s1 + 1])}V${Y[z - 2]}${curve(x2, Y[z - 2], b, Y[z - 1])}V${Y[z]}${curve(b, Y[z], x2, Y[z + 1])}V${Y[j - 1]}${curve(x2, Y[j - 1], one, Y[j])}`;
    $('.fm-svg', box).innerHTML = `<svg style="width:${W}px;height:${H}px" viewBox="0 0 ${W} ${H}"><path d="${l}" class="ln l"/><path d="${m}" class="ln m"/></svg>`;
  }
  function sync() { spy = 0; const y = sc.scrollTop + sc.clientHeight * 0.4; let k = 0; JUMP.forEach(([, p], i) => { const e = box.querySelector(`[data-i="${p.i}"]`); if (e && e.closest('.fm-row').offsetTop <= y) k = i; }); if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 8) k = 5; [...jump.children].forEach((b, i) => b.classList.toggle('on', i === k)); }
  sc.addEventListener('scroll', () => { spy ||= requestAnimationFrame(sync); }, { passive: true }); const ro = new ResizeObserver(() => { if (key && box.clientWidth !== W) draw(); }); ro.observe(box);
  return { show(opt) { if (!key) build(); requestAnimationFrame(() => { view.set(view.value); draw(); if (opt?.i != null) at(FAMILY[opt.i], true); sync(); }); }, hide() {}, theme() { if (key) { const s = sc.scrollTop; build(); sc.scrollTop = s; } }, destroy() { ro.disconnect(); } };
}
