// The Timeline page: many ways to look at the same story, in five groups. Loaded only when it is first opened.
import './story.css';
import { ERAS, TOTAL, DEBATED, SPANS, toP, eraDates, whereIs } from './where.js';
import { EVENTS, PLACES, KINGS, PROPHETS, LIVES, fromAdam, parseRefs } from './data.js';
import { END } from './study.js';
import { P, $, h, esc, hue, readTheme, clamp, lerp, fit, tween, calm, poke, roundRect, ICON } from './fx.js';
import { StoryMap, ROUTES } from './map.js';
import { riverView, eventDate } from './river.js';
import { mapView, mi, tripDate } from './journeys.js';
import { kingsView, kingInfo } from './kings.js';
import { gospelsView, GOSPELS } from './gospels.js';
import { livesView, lifeYears } from './lives.js';
import { prophecyView, promised, yearsBefore } from './prophecies.js';
import { churchView } from './churches.js';
import { revelationView } from './revelation.js';
import { booksView } from './books.js';
import { historyView, STEPS } from './history.js';
import { cityView } from './city.js';
import { templeView, sameIn } from './temple.js';
import { familyView, FAMILY, WOMEN, kin, lifeOf, kingOf } from './family.js';
import { signsView, PARTS } from './signs.js';
import { namesView } from './names.js';
import { typesView, TYPES, typeHue } from './types.js';
import { feastView, FEASTS, OFFERINGS } from './feasts.js';
import { beastView, beastArt, EMPIRES, STONE, LAST } from './beasts.js';
import { glyph } from './glyphs.js';
import { finder } from './find.js';

