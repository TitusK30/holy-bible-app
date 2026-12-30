// The seven seals, seven trumpets and seven bowls: a row of seven medallions under the picture, and a page that shows all three sets
// at once, each one opening out of the last of the set before it. Words, verses and notes come from study.js.
import { SEVENS } from './study.js';
import { STEPS } from './endtimes-data.js';
import { MORE } from './endtimes-shapes.js';
import { SHAPES } from './revanim-shapes.js';
import { SHAPE } from './beastshapes.js';
import { h, esc, ICON } from './fx.js';

const IDS = [['seal1', 'seal2', 'seal3', 'seal4', 'souls', 'shaken', 'silence'], ['trumpet1', 'trumpet2', 'trumpet3', 'trumpet4', 'key', 'east', 'trumpet7'], ['bowl1', 'bowl2', 'bowl3', 'bowl4', 'bowl5', 'bowl6', 'bowl7']];
const p = (k) => `<path d="${SHAPE[k] || MORE[k] || SHAPES[k]}"/>`, sunRays = Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} 256 256)" d="M236 28h40l-8 74h-24z"/>`).join('');
const DRAW = { half: `${sunRays}<path d="M256 134a122 122 0 0 1 0 244z"/><circle cx="256" cy="256" r="122" fill="none" stroke="currentColor" stroke-width="26"/>`, sun: `${sunRays}<circle cx="256" cy="256" r="122"/>`, drop: '<path d="M256 40c-20 90-138 180-138 292a138 138 0 0 0 276 0C394 220 276 130 256 40z"/>', river: '<g fill="none" stroke="currentColor" stroke-width="40" stroke-linecap="round"><path d="M180 48c-70 100 90 130 20 240-30 50-90 90-110 176"/><path d="M300 48c-70 100 100 140 60 240-20 60 40 100 66 176"/></g><path d="M250 250l-34 70 44 30-30 84" fill="none" stroke="currentColor" stroke-width="22" stroke-linejoin="round"/>', quake: '<path d="M40 300l70-24 44 40 38-70 60 34-40 172H40z"/><path d="M472 300l-74-30-40 44-44-60-22 10-40 208h220z"/><path d="M292 40l-60 104 52 34-34 66" fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>', sores: '<circle cx="256" cy="256" r="186" fill="none" stroke="currentColor" stroke-width="34"/><circle cx="196" cy="196" r="40"/><circle cx="322" cy="226" r="32"/><circle cx="238" cy="332" r="46"/><circle cx="348" cy="336" r="22"/>' };
const FACE = [
  [['horse', '#f3eee0', '#3b3326'], ['horse', '#c93a30'], ['horse', '#26262b'], ['horse', '#8fae7c', '#16210f'], ['pray', '#7d4a86'], ['quake', '#6d3b2c'], ['trumpet', '#c98f22']],
  [['fire', '#c4571f'], ['wave', '#23719f'], ['fall', '#6f7f2c'], ['half', '#3d4470'], ['key', '#5b2a1c'], ['spears', '#a32a24'], ['crown', '#c98f22']],
  [['sores', '#6c8f2c'], ['wave', '#9c1820'], ['drop', '#c23a32'], ['sun', '#d9791a'], ['throne', '#2a2238'], ['river', '#3d8fbf'], ['quake', '#5d4c80']],
];
export const SETS = SEVENS.map((s, n) => ({ ...s, n, items: s.list.map((x, i) => ({ ...x, n, i, one: s.one, step: STEPS.find((q) => q.id === IDS[n][i]), ic: FACE[n][i] })) }));
const BY = new Map(SETS.flatMap((s) => s.items.map((x) => [x.step.id, x])));
export const sevenOf = (id) => BY.get(id);
// footnote Rev 16:12.1: how the bowls answer the trumpets
const PAIR = { 1: 'The sea', 2: 'The rivers', 3: 'The sun', 4: 'The beast’s kingdom', 5: 'The river Euphrates' }, HOW = { 1: ['a third turns to blood', 'all of it turns to blood'], 2: ['a third turns bitter', 'all turn to blood'], 3: ['a third goes dark', 'it burns men'], 4: ['locusts torment men', 'his throne goes dark'], 5: ['200 million horsemen', 'dried up for the kings'] };

