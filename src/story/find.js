// Find anything on the Timeline: people, places, moments, kings, prophecies, churches, the events of Revelation.
import { EVENTS, PLACES, LIVES, KINGS, PROPHETS, JOURNEYS, HARMONY } from './data.js';
import { PROPHECIES, CHURCHES, END } from './study.js';
import { $, h, esc, hue, ICON } from './fx.js';
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’“”"']/g, '');
export function finder(ctx, close) {
  const S = ctx.sheets, all = [
    ...LIVES.map((x) => ['Person', x.n, x.line, () => S.life(x), 262]), ...PROPHETS.filter((p) => !LIVES.some((l) => l.n === p.n)).map((x) => ['Prophet', x.n, '', () => S.prophet(x), 262]),
    ...KINGS.map((x) => ['King', x.n, x.side === 'I' ? 'Israel' : x.side === 'J' ? 'Judah' : 'All Israel', () => S.king(x), 42]),
    ...JOURNEYS.map((x) => ['Journey', x.name, '', () => { close(); ctx.go('map', { id: x.id }); }, x.hue]),
    ...Object.values(PLACES).filter((p) => p.refs.length).map((x) => ['Place', x.n, '', () => S.place(x), 172]),
    ...EVENTS.map((x) => ['Moment', x.t, x.pl || x.era.name, () => S.event(x), x.era.hue]),
    ...CHURCHES.map((x, i) => ['Church', x.n, x.kind, () => { close(); ctx.go('churches', { n: i }); }, x.hue]),
    ...END.map((x) => ['Revelation', x.t, x.ph.name, () => S.end(x), x.ph.hue]), ...PROPHECIES.map((x) => ['Prophecy', x.t, ctx.label(x.ot[0]), () => S.prophecy(x), x.g.hue]),
    ...HARMONY.filter((x) => x.t).map((x) => ['Gospels', x.t, x.pl || '', () => S.harmony(x), 350]),
  ].map((a) => ({ a, k: norm(a[1]), k2: norm(a[2] || '') }));
  const el = h('div', 'sy-find', `<div class="sf-bar">${ICON.search}<input type="search" placeholder="A person, place or moment" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Find on the Timeline"><button aria-label="Close search">Cancel</button></div><div class="sf-list panel-body"></div>`), inp = $('input', el), list = $('.sf-list', el);
  const show = () => {
    const q = norm(inp.value.trim()); list.scrollTop = 0; list.replaceChildren();
    if (!q) { const w = h('div', 'sy-chips'); for (const t of ['David', 'Jerusalem', 'Elijah', 'Passover', 'Babylon', 'Galilee', 'New Jerusalem', 'Paul']) { const b = h('button', '', t); b.onclick = () => { inp.value = t; show(); }; w.append(b); } list.append(h('div', 'sy-lab', 'Try'), w); return; }
    const hit = all.map((x) => ({ x, s: x.k === q ? 0 : x.k.startsWith(q) ? 1 : x.k.includes(' ' + q) ? 2 : x.k.includes(q) ? 3 : x.k2.includes(q) ? 4 : 9 })).filter((x) => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 40);
    if (!hit.length) { list.append(h('p', 'sf-none', 'Nothing by that name here.')); return; }
    for (const { x: { a } } of hit) { const b = h('button', 'sf-row', `<i style="background:${hue(a[4])}"></i><span><b>${esc(a[1])}</b>${a[2] ? `<small>${esc(a[2])}</small>` : ''}</span><em>${a[0]}</em>`); b.onclick = () => { inp.blur(); a[3](); }; list.append(b); }
  };
  inp.oninput = show; $('.sf-bar button', el).onclick = close; list.addEventListener('scroll', () => { if (document.activeElement === inp && list.scrollTop > 20) inp.blur(); }, { passive: true }); show();
  return { el, focus: () => inp.focus() };
}