// group: id, name, icon, and its pages (id, name, view)
const GROUPS = [
  ['story', 'Story', '<path d="M3 13c3 0 3-5 6-5s3 7 6 7 3-4 6-4"/><circle cx="9" cy="8" r="1.7"/><circle cx="15" cy="15" r="1.7"/>', [['story', 'Timeline', riverView], ['books', 'Books', booksView], ['history', 'Church history', historyView]]],
  ['places', 'Places', '<path d="M9 4.5 3.5 6.500v13L9 17.500l6 2 5.5-2v-13l-5.5 2zM9 4.500v13M15 6.500v13"/>', [['map', 'Map', mapView], ['city', 'Jerusalem', cityView], ['temple', 'Temple', templeView]]],
  ['people', 'People', '<circle cx="12" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.600"/><circle cx="18" cy="18" r="2.600"/><path d="M12 8.600V12M6 15.400V12h12v3.400"/>', [['lives', 'Lives', livesView], ['family', 'Family tree', familyView], ['kings', 'Kings', kingsView]]],
  ['christ', 'Christ', '<path d="M12 3.500v17M6.500 9h11"/>', [['gospels', 'Gospels', gospelsView], ['signs', 'Miracles', signsView], ['names', 'Names', namesView], ['types', 'Types', typesView], ['feasts', 'Feasts', feastView]]],
  ['prophecy', 'Prophecy', '<path d="M3.500 17.500h17M6 17.500a6 6 0 0 1 12 0M12 4v3.500M4.5 9l2.3 2.300M19.5 9l-2.300 2.300M8 21h8"/>', [['prophecies', 'Fulfilled', prophecyView], ['beasts', 'Beasts', beastView], ['churches', 'Churches', churchView], ['revelation', 'Revelation', revelationView]]],
];
const TABS = GROUPS.flatMap((g) => g[3].map(([id, t, view]) => ({ id, t, view, g })));
let api = null;
export function initStory(body, main) {
  if (api) return api;
  readTheme(); const views = {}; let cur = null, themeKey = '';
  const nav = h('div', 'sy-tabs', `<i class="sy-ind"></i>${GROUPS.map(([id, t, ic]) => `<button data-t="${id}" role="tab"><svg viewBox="0 0 24 24">${ic}</svg><span>${t}</span></button>`).join('')}`), subs = h('div', 'sy-subs'), stage = h('div', 'sy-stage'); nav.setAttribute('role', 'tablist'); subs.setAttribute('role', 'tablist');
  let last = {}; try { last = JSON.parse(localStorage.getItem('storyLast')) || {}; } catch {} // the page each group was left on
  const bar = h('div', 'sy-bar'), findB = h('button', 'sy-findb', ICON.search); findB.setAttribute('aria-label', 'Find on the Timeline'); bar.append(nav, findB);
  body.replaceChildren(bar, subs, stage);
  const ctx = { ...main, sheets: null, go: (...a) => go(...a) }; ctx.sheets = sheets(ctx, (...a) => go(...a));
  let find = null; const closeFind = () => { if (!find) return; const e = find.el; find = null; e.classList.remove('on'); setTimeout(() => e.remove(), 260); };
  findB.onclick = () => { if (find) return; find = finder(ctx, closeFind); body.append(find.el); find.el.offsetWidth; find.el.classList.add('on'); find.focus(); };
  const ind = (b) => { const i = $('.sy-ind', nav); i.style.width = `${b.offsetWidth}px`; i.style.transform = `translateX(${b.offsetLeft}px)`; };
  function go(id, opt) {
    if (opt) closeFind();
    const def = TABS.find((t) => t.id === id) || TABS[0], was = TABS.find((t) => t.id === cur); id = def.id;
    if (cur && cur !== id) { views[cur].hide?.(); views[cur].el.classList.remove('on'); }
    const dir = cur ? Math.sign(TABS.indexOf(def) - TABS.indexOf(was)) : 0;
    let v = views[id]; const el = v?.el || h('div', `sy-view sy-${id}`); if (!v) { stage.append(el); el.classList.add('on'); v = views[id] = def.view(el, ctx); v.el = el; } el.classList.add('on');
    if (dir && !calm()) el.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,.8,.22,1)' });
    cur = id; localStorage.setItem('storyTab', id);
    last[def.g[0]] = id; localStorage.setItem('storyLast', JSON.stringify(last));
    nav.querySelectorAll('button').forEach((b) => { const on = b.dataset.t === def.g[0]; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) ind(b); });
    if (was?.g !== def.g) subs.replaceChildren(...def.g[3].map(([k, t]) => { const b = h('button', '', t); b.dataset.t = k; b.setAttribute('role', 'tab'); b.onclick = () => { if (k !== cur) go(k); }; return b; }));
    subs.querySelectorAll('button').forEach((b) => { const on = b.dataset.t === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) subs.scrollTo({ left: b.offsetLeft - (subs.clientWidth - b.offsetWidth) / 2, behavior: calm() || !dir ? 'auto' : 'smooth' }); });
    v.show(opt); poke();
  }
  nav.querySelectorAll('button').forEach((b) => { b.onclick = () => { const g = GROUPS.find((x) => x[0] === b.dataset.t); if (TABS.find((t) => t.id === cur)?.g !== g) go(g[3].some((x) => x[0] === last[g[0]]) ? last[g[0]] : g[3][0][0]); }; });
  new MutationObserver(() => { if (cur) theme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-shade', 'style'] });
  function theme() { const s = getComputedStyle(document.documentElement), k = ['--bg', '--accent', '--ts', '--ui'].map((n) => s.getPropertyValue(n)).join(); if (k === themeKey) return; const first = !themeKey; themeKey = k; readTheme(); if (!first) for (const v of Object.values(views)) v.theme?.(); }
  new ResizeObserver(() => { const b = $('button.on', nav); if (b) ind(b); }).observe(nav);
  api = {
    open(tab, opt) { theme(); closeFind(); go(tab || cur || localStorage.getItem('storyTab') || 'story', opt); }, hide() { views[cur]?.hide?.(); }, refresh() { views.story?.refreshDots(); poke(); },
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
  // footnotes ("12:5.3" on Revelation, or "Exo 27:1.1") and Life-study messages (31 on Revelation, or "exodus/104"), opened over the card
  const deep = (notes, ls) => {
    const w = h('div', 'sy-chips sy-deep');
    for (const n of notes || []) { const [, bk, c, v, m] = /^(?:(\w+) )?(\d+):(\d+)\.(\w+)$/.exec(n), b = h('button', '', `${ICON.note}<span>${bk ? esc(ctx.short(bk)) : 'Note'} ${c}:${v}<sup>${m}</sup></span>`); b.setAttribute('aria-label', `Footnote ${m} on ${ctx.name(bk || 'Rev')} ${c}:${v}`); b.onclick = () => ctx.note(bk || 'Rev', +c, +v, m); w.append(b); }
    if (ls) { const [slug, n] = String(ls).includes('/') ? ls.split('/') : ['revelation', ls], nm = slug.replace(/(^|-)(\w)/g, (_, a, c) => (a ? ' ' : '') + c.toUpperCase()).replace(' Of ', ' of '), b = h('button', '', `${ICON.book}${slug === 'revelation' && !String(ls).includes('/') ? 'Life-study' : `Life-study: ${nm}`} ${n}`); b.onclick = () => ctx.message(slug, +n); w.append(b); }
    return w;
  };
  const passages = (list, c, lab) => { const w = h('div', 'sy-pass'); w.style.setProperty('--c', c); w.append(h('small', '', esc(lab))); for (const r of list) { const d = h('div', '', `<button>${esc(ctx.label(r))}${ICON.go}</button><p></p>`); $('button', d).onclick = () => ctx.openChapter(r.book, r.c1, r.v1); ctx.passage(r).then((t) => { $('p', d).innerHTML = t.replace(/<\/?p>/g, ' '); }); w.append(d); } return w; };
  const tint = (e, x) => { e.style.setProperty('--c', hue(x, 1, P.dark ? 8 : -8)); return e; };
  // most of the newer cards have the same bones: small line, title, a sentence or two, notes, verses
  const card = ({ k, t, line, more, x = 28, notes, ls, r, max, pic, mid, bs, close }) => { const e = tint(h('div', 'sy-sheet'), x); if (k) e.append(kick(k)); e.append(title(t)); if (pic) e.append(pic); if (line) e.append(h('div', 'sy-line', esc(line))); if (more) e.append(h('div', 'sy-more', esc(more))); for (const m of [mid].flat()) if (m) e.append(m); if (notes?.length || ls) e.append(deep(notes, ls)); if (r?.length) e.append(refs(r, max || 8)); return open(e, bs?.length ? foot(...bs) : null, close); };
  const steps = (list, i, fn, name = (x) => x.t) => [list[i - 1] && [`‹ ${name(list[i - 1])}`, () => { ctx.closePeek(); fn(list[i - 1]); }], list[i + 1] && [`${name(list[i + 1])} ›`, () => { ctx.closePeek(); fn(list[i + 1]); }]].filter(Boolean);
  const lab = (t) => h('div', 'sy-lab', esc(t));
  const S = {
    deep,
    // the house of God: a whole house, or one thing in it
    stop3(q) {
      if (!q.house) return card({ k: q.when, t: q.name, line: q.line, more: q.about, x: 42, notes: q.notes, ls: q.ls, r: q.refs });
      const same = sameIn(q); card({ k: `${q.house.name} · ${q.i + 1} of ${q.house.stops.length}`, t: q.t, line: q.line, more: q.about, x: 42, notes: q.notes, ls: q.ls, r: q.refs, mid: same.length ? [lab('The same in the other houses'), chips(same.map((z) => [`${z.house.tab}: ${z.t.replace(/^(The|An?) /, '')}`, () => jump('temple', { house: z.house.id, stop: z.id }), hue(42)]))] : null });
    },
    cover(c) { card({ k: 'The coverings of the tabernacle', t: c.t, line: c.line, more: c.about, x: 28, notes: c.notes, ls: 'exodus/95', r: c.refs }); },
    feast(f) { const e = tint(h('div', 'sy-sheet'), f.hue), c = hue(f.hue, 1, P.dark ? 8 : -8); e.append(kick(`${f.when} · ${f.sea}`), title(f.t), h('div', 'sy-line', esc(f.us)), passages(f.refs.slice(0, 1), hue(f.hue, 0.45), 'In Israel'), h('div', 'sy-arrow', ICON.down), passages(f.ful, c, f.i < 4 ? 'Fulfilled in Christ' : 'In Christ, still ahead'), h('div', 'sy-gap'), deep(f.notes, f.ls)); if (f.refs.length > 1) e.append(refs(f.refs.slice(1))); open(e, foot(...steps(FEASTS, f.i, (z) => S.feast(z)))).classList.add('peek-tall'); },
    offering(o) { const w = h('div', 'of-who'); ['God', 'The priests', 'The one who brings it'].forEach((t, i) => w.append(h('div', `${'gpo'[i]}${o.who[i] === 'Nothing' ? ' none' : ''}`, `<i></i><small>${t}</small><b>${esc(o.who[i])}</b>`))); card({ k: o.christ, t: o.t, line: o.line, more: o.us, x: o.hue, mid: [lab('Who receives it'), w], notes: o.notes, ls: o.ls, r: o.refs, bs: steps(OFFERINGS, OFFERINGS.indexOf(o), (z) => S.offering(z), (z) => z.short) }); },
    type(x) {
      const c = typeHue(x), e = tint(h('div', 'sy-sheet ty-sheet'), c); e.append(h('div', 'ty-top', `<i>${glyph(x.ic)}</i>`)); e.firstChild.append(h('div', '')); e.firstChild.lastChild.append(kick(x.christ), title(x.t)); const g = h('div', 'ty-two'); g.append(h('b', '', esc(x.t)), h('b', 'x', 'Christ'));
      for (const q of x.pairs) for (const [t, r, k] of [[q.a, q.ar, ''], [q.b, q.br, 'x']]) { const b = h('button', k, `<span>${esc(t)}</span><small>${esc(r.map((z) => ctx.label(z)).join('; '))}</small>`); b.onclick = () => ctx.peek(r); g.append(b); } e.append(g, deep(x.notes, x.ls)); open(e, foot(...steps(TYPES, x.i, (z) => S.type(z)))).classList.add('peek-tall');
    },
    nameOf(n) { const o = n.sc || n.tr ? h('div', 'nm-or', `${n.sc ? `<b lang="${/[\u0590-\u05ff]/.test(n.sc) ? 'he' : 'el'}">${esc(n.sc)}</b>` : ''}<span>${esc(n.tr)}</span>`) : null; const e = tint(h('div', 'sy-sheet'), n.gr.hue); e.append(kick(`First in ${ctx.label(n.r)}`), h('div', 'sy-title nm-big', esc(n.t))); if (o) e.append(o); e.append(h('div', 'sy-line', esc(n.line)), passages([n.r], hue(n.gr.hue, 0.6), 'The first time')); if (n.more.length) e.append(h('div', 'sy-gap'), refs(n.more)); open(e); },
    kin(p) {
      const [up, down] = kin(p), l = lifeOf(p), k = kingOf(p), on = p.on === 'ml' ? 'In both Matthew and Luke' : p.on === 'm' ? (p.omit ? 'Not in Matthew’s list' : 'In Matthew’s list') : 'In Luke’s list'; const e = tint(h('div', 'sy-sheet'), p.on === 'm' ? 350 : p.on === 'l' ? 150 : 28); e.append(kick(on), title(p.n)); if (p.line || l?.line) e.append(h('div', 'sy-line', esc(p.line || l.line)));
      const w = h('div', 'kin'); if (up) { const b = h('button', '', `<small>${p.n === 'Jesus' ? 'Born of' : 'Before'}</small><b>${esc(p.n === 'Jesus' ? 'Mary' : up.n)}</b>`); const q = p.n === 'Jesus' ? FAMILY.find((z) => z.n === 'Mary') : up; b.onclick = () => { ctx.closePeek(); S.kin(q); }; w.append(b); } for (const d of down) { const b = h('button', '', `<small>Next</small><b>${esc(d.n)}</b>`); b.onclick = () => { ctx.closePeek(); S.kin(d); }; w.append(b); } e.append(w);
      if (p.wife) e.append(chips([[`${p.wife}`, () => S.woman(p.wife), hue(350)]])); if (p.notes) e.append(deep(p.notes)); e.append(refs(p.refs)); const bs = []; if (l) bs.push(['His life', () => S.life(l)]); if (l && l.woman) bs[0][0] = 'Her life'; if (p.n === 'Mary') bs.splice(0, 1, ['Her life', () => S.life(l)]); if (k) bs.push(['His reign', () => S.king(k)]); open(e, bs.length ? foot(...bs) : null);
    },
    woman(n) { const [r, t, note] = WOMEN[n]; card({ k: 'In Matthew’s list', t: n, line: t, x: 350, notes: [note], r: parseRefs(r) }); },
    empire(q) {
      const st = q === STONE, pic = h('div', 'bs-pic', beastArt(q.art)), i = EMPIRES.indexOf(q); const two = h('div', 'bs-two', `<div><small>Daniel 2</small><b>${esc(q.st)}</b></div><div><small>Daniel 7</small><b>${esc(q.bs)}</b></div>`);
      card({ k: q.d, t: q.n, x: q.hue, pic, mid: [two, h('div', 'sy-line', esc(q.line)), h('div', 'sy-more', esc(q.more))], notes: q.notes, ls: q.ls, r: q.refs, bs: st ? null : i < 4 ? steps(EMPIRES, i, (z) => S.empire(z), (z) => z.n) : [['‹ Rome', () => { ctx.closePeek(); S.empire(EMPIRES[3]); }], ['The stone ›', () => { ctx.closePeek(); S.empire(STONE); }]] });
    },
    lastBeast(q) { card({ k: 'The beast of Revelation 13', t: q.t, line: q.line, x: q.id === 'end' ? 150 : 352, notes: q.notes, ls: q.ls, r: q.refs, bs: steps(LAST, q.i, (z) => S.lastBeast(z)) }); },
    bookOf(b) {
      const e = tint(h('div', 'sy-sheet'), b.k.hue); e.append(kick(`${b.k.n} · written ${b.when}`), title(ctx.name(b.id)), h('div', 'sy-line', esc(b.theme)), h('div', 'bk-who', `<small>Written by</small><b>${esc(b.who)}</b>`)); const inf = h('details', 'bk-info', '<summary>From the introduction in your Bible</summary>'); inf.hidden = true; e.append(inf); ctx.info(b.id).then((l) => { if (l?.length) { inf.hidden = false; for (const t of l) { const i = t.indexOf(':'); inf.append(h('p', '', i > 0 && i < 40 ? `<small>${esc(t.slice(0, i))}</small>${esc(t.slice(i + 1).trim())}` : esc(t))); } } }).catch(() => {});
      e.append(chapters([{ book: b.id, c1: 1, c2: ctx.chapters(b.id) }])); open(e, foot([`Read ${ctx.name(b.id)} 1`, () => ctx.openChapter(b.id, 1), true]));
    },
    sign(x) { S.harmony({ ...x, pl: [PARTS[x.p], x.pl].filter(Boolean).join(' · ') }, x); },
    step(x) { const mid = x.back ? h('div', 'hy-back', `<small>What came back</small><b>${esc(x.back)}</b>`) : null; card({ k: x.when, t: x.t, line: x.line, more: x.more, x: x.ch.hue, mid: [mid, x.y > 90 ? chips([[`${x.ch.n}: ${x.ch.kind.toLowerCase()}`, () => jump('churches', { n: x.c }), hue(x.ch.hue)]]) : null], r: x.refs, bs: steps(STEPS, x.i, (z) => S.step(z)) }); },
    city(q) {
      if (q.places) return card({ k: q.when, t: q.name, line: q.line, more: q.about, x: q.id === 'new' ? 44 : 28, notes: q.notes, ls: q.ls, r: q.refs });
      const g = q.id === 'temple' && q.age.id !== 'new'; card({ k: [q.age.name, q.q].filter(Boolean).join(' · '), t: q.t, line: q.line, more: q.about, x: q.age.id === 'jesus' ? 350 : q.age.id === 'new' ? 44 : 28, notes: q.notes, ls: q.age.id === 'new' ? 'revelation/61' : null, r: q.refs, bs: g ? [['Step inside the temple', () => jump('temple', { house: q.age.id === 'jesus' ? 'returned' : 'solomon' }), true]] : null });
    },
    event(e) {
      const box = h('div', 'sy-sheet'); box.style.setProperty('--c', hue(e.era.hue, 1, P.dark ? 8 : -8)); box.append(kick([eventDate(e), e.ph?.name || e.era.name].filter(Boolean).join(' · ')), title(e.t)); const p = e.pl && PLACES[e.pl]; if (p) { const m = minimap(p, zFor(p)); m.onclick = () => jump('map', { place: p.n, p: e.p }); box.append(m); }
      if (e.refs.length) box.append(refs(e.refs)); const r = e.refs[0], bs = []; if (e.y > 100) { const x = END.find((q) => q.refs.some((z) => e.refs.some((y) => y.book === z.book && y.c1 === z.c1))); if (x) bs.push(['In Revelation', () => jump('revelation', { id: x.id })]); } if (e.ph && e.g.filter(Boolean).length > 1) bs.push(['Compare', () => { ctx.closePeek(); S.harmony(e); }]); if (p) bs.push(['Map', () => jump('map', { place: p.n, p: e.p })]); if (r) bs.push([`Read ${ctx.name(r.book)} ${r.c1}`, () => ctx.openChapter(r.book, r.c1, r.v1), true]); open(box, bs.length ? foot(...bs) : null);
    },
    place(p, onclose) {
      const box = h('div', 'sy-sheet'); box.append(kick(p.q ? 'Exact spot not certain' : 'Place'), title(p.n)); const js = Object.values(ROUTES).filter((r) => r.stops.some((s) => s.pl === p.n && s.t));
      if (js.length) { const w = chips(js.map((r) => [r.j.name, () => { const s = r.stops.find((q) => q.pl === p.n && q.t); ctx.closePeek(); ctx.openStory('map', { id: r.j.id, u: (s.t0 + 1) / r.T, still: true }); }, hue(r.j.hue)])); if (js.length > 5) w.classList.add('scroll'); box.append(w); } const ev = EVENTS.filter((e) => e.pl === p.n); if (ev.length) { box.append(h('div', 'sy-lab', 'What happened here')); const w = h('div', 'pl-ev'); ev.forEach((e) => { const b = h('button', '', `<i style="background:${hue(e.era.hue)}"></i><b>${esc(e.t)}</b><small>${esc(eventDate(e))}</small>`); b.onclick = () => S.event(e); w.append(b); }); if (ev.length > 6) { w.classList.add('cut'); const m = h('button', 'pl-more', `All ${ev.length}`); m.onclick = () => { w.classList.remove('cut'); m.remove(); }; box.append(w, m); } else box.append(w); }
      box.append(h('div', 'sy-lab', 'Read'), refs(p.refs, 8)); open(box, null, onclose);
    },
    stop(r, m) {
      const box = h('div', 'sy-sheet'), p = PLACES[m.pl], i = r.marks.indexOf(m); box.style.setProperty('--c', hue(r.j.hue, 1, P.dark ? 8 : -8)); box.append(kick([r.j.name, `stop ${i + 1} of ${r.marks.length}`].join(' · ')), title(m.t), h('div', 'sy-sub', esc([m.pl, tripDate(m.yr), i ? `${mi(m.mi)} so far` : ''].filter(Boolean).join(' · '))), refs(m.refs || []));
      open(box, foot([`About ${m.pl}`, () => S.place(p)], ...(m.refs?.[0] ? [[`Read ${ctx.name(m.refs[0].book)} ${m.refs[0].c1}`, () => ctx.openChapter(m.refs[0].book, m.refs[0].c1, m.refs[0].v1), true]] : [])));
    },
    book(b) {
      const ss = SPANS[b], e = h('div', 'sy-sheet'), w = whereIs(b, ss[0][0]); e.append(kick([ss[0][4] ? w?.era.name : w?.date, DEBATED.has(b) ? 'date debated' : ''].filter(Boolean).join(' · ')), title(ctx.name(b)), chapters([{ book: b, c1: 1, c2: ctx.chapters(b) }])); open(e);
    },
    person(x) { const e = h('div', 'sy-sheet'); e.append(kick([ctx.span(x.a, x.b)].join('')), title(x.n), refs(x.refs)); const j = Object.values(ROUTES).filter((r) => r.j.name.includes(x.n) || (x.n === 'Paul' && r.j.group === 'PAUL') || (x.n === 'Moses' && ['exodus', 'wilderness'].includes(r.j.id))); if (j.length) e.append(chips(j.map((r) => [r.j.name, () => jump('map', { id: r.j.id }), hue(r.j.hue)]))); open(e); },
    king(k) {
      const e = h('div', 'sy-sheet'), vd = { g: 'Did right', e: 'Did evil', m: 'Began well, or mixed' }[k.v]; e.append(kick(`${{ U: 'All Israel', I: 'King of Israel', J: k.n === 'Athaliah' ? 'Queen of Judah' : 'King of Judah' }[k.side]} · ${k.d}`), title(k.n), h('div', 'sy-line', `${kingInfo(k).len ? `<b>${esc(kingInfo(k).len)}.</b> ` : ''}${esc(kingInfo(k).line || '')}`)); const q = h('button', `sy-verdict ${k.v}`, `<b>${vd}</b><span></span><small>${esc(ctx.label(k.vv))}</small>`); q.onclick = () => ctx.peek([k.vv]); ctx.snippet(k.vv).then((t) => { $('span', q).textContent = t; }); e.append(q);
      const ps = PROPHETS.filter((x) => x.a < k.b && x.b > k.a); if (ps.length) e.append(h('div', 'sy-lab', 'Prophets in his days'), chips(ps.map((x) => [x.n, () => S.prophet(x)]))); e.append(h('div', 'sy-lab', 'Read'), chapters(k.refs)); const line = KINGS.filter((x) => x.side === k.side), i = line.indexOf(k), pv = line[i - 1], nx = line[i + 1]; const sw = (x) => () => { ctx.closePeek(); S.king(x); }; open(e, pv || nx ? foot(...[pv && [`‹ ${pv.n}`, sw(pv)], nx && [`${nx.n} ›`, sw(nx)]].filter(Boolean)) : null);
    },
    prophet(q) { const e = h('div', 'sy-sheet'); e.append(kick({ I: 'Prophet to Israel', J: 'Prophet to Judah', N: 'Sent to Nineveh', B: 'Prophet among the captives' }[q.to]), title(q.n)); const ks = KINGS.filter((k) => k.a < q.b - 0.01 && k.b > q.a + 0.01); if (ks.length) e.append(h('div', 'sy-lab', 'Kings in his days'), chips(ks.map((k) => [k.n, () => S.king(k), hue(k.side === 'I' ? 20 : k.side === 'J' ? 225 : 42)]))); e.append(h('div', 'sy-lab', 'Read'), chapters(q.refs)); open(e); },
    life(l) {
      const e = h('div', 'sy-sheet'), met = LIVES.filter((x) => x !== l && x.a < l.b && x.b > l.a), n = lifeYears(l); const yrs = l.early ? `Years ${fromAdam(l.a)}–${fromAdam(l.b)} from Adam` : l.ever ? 'Born c. 5 BC' : ctx.span(l.a, l.b);
      e.append(kick(l.k === 'W' ? `Active ${yrs}` : yrs), title(l.n)); if (l.line) e.append(h('div', 'sy-line', esc(l.line)));
      if (l.ever) e.append(h('div', 'sy-big', '<b>Living</b><span>forever and ever</span>')); else if (n) e.append(h('div', 'sy-big', `<b>${n}</b><span>${l.n === 'Enoch' ? 'years, then God took him' : 'years'}</span>`));
      if (met.length) { const w = chips(met.map((x) => [x.n, () => S.life(x)])); if (met.length > 12) w.classList.add('scroll'); e.append(h('div', 'sy-lab', `Alive with ${met.length === 1 ? 'one other here' : `${met.length} others here`}`), w); }
      if (['Adam', 'Methuselah', 'Shem', 'Isaac', 'Joseph'].includes(l.n)) { const b = h('button', 'sy-five', '<b>Adam to Joseph in five lives</b><small>Each one was alive with the next</small>'); b.onclick = () => S.five(); e.append(b); }
      const js = Object.values(ROUTES).filter((r) => r.j.name.includes(l.n) && l.n !== 'Jesus' || (l.n === 'Moses' && ['exodus', 'wilderness'].includes(r.j.id)) || (l.n === 'Jesus' && r.j.group === 'NT')); if (js.length) e.append(h('div', 'sy-lab', 'On the map'), chips(js.map((r) => [r.j.name, () => jump('map', { id: r.j.id }), hue(r.j.hue)])));
      e.append(refs(l.refs)); const k = KINGS.find((x) => x.n === l.n && x.side !== 'I') || KINGS.find((x) => x.n === l.n); open(e, k ? foot(['See him among the kings', () => jump('kings', { y: k.a })]) : null);
    },
    five() {
      const e = h('div', 'sy-sheet'), L = ['Adam', 'Methuselah', 'Shem', 'Isaac', 'Joseph'].map((n) => LIVES.find((l) => l.n === n)), a = L[0].a, b = L[4].b, X = (y) => ((y - a) / (b - a)) * 100; e.append(kick('Genesis 5, 11 and 50'), title('Adam to Joseph in five lives'), h('div', 'sy-sub', 'Each of these was alive while the next one was.')); const w = h('div', 'five');
      L.forEach((l, i) => { const q = h('button', '', `<span style="left:${X(l.a)}%;width:${X(l.b) - X(l.a)}%;background:${hue((262 + l.i * 17) % 360)}"></span><b style="${X(l.a) > 45 ? `right:${100 - X(l.a) + 2}%` : `left:${X(l.b) + 2}%`}">${l.n}</b>`); q.style.setProperty('--i', i); q.onclick = () => S.life(l); w.append(q); }); e.append(w); L.slice(1).forEach((l, i) => e.append(h('p', 'five-t', `<b>${L[i].n}</b> and <b>${l.n}</b> shared ${L[i].b - l.a} years.`))); open(e);
    },
    prophecy(x) {
      const e = h('div', 'sy-sheet'), c = hue(x.g.hue, 1, P.dark ? 8 : -8), T = { types: ['Pictured', 'Fulfilled in Christ'], ahead: ['Promised', 'Still to come'] }[x.g.id] || ['Promised', 'Fulfilled']; e.style.setProperty('--c', c); e.append(kick(yearsBefore(x) || promised(x) || x.g.name), title(x.t), passages(x.ot, hue(x.g.hue, 0.45), [T[0], promised(x)].filter(Boolean).join(' · ')), h('div', 'sy-arrow', ICON.down), passages(x.nt, c, T[1])); open(e).classList.add('peek-tall');
    },
    church(c) { jump('churches', { n: ['Ephesus', 'Smyrna', 'Pergamos', 'Thyatira', 'Sardis', 'Philadelphia', 'Laodicea'].indexOf(c.n) }); },
    end(x) { const e = h('div', 'sy-sheet'), i = END.indexOf(x), nx = END[i + 1], pv = END[i - 1]; e.style.setProperty('--c', hue(x.ph.hue, 1, P.dark ? 8 : -8)); e.append(kick(x.ph.name), title(x.t), h('div', 'sy-line', esc(x.line)), deep(x.notes, x.ls), refs(x.refs)); const sw = (q) => () => { ctx.closePeek(); S.end(q); }; open(e, foot(...[pv && ['‹ Previous', sw(pv)], nx && ['Next ›', sw(nx), true]].filter(Boolean))); },
    seven(s, i) { const x = s.list[i], e = h('div', 'sy-sheet'); e.style.setProperty('--c', hue(s.hue, 1, P.dark ? 8 : -8)); e.append(kick(`${s.one} ${i + 1} of 7`), title(x.t), h('div', 'sy-line', esc(x.line)), deep(x.notes, x.ls), refs(x.refs)); open(e, x.refs[0] ? foot([`Read Revelation ${x.refs[0].c1}`, () => ctx.openChapter('Rev', x.refs[0].c1, x.refs[0].v1), true]) : null); },
    harmony(x, sign) {
      const e = h('div', 'sy-sheet sy-four'), on = x.g.map((g, i) => [g, GOSPELS[i], x.all?.[i] || [g]]).filter(([g]) => g); e.append(kick(x.pl || 'Gospels'), title(x.t)); if (sign) { tint(e, sign.k[2]); e.append(h('div', 'sy-line', esc(sign.line))); if (sign.notes.length) e.append(deep(sign.notes)); } const tabs = h('div', 'four-tabs'), row = h('div', 'four-row'); let lock = 0;
      on.forEach(([g, [, n, c], all], i) => { const b = h('button', i ? '' : 'on', `${n}<small>${esc(ctx.label(g).replace(/^\D+ /, ''))}</small>`); b.style.setProperty('--c', hue(c, 1, P.dark ? 6 : -4)); b.onclick = () => { lock = Date.now(); mark(i); row.scrollTo({ left: row.children[i].offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' }); }; tabs.append(b); const col = h('div', 'four-col'); col.style.setProperty('--c', hue(c, 1, P.dark ? 6 : -4)); const tx = h('div', 'four-tx'); const rd = h('button', 'four-go', `Open ${esc(ctx.name(g.book))} ${g.c1} ${ICON.go}`); rd.onclick = () => ctx.openChapter(g.book, g.c1, g.v1); col.append(tx, rd); row.append(col); Promise.all(all.map((q) => ctx.passage(q))).then((l) => { tx.innerHTML = l.join(''); }); });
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
