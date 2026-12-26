// The Timeline page: six ways to look at the same story. Loaded only when it is first opened.
import './story.css';
import { ERAS, TOTAL, DEBATED, SPANS, toP, eraDates, whereIs } from './where.js';
import { EVENTS, PLACES, KINGS, PROPHETS, LIVES, LETTERS } from './data.js';
import { P, $, h, esc, hue, readTheme, clamp, lerp, fit, tween, calm, poke, roundRect, ICON } from './fx.js';
import { StoryMap, ROUTES } from './map.js';
import { riverView, eventDate } from './river.js';
import { mapView } from './journeys.js';
import { paulView } from './paul.js';
import { kingsView } from './kings.js';
import { gospelsView, GOSPELS } from './gospels.js';
import { livesView } from './lives.js';

const TABS = [
  ['story', 'Story', riverView, '<path d="M3 13c3 0 3-5 6-5s3 7 6 7 3-4 6-4"/><circle cx="9" cy="8" r="1.7"/><circle cx="15" cy="15" r="1.7"/>'],
  ['map', 'Map', mapView, '<path d="M9 4.5 3.5 6.500v13L9 17.500l6 2 5.5-2v-13l-5.5 2zM9 4.500v13M15 6.500v13"/>'],
  ['kings', 'Kings', kingsView, '<path d="M4 17.5 3 7.500l5 4 4-6 4 6 5-4-1 10zM5 20.500h14"/>'],
  ['gospels', 'Gospels', gospelsView, '<path d="M6 4v16M10 4v16M14 4v16M18 4v16"/><circle cx="6" cy="9" r="1.8"/><circle cx="14" cy="9" r="1.8"/><circle cx="10" cy="15" r="1.8"/><circle cx="18" cy="15" r="1.8"/>'],
  ['paul', 'Paul', paulView, '<rect x="3.5" y="6" width="17" height="12.5" rx="2.4"/><path d="M4.5 8l7.5 5.600L19.5 8"/>'],
  ['lives', 'Lives', livesView, '<path d="M3 6h11M6 10.500h13M9 15h8M12 19.500h9"/>'],
];
let api = null;
export function initStory(body, main) {
  if (api) return api;
  readTheme(); const views = {}; let cur = null, themeKey = '';
  const nav = h('div', 'sy-tabs', `<i class="sy-ind"></i>${TABS.map(([id, t, , ic]) => `<button data-t="${id}" role="tab"><svg viewBox="0 0 24 24">${ic}</svg><span>${t}</span></button>`).join('')}`), stage = h('div', 'sy-stage'); nav.setAttribute('role', 'tablist');
  body.replaceChildren(nav, stage);
  const ctx = { ...main, sheets: null }; ctx.sheets = sheets(ctx, (...a) => go(...a));
  function go(id, opt) {
    const def = TABS.find((t) => t[0] === id) || TABS[0]; id = def[0];
    if (cur && cur !== id) { views[cur].hide?.(); views[cur].el.classList.remove('on'); }
    const dir = cur ? Math.sign(TABS.findIndex((t) => t[0] === id) - TABS.findIndex((t) => t[0] === cur)) : 0;
    let v = views[id]; const el = v?.el || h('div', `sy-view sy-${id}`); if (!v) { stage.append(el); el.classList.add('on'); v = views[id] = def[2](el, ctx); v.el = el; } el.classList.add('on');
    if (dir && !calm()) el.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,.8,.22,1)' });
    cur = id; localStorage.setItem('storyTab', id);
    nav.querySelectorAll('button').forEach((b) => { const on = b.dataset.t === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) { const i = $('.sy-ind', nav); i.style.width = `${b.offsetWidth}px`; i.style.transform = `translateX(${b.offsetLeft}px)`; } });
    v.show(opt); poke();
  }
  nav.querySelectorAll('button').forEach((b) => { b.onclick = () => { if (b.dataset.t !== cur) go(b.dataset.t); }; });
  new MutationObserver(() => { if (cur) theme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-shade', 'style'] });
  function theme() { const s = getComputedStyle(document.documentElement), k = ['--bg', '--accent', '--ts', '--ui'].map((n) => s.getPropertyValue(n)).join(); if (k === themeKey) return; const first = !themeKey; themeKey = k; readTheme(); if (!first) for (const v of Object.values(views)) v.theme?.(); }
  new ResizeObserver(() => { const b = $('button.on', nav), i = $('.sy-ind', nav); if (b) { i.style.width = `${b.offsetWidth}px`; i.style.transform = `translateX(${b.offsetLeft}px)`; } }).observe(nav);
  api = {
    open(tab, opt) { theme(); go(tab || cur || localStorage.getItem('storyTab') || 'story', opt); }, hide() { views[cur]?.hide?.(); }, refresh() { views.story?.refreshDots(); poke(); },
    where: (book, ch) => ctx.sheets.where(book, ch), views, sheets: ctx.sheets, theme,
  };
  return api;
}

// ---------- The cards that slide up ----------
function sheets(ctx, go) {
  const kick = (t) => h('div', 'peek-kicker', esc(t)), title = (t) => h('div', 'sy-title', esc(t));
  const foot = (...bs) => { const f = h('div', 'peek-foot sy-foot'); for (const [t, fn, solid] of bs) { const b = h('button', 'peek-go' + (solid ? ' solid' : ''), esc(t)); b.onclick = fn; f.append(b); } return f; };
  const open = (box, f, onclose) => { const p = ctx.openPeek(box, f); if (onclose && p) { const o = new MutationObserver(() => { if (!p.classList.contains('on') && p.dataset.was) { o.disconnect(); onclose(); } if (p.classList.contains('on')) p.dataset.was = '1'; }); o.observe(p, { attributes: true, attributeFilter: ['class'] }); } return p; };
  const jump = (tab, opt) => { ctx.closePeek(); ctx.openStory(tab, opt); };
  function refs(list, max = 6) { // a verse in one line; tap to read the passage
    const w = h('div', 'sy-refs'); list.slice(0, max).forEach((r) => { const b = h('button', 'sy-ref', `<b>${esc(ctx.label(r))}</b><span></span>`); b.onclick = () => ctx.peek([r]); w.append(b); ctx.snippet(r).then((t) => { $('span', b).textContent = t || ''; }); }); return w;
  }
  function minimap(p, z = 3.2, route) { const d = h('div', 'sy-minimap', `<canvas></canvas><span>${esc(p.n)}</span>`), m = new StoryMap($('canvas', d), { mini: true, pad: { t: 0, l: 0, r: 0, b: 0 } }); m.cam = { x: p.x + 40, y: p.y + 14, z: 0.6 }; m.set({ focus: p, routes: route ? [{ r: route, l: route.len, a: 0.9 }] : [] }); setTimeout(() => m.flyTo({ x: p.x, y: p.y, z }, 1300), 200); const o = setInterval(() => { if (!d.isConnected) { clearInterval(o); m.destroy(); } }, 1500); return d; }
  const chips = (list, cls = '') => { const w = h('div', 'sy-chips ' + cls); for (const [t, fn, c] of list) { const b = h('button', '', `${c ? `<i style="background:${c}"></i>` : ''}${esc(t)}`); b.onclick = fn; w.append(b); } return w; };
  const chapters = (list) => { const w = h('div', 'sy-chaps'); for (const r of list) { const g = h('div', 'sy-chg', `<small>${esc(ctx.name(r.book))}</small>`), row = h('div', 'sy-grid'); for (let c = r.c1; c <= r.c2; c++) { const b = h('button', ctx.read(r.book, c) ? 'read' : '', String(c)); b.setAttribute('aria-label', `${ctx.name(r.book)} ${c}`); b.onclick = () => ctx.openChapter(r.book, c); row.append(b); } g.append(row); w.append(g); } return w; };
  const zFor = (p) => (p.lo > 33 && p.lo < 37 && p.la > 29.5 && p.la < 34 ? 5 : p.lo > 30 && p.lo < 39 && p.la < 37 ? 2.4 : 1.1);
  const S = {
    event(e) {
      const box = h('div', 'sy-sheet'); box.style.setProperty('--c', hue(e.era.hue, 1, P.dark ? 8 : -8)); box.append(kick([eventDate(e), e.era.name].filter(Boolean).join(' · ')), title(e.t)); const p = e.pl && PLACES[e.pl]; if (p) { const m = minimap(p, zFor(p)); m.onclick = () => jump('map', { place: p.n, p: e.p }); box.append(m); }
      if (e.refs.length) box.append(refs(e.refs)); const r = e.refs[0], bs = []; if (p) bs.push(['Map', () => jump('map', { place: p.n, p: e.p })]); if (r) bs.push([`Read ${ctx.name(r.book)} ${r.c1}`, () => ctx.openChapter(r.book, r.c1, r.v1), true]); open(box, bs.length ? foot(...bs) : null);
    },
    place(p, onclose) {
      const box = h('div', 'sy-sheet'); box.append(kick(p.q ? 'Exact spot not certain' : 'Place'), title(p.n)); const js = Object.values(ROUTES).filter((r) => r.stops.some((s) => s.pl === p.n && s.t));
      if (js.length) box.append(chips(js.map((r) => [r.j.name, () => { const s = r.stops.find((q) => q.pl === p.n && q.t); ctx.closePeek(); ctx.openStory('map', { id: r.j.id, u: (s.t0 + 1) / r.T, still: true }); }, hue(r.j.hue)]))); box.append(refs(p.refs, 8)); open(box, null, onclose);
    },
    book(b) {
      const ss = SPANS[b], e = h('div', 'sy-sheet'), w = whereIs(b, ss[0][0]); e.append(kick([ss[0][4] ? w?.era.name : w?.date, DEBATED.has(b) ? 'date debated' : ''].filter(Boolean).join(' · ')), title(ctx.name(b)), chapters([{ book: b, c1: 1, c2: ctx.chapters(b) }])); open(e);
    },
    person(x) { const e = h('div', 'sy-sheet'); e.append(kick([ctx.span(x.a, x.b)].join('')), title(x.n), refs(x.refs)); const j = Object.values(ROUTES).filter((r) => r.j.name.includes(x.n) || (x.n === 'Paul' && r.j.group === 'PAUL') || (x.n === 'Moses' && ['exodus', 'wilderness'].includes(r.j.id))); if (j.length) e.append(chips(j.map((r) => [r.j.name, () => jump('map', { id: r.j.id }), hue(r.j.hue)]))); open(e); },
    king(k) {
      const e = h('div', 'sy-sheet'), vd = { g: 'Did right', e: 'Did evil', m: 'Began well, or mixed' }[k.v]; e.append(kick(`${{ U: 'All Israel', I: 'King of Israel', J: k.n === 'Athaliah' ? 'Queen of Judah' : 'King of Judah' }[k.side]} · ${k.d}`), title(k.n)); const q = h('button', `sy-verdict ${k.v}`, `<b>${vd}</b><span></span><small>${esc(ctx.label(k.vv))}</small>`); q.onclick = () => ctx.peek([k.vv]); ctx.snippet(k.vv).then((t) => { $('span', q).textContent = t; }); e.append(q);
      const ps = PROPHETS.filter((x) => x.a < k.b && x.b > k.a); if (ps.length) e.append(h('div', 'sy-lab', 'Prophets in his days'), chips(ps.map((x) => [x.n, () => S.prophet(x)]))); e.append(h('div', 'sy-lab', 'Read'), chapters(k.refs)); open(e);
    },
    prophet(q) { const e = h('div', 'sy-sheet'); e.append(kick({ I: 'Prophet to Israel', J: 'Prophet to Judah', N: 'Sent to Nineveh', B: 'Prophet among the captives' }[q.to]), title(q.n)); const ks = KINGS.filter((k) => k.a < q.b - 0.01 && k.b > q.a + 0.01); if (ks.length) e.append(h('div', 'sy-lab', 'Kings in his days'), chips(ks.map((k) => [k.n, () => S.king(k), hue(k.side === 'I' ? 20 : k.side === 'J' ? 225 : 42)]))); e.append(h('div', 'sy-lab', 'Read'), chapters(q.refs)); open(e); },
    letter(l) { const e = h('div', 'sy-sheet'), a = PLACES[l.from], b = PLACES[l.to]; e.append(kick(`${l.d}${l.q ? ' · place and date debated' : ''}`), title(ctx.name(l.b))); e.append(h('div', 'sy-post', `<div><small>From</small><b>${esc(l.from)}</b></div><i>${ICON.mail}</i><div><small>To</small><b>${esc(l.b === '1Ti' || l.b === '2Ti' ? 'Timothy' : l.b === 'Tit' ? 'Titus, Crete' : l.b === 'Phm' ? 'Philemon' : l.to)}</b></div>`), chapters([{ book: l.b, c1: 1, c2: ctx.chapters(l.b) }])); open(e, foot([`Read ${ctx.name(l.b)} 1`, () => ctx.openChapter(l.b, 1), true])); },
    life(l) { const e = h('div', 'sy-sheet'); const met = LIVES.filter((x) => x !== l && x.a < l.b && x.b > l.a), last = met.filter((x) => x.a > l.a).pop(); e.append(kick(`Years ${l.a}–${l.b} from Adam`), title(l.n), h('div', 'sy-big', `<b>${l.b - l.a}</b><span>${l.taken ? 'years, then God took him' : 'years'}</span>`)); if (last) e.append(h('div', 'sy-lab', `Alive with ${met.length} others`), chips(met.map((x) => [x.n, () => S.life(x)]))); e.append(refs(l.refs)); open(e); },
    harmony(x) {
      const e = h('div', 'sy-sheet sy-four'), on = x.g.map((g, i) => [g, GOSPELS[i]]).filter(([g]) => g); e.append(kick(x.pl || 'Gospels'), title(x.t)); const tabs = h('div', 'four-tabs'), row = h('div', 'four-row'); let lock = 0;
      on.forEach(([g, [, n, c]], i) => { const b = h('button', i ? '' : 'on', `${n}<small>${esc(ctx.label(g).replace(/^\D+ /, ''))}</small>`); b.style.setProperty('--c', hue(c, 1, P.dark ? 6 : -4)); b.onclick = () => { lock = Date.now(); mark(i); row.scrollTo({ left: row.children[i].offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' }); }; tabs.append(b); const col = h('div', 'four-col'); col.style.setProperty('--c', hue(c, 1, P.dark ? 6 : -4)); const tx = h('div', 'four-tx'); const rd = h('button', 'four-go', `Open ${esc(ctx.name(g.book))} ${g.c1} ${ICON.go}`); rd.onclick = () => ctx.openChapter(g.book, g.c1, g.v1); col.append(tx, rd); row.append(col); ctx.passage(g).then((html) => { tx.innerHTML = html; }); });
      const mark = (i) => [...tabs.children].forEach((b, k) => b.classList.toggle('on', k === i)); row.addEventListener('scroll', () => { if (Date.now() - lock < 600) return; const i = Math.round(row.scrollLeft / ((row.children[1]?.offsetLeft - row.children[0].offsetLeft) || 1e9)); mark(clamp(i, 0, on.length - 1)); }, { passive: true });
      if (on.length < 2) row.classList.add('one'); e.append(tabs, row); open(e).classList.add('peek-tall', 'four-peek');
    },
    // "Where am I?" from the reader
    where(book, ch) {
      readTheme(); const w = whereIs(book, ch); if (!w) return; const e = h('div', 'sy-sheet'), p = w.place && PLACES[w.place]; e.style.setProperty('--c', hue(w.era.hue, 1, P.dark ? 8 : -8)); e.append(kick(`${ctx.name(book)} ${ch}`), title(w.era.name), h('div', 'sy-sub', esc([w.letter && w.date ? `Written ${w.date}` : w.date, DEBATED.has(book) ? 'debated' : ''].filter(Boolean).join(', '))));
      const st = h('div', 'sy-strip', '<canvas></canvas>'); e.append(st); if (p) { const m = minimap(p, zFor(p)); m.onclick = () => jump('map', { place: p.n, p: w.p }); e.append(m); }
      const bs = []; if (p) bs.push(['Map', () => jump('map', { place: p.n, p: w.p })]); bs.push(['Timeline', () => jump('story', { p: w.p }), true]); open(e, foot(...bs));
      const v = fit($('canvas', st), () => draw(1)); let k = 0; const draw = (q) => { const c = v.ctx, W = v.w, y = 26; c.clearRect(0, 0, W, v.h); const sx = (z) => 4 + (z / TOTAL) * (W - 8); for (const r of ERAS) { roundRect(c, sx(r.p0) + 1, y - 6, sx(r.p1) - sx(r.p0) - 2, 12, 5); c.fillStyle = hue(r.hue, r === w.era ? 1 : 0.38); c.fill(); } const x = sx(lerp(0, w.p, q)); c.fillStyle = P.ink; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fillStyle = P.card; c.fill(); c.beginPath(); c.arc(x, y, 7.5, 0, 7); c.fillStyle = hue(w.era.hue, 1, P.dark ? 8 : -8); c.fill(); }; tween(1100, (q) => { k = q; draw(k); });
    },
  };
  return S;
}