export const medal = (x, cls = '') => `<i class="et-md ${cls}" style="--m:${x.ic[1]};--k:${x.ic[2] || '#fff'}"><svg viewBox="0 0 512 512">${DRAW[x.ic[0]] || p(x.ic[0])}</svg></i>`;
// the row of seven that sits with a step; go(step) when one is tapped, all(item) for the whole page
export function rail(x, go, all) {
  const s = SETS[x.n], e = h('div', 'et-rail'), top = h('button', 'et-rcap', `<b>${esc(x.step.when)}</b>${/^\w+ \d$/.test(x.step.when) ? '<span>of seven</span>' : ''}${ICON.go}`), row = h('div', 'et-seven'); top.setAttribute('aria-label', `${s.one} ${x.i + 1} of seven. See all three sets of seven`); top.onclick = () => all(x);
  s.items.forEach((q, i) => { const b = h('button', i === x.i ? 'on' : i < x.i ? 'done' : '', medal(q)); b.setAttribute('aria-label', `${s.one} ${i + 1}: ${q.t}`); if (i === x.i) b.setAttribute('aria-current', 'step'); b.onclick = () => (i === x.i ? all(x) : go(q.step)); row.append(b); }); e.append(row, top); return e;
}

// the page: three rows, one inside the other, and the chosen one below
export function sevensPage(host, { ctx, still, watch, tint, open }) {
  let cur = SETS[0].items[0]; const wrap = h('div', 'et-sv'), sets = h('div', 'et-sets'), det = h('div', 'et-det'); wrap.append(h('header', 'et-head', '<h2>Seven seals, seven trumpets, seven bowls</h2><p class="et-say">Three sets of seven, each inside the one before. The last seal opens into the trumpets, and the last trumpet opens into the bowls.</p>'), sets, det); host.replaceChildren(wrap);
  const cells = new Map();
  SETS.forEach((s) => { const w = h('section', `et-set n${s.n}`, `<header><b>${esc(s.name)}</b><small>${esc(s.when)}</small></header>`), row = h('div', 'et-seven'); w.style.cssText = tint(s.hue); s.items.forEach((x, i) => { const b = h('button', '', `${medal(x)}<small>${i + 1}</small>`); b.setAttribute('aria-label', `${s.one} ${i + 1}: ${x.t}`); b.onclick = () => pick(x, true); cells.set(x, b); row.append(b); }); w.append(row); sets.append(w); if (s.n < 2) { const l = h('button', 'et-into', `<span>${s.one} 7 opens into the seven ${SETS[s.n + 1].name.toLowerCase()}</span>`); l.style.cssText = tint(SETS[s.n + 1].hue); l.onclick = () => pick(SETS[s.n + 1].items[0], true); sets.append(l); } });
  function pick(x, move) {
    cur = x; const s = SETS[x.n], k = x.n * 7 + x.i, nth = (d) => { const q = k + d; return SETS[Math.floor(q / 7)]?.items[q % 7]; }; for (const [q, b] of cells) { b.classList.toggle('on', q === x); b.setAttribute('aria-pressed', q === x); }
    det.style.cssText = tint(s.hue); const c = h('canvas', 'et-still'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `A still picture: ${x.t}`);
    const top = h('div', 'et-dh', `${medal(x)}<div><small>${s.one} ${x.i + 1} of seven</small><h3>${esc(x.t)}</h3></div>`), nav = h('div', 'et-dn'), pv = h('button', 'et-go', `${ICON.left}Previous`), nx = h('button', 'et-go', `Next${ICON.right}`), w = h('button', 'et-go solid', `${ICON.play}Watch this`); pv.disabled = !nth(-1) || k === 0; nx.disabled = !nth(1); pv.onclick = () => pick(nth(-1), true); nx.onclick = () => pick(nth(1), true); w.onclick = () => watch(x.step); nav.append(pv, w, nx);
    const kids = [top, c, h('p', 'et-say', esc(x.line)), nav, open.verses(x.refs), ctx.sheets.deep(x.notes, x.ls)];
    if (x.n && PAIR[x.i]) { const a = SETS[1].items[x.i], b = SETS[2].items[x.i], g = h('div', 'et-pair', `<b>${PAIR[x.i]}, struck twice</b>`); for (const [q, t] of [[a, HOW[x.i][0]], [b, HOW[x.i][1]]]) { const r = h('button', q === x ? 'on' : '', `${medal(q)}<span><small>${SETS[q.n].one} ${q.i + 1}</small>${esc(t)}</span>`); r.onclick = () => pick(q, true); g.append(r); } g.append(ctx.sheets.deep(['Rev 16:12.1'])); kids.push(g); }
    const m = h('button', 'et-go', `Everything about this step${ICON.go}`); m.onclick = () => open.more(x.step); kids.push(m); det.replaceChildren(...kids); still(c, x.step.id);
    if (move) { const y = det.offsetTop - host.scrollTop; if (y > host.clientHeight * 0.55 || y < 0) host.scrollTo({ top: det.offsetTop - host.clientHeight * 0.3, behavior: open.soft() }); }
  }
  return { pick, get cur() { return cur; } };
}
