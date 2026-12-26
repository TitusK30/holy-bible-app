// Find anything on the Timeline: people, places, moments, kings, prophecies, names, types, books, the events of Revelation.
import { EVENTS, PLACES, LIVES, KINGS, PROPHETS, JOURNEYS } from './data.js';
import { PROPHECIES, CHURCHES, END } from './study.js';
import { HOUSES } from './temple.js';
import { FEASTS, OFFERINGS } from './feasts.js';
import { TYPES, typeHue } from './types.js';
import { NAMES } from './names.js';
import { FAMILY, WOMEN } from './family.js';
import { EMPIRES, STONE, LAST } from './beasts.js';
import { SIGNS, TOLD } from './signs.js';
import { AGES } from './city.js';
import { STEPS } from './history.js';
import { BOOKS } from './books.js';
import { $, h, esc, hue, ICON } from './fx.js';
// Words people search for that are not in the title itself.
const ALSO = { 'the lost son': 'prodigal son', 'expiation': 'day of atonement yom kippur', 'unleavened bread': 'matzah', 'the lampstand': 'menorah candlestick', 'the ark': 'ark of the covenant', 'passover': 'pesach', 'tabernacles': 'booths sukkot', 'pentecost': 'weeks shavuot' };
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f‘’“”"']/g, '');
export function finder(ctx, close) {
  const S = ctx.sheets, open = (id, opt) => { close(); ctx.go(id, opt); }, all = [
    ...LIVES.map((x) => ['Person', x.n, x.line, () => S.life(x), 262]), ...PROPHETS.filter((p) => !LIVES.some((l) => l.n === p.n)).map((x) => ['Prophet', x.n, '', () => S.prophet(x), 262]),
    ...KINGS.map((x) => ['King', x.n, x.side === 'I' ? 'Israel' : x.side === 'J' ? 'Judah' : 'All Israel', () => S.king(x), 42]),
    ...JOURNEYS.map((x) => ['Journey', x.name, '', () => { close(); ctx.go('map', { id: x.id }); }, x.hue]),
    ...Object.values(PLACES).filter((p) => p.refs.length).map((x) => ['Place', x.n, '', () => S.place(x), 172]),
    ...EVENTS.map((x) => ['Moment', x.t, x.pl || x.ph?.name || x.era.name, () => S.event(x), x.era.hue]),
    ...CHURCHES.map((x, i) => ['Church', x.n, x.kind, () => { close(); ctx.go('churches', { n: i }); }, x.hue]),
    ...END.map((x) => ['Revelation', x.t, x.ph.name, () => S.end(x), x.ph.hue]), ...PROPHECIES.map((x) => ['Prophecy', x.t, ctx.label(x.ot[0]), () => S.prophecy(x), x.g.hue]),
    ...SIGNS.map((x) => ['Miracle', x.t, x.pl, () => S.sign(x), x.k[2]]), ...TOLD.map((x) => ['Parable', x.t, x.k[1], () => S.sign(x), x.k[2]]),
    ...NAMES.map((x) => ['Name', x.t, x.tr, () => S.nameOf(x), x.gr.hue]), ...TYPES.map((x) => ['Type', x.t, x.christ, () => S.type(x), typeHue(x)]),
    ...FEASTS.map((x) => ['Feast', x.t, x.when, () => S.feast(x), x.hue]), ...OFFERINGS.map((x) => ['Offering', x.t, x.christ, () => S.offering(x), x.hue]),
    ...HOUSES.flatMap((q) => [['Temple', q.name, q.when, () => open('temple', { house: q.id }), 42], ...q.stops.map((x) => ['Temple', x.t, q.name, () => open('temple', { house: q.id, stop: x.id }), 42]), ...(q.covers || []).map((x) => ['Temple', x.t, q.name, () => S.cover(x), 42])]),
    ...AGES.flatMap((q) => [['Jerusalem', q.name, q.when, () => open('city', { age: q.id }), 28], ...q.places.map((x) => ['Jerusalem', x.t, q.name, () => open('city', { age: q.id, place: x.id }), 28])]),
    ...FAMILY.filter((x) => !LIVES.some((l) => l.n === x.n)).map((x) => ['Family tree', x.n, x.on === 'l' ? 'Luke 3' : x.on === 'm' ? 'Matthew 1' : 'Matthew 1 and Luke 3', () => open('family', { i: x.i }), x.on === 'm' ? 350 : 150]), ...Object.keys(WOMEN).filter((n) => !LIVES.some((l) => l.n === n)).map((n) => ['Family tree', n, 'Matthew 1', () => S.woman(n), 350]),
    ...[...EMPIRES, STONE].map((x) => ['Daniel', x.n, x.bs, () => S.empire(x), x.hue]), ...LAST.map((x) => ['The beast', x.t, 'Revelation 13', () => S.lastBeast(x), 352]),
    ...STEPS.map((x) => ['Church history', x.t, x.when, () => S.step(x), x.ch.hue]), ...BOOKS.map((x) => ['Book', ctx.name(x.id), x.who, () => S.bookOf(x), x.k.hue]),
  ].map((a) => ({ a, k: norm(a[1]), k2: norm(`${a[2] || ''} ${ALSO[norm(a[1])] || ''}`) }));
  const el = h('div', 'sy-find', `<div class="sf-bar">${ICON.search}<input type="search" placeholder="A person, place, name or moment" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Find on the Timeline"><button aria-label="Close search">Cancel</button></div><div class="sf-list panel-body"></div>`), inp = $('input', el), list = $('.sf-list', el);
  const show = () => {
    const q = norm(inp.value.trim()); list.scrollTop = 0; list.replaceChildren();
    if (!q) { const w = h('div', 'sy-chips'); for (const t of ['David', 'Jerusalem', 'Passover', 'Babylon', 'Shepherd', 'Lampstand', 'New Jerusalem', 'Luther']) { const b = h('button', '', t); b.onclick = () => { inp.value = t; show(); }; w.append(b); } list.append(h('div', 'sy-lab', 'Try'), w); return; }
    const hit = all.map((x) => ({ x, s: x.k === q ? 0 : x.k.startsWith(q) ? 1 : x.k.includes(' ' + q) ? 2 : x.k.includes(q) ? 3 : x.k2.includes(q) ? 4 : 9 })).filter((x) => x.s < 9).sort((a, b) => a.s - b.s).slice(0, 60);
    if (!hit.length) { list.append(h('p', 'sf-none', 'Nothing by that name here.')); return; }
    for (const { x: { a } } of hit) { const b = h('button', 'sf-row', `<i style="background:${hue(a[4])}"></i><span><b>${esc(a[1])}</b>${a[2] ? `<small>${esc(a[2])}</small>` : ''}</span><em>${a[0]}</em>`); b.onclick = () => { inp.blur(); a[3](); }; list.append(b); }
  };
  inp.oninput = show; $('.sf-bar button', el).onclick = close; list.addEventListener('scroll', () => { if (document.activeElement === inp && list.scrollTop > 20) inp.blur(); }, { passive: true }); show();
  return { el, focus: () => inp.focus() };
}
