// The Animation tab on the Revelation page: the whole story still to come, one step at a time, on a picture that shows who is where.
// Pinch or tap "Whole picture" to zoom out to everything from heaven to the lake of fire; "All events" zooms out to the whole timeline.
import './revanim.css';
import { PARTS, STEPS, WHO, PLACES, ROADS, TIMES } from './revanim-data.js';
import { SCENES } from './revanim-scenes.js';
import { World } from './revanim-world.js';
import { glyph } from './revelation.js';
import { stepFor } from './endtimes.js';
import { P, $, h, esc, hue, calm, clamp, onTick, poke, gestures, seg, swipe, ICON } from './fx.js';

const KEY = 'storyRevStep';
const ALIAS = { chasm: 'scroll', dark: 'fall', temple: 'throne', lamb: 'sun', eye: 'two', key: 'chain', peoples: 'two', horn: 'horn' };
const EXTRA = { // little drawings the "In order" page does not have
  chasm: 'M4 6h5l1.500 4-1 4 1.500 4M20 6h-5l-1.500 4 1 4-1.500 4M4 18h4M16 18h4', dark: 'M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z', temple: 'M4 9l8-5 8 5zM6 9v9M10 9v9M14 9v9M18 9v9M4 20h16', lamb: 'M5 13c0-4 3-6 7-6s7 2 7 6-3 5-7 5-7-1-7-5zM8 18v3M16 18v3M12 7c0-2 1.500-3 3-3', eye: 'M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', key: 'M8 12a3.500 3.500 0 1 0 0 .1zM11.500 12H21M17 12v3.500M20 12v3', peoples: 'M12 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7.500 19c0-5 2-8 4.500-8s4.500 3 4.500 8zM5 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2.500 18c0-3 1-5 2.500-5M21.500 18c0-3-1-5-2.500-5',
};
const pic = (k) => (EXTRA[k] ? `<svg viewBox="0 0 24 24"><path d="${EXTRA[k]}"/></svg>` : glyph(ALIAS[k] || k));
const tint = (x) => `--c:${hue(x)};--t:${hue(x, 1, P.dark ? 8 : -9)};--s:${hue(x, P.dark ? 0.2 : 0.13)}`;
const FULL = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>', SMALL = '<svg viewBox="0 0 24 24"><path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/></svg>', WORLD = '<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5M8 10.500h5"/></svg>';
const SEE = { covenant: ['toes', 'The ten kings'], war: ['dragon', 'The dragon'], beast: ['sea', 'The beast out of the sea'], mark: ['land', 'The beast out of the earth'], harlot: ['harlot', 'The harlot'] };

export function animation(host, ctx) {
  host.innerHTML = `<div class="ra"><div class="ra-stage"><canvas aria-label="A moving picture of heaven, the air, the earth, Hades, the abyss and the lake of fire"></canvas><button class="ra-part"></button><button class="ra-round ra-full"></button><div class="ra-tools"><button class="ra-pill ra-world"></button><button class="ra-pill ra-all">${ICON.list}<span>All events</span></button></div></div>
    <div class="ra-prog" aria-hidden="true"></div><div class="ra-card" aria-live="polite"></div>
    <div class="ra-ctl"><button class="ra-back" aria-label="Previous step">${ICON.left}</button><button class="ra-play"></button><button class="ra-next"><span>Next</span>${ICON.right}</button></div></div>`;
  const root = $('.ra', host), stage = $('.ra-stage', root), card = $('.ra-card', root), prog = $('.ra-prog', root), part = $('.ra-part', root), play = $('.ra-play', root), worldB = $('.ra-world', root), fullB = $('.ra-full', root), nextB = $('.ra-next', root), backB = $('.ra-back', root);
  const world = new World($('canvas', stage)); const pads = () => { const s = root.clientHeight < 540; root.classList.toggle('small', s); world.padTop = s ? 42 : 48; world.padBot = s ? 8 : 50; world.padR = s ? 52 : 0; };
  let at = clamp(STEPS.findIndex((s) => s.id === localStorage.getItem(KEY)), 0, STEPS.length - 1), off = null, playing = false, spent = 0, over = null, overTab = 'events', who = 'over', built = '';

  // ---------- one step ----------
  const need = (s) => 1000 * Math.max((SCENES[s.id].hold || 5) + 1, 2.4 + s.line.split(' ').length * 0.34); // long enough to watch and to read
  function face(s) {
    const e = h('div', 'ra-face'); e.style.cssText = tint(s.ph.hue);
    e.innerHTML = `<small>${esc(s.when)}</small><b>${esc(s.t)}</b><p>${esc(s.line)}</p><div class="ra-links"></div>`;
    const row = $('.ra-links', e), chip = (html, fn, cls) => { const b = h('button', cls || '', html); b.onclick = () => { pause(); fn(); }; row.append(b); };
    chip(`${ICON.note}More`, () => stepSheet(s), 'ra-more');
    for (const r of s.refs) chip(esc(ctx.label(r)), () => ctx.peek([r]));
    return e;
  }
  function paint(dir) {
    const s = STEPS[at], e = face(s); card.replaceChildren(e); card.scrollTop = 0; root.style.cssText = tint(s.ph.hue);
    if (dir && !calm()) e.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,.8,.22,1)' });
    part.innerHTML = `<i></i><span><b>${esc(s.ph.full)}</b><small>${esc(s.ph.len)}</small></span>`; part.setAttribute('aria-label', `${s.ph.full}. See all events`);
    [...prog.children].forEach((b, i) => { const l = STEPS.filter((x) => x.ph === PARTS[i]), n = at - l[0].i; b.classList.toggle('on', s.ph === PARTS[i]); b.firstChild.style.transform = `scaleX(${clamp((n + 1) / l.length, 0, 1)})`; });
    backB.disabled = at === 0; $('span', nextB).textContent = at === STEPS.length - 1 ? 'Start again' : 'Next'; tools();
  }
  function go(i, dir = Math.sign(i - at)) {
    i = clamp(i, 0, STEPS.length - 1); const was = at; at = i; spent = 0; localStorage.setItem(KEY, STEPS[at].id); touch(); world.go(at, was);
    if (at !== was + 1 && !calm()) stage.firstChild.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    paint(dir); poke();
  }
  const next = () => (at === STEPS.length - 1 ? go(0, 1) : go(at + 1)), back = () => at && go(at - 1);
  const touch = () => { world.touched = performance.now(); poke(); };
  function pause() { if (playing) { playing = false; paintPlay(); } }
  function paintPlay() { play.innerHTML = playing ? ICON.pause : ICON.play; play.setAttribute('aria-label', playing ? 'Pause' : 'Play every step by itself'); play.classList.toggle('on', playing); play.style.setProperty('--p', 0); }
  function tools() { const out = world.whole || world.free; worldB.innerHTML = `${out ? ICON.fit : WORLD}<span>${out ? 'Back to the scene' : 'Whole picture'}</span>`; worldB.classList.toggle('on', !!out); }
  nextB.onclick = () => { pause(); next(); }; backB.onclick = () => { pause(); back(); };
  play.onclick = () => { playing = !playing; spent = 0; if (playing && at === STEPS.length - 1) go(0, 1); touch(); paintPlay(); };
  worldB.onclick = () => { const out = world.whole || world.free; world.free = null; world.whole = !out; world.dirty = true; touch(); tools(); };
  fullB.onclick = () => { root.classList.toggle('full'); paintFull(); measure(); touch(); };
  const paintFull = () => { const on = root.classList.contains('full'); fullB.innerHTML = on ? SMALL : FULL; fullB.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); };
  part.onclick = () => openOver('events'); $('.ra-all', root).onclick = () => openOver('events');
  swipe(card, (d) => { pause(); if (d > 0) next(); else back(); });

  // ---------- touching the picture: tap a group or a place, pinch to zoom, drag to look around, flick sideways for the next step ----------
  let far = 0, sx = 0, sy = 0, axis = null;
  const flick = (far) => { if (axis === 'step' && far) { pause(); if (sx < 0) next(); else back(); } if (axis === 'step') axis = null; };
  gestures(stage.firstChild, {
    down() { touch(); far = 0; axis = null; },
    start() { sx = sy = 0; axis = world.free ? 'look' : null; },
    pan(dx, dy, x) {
      touch(); if (x === null) { if (axis === 'look') world.pan(dx, dy); else flick(true); return; } // the finger has left: a look glides on, a flick turns the page
      sx += dx; sy += dy; if (!axis && Math.hypot(sx, sy) > 8) axis = Math.abs(sx) > Math.abs(sy) * 1.2 ? 'step' : 'look'; if (axis === 'look') { pause(); world.pan(dx, dy); tools(); }
    },
    end() { flick(Math.abs(sx) > 46); axis = null; },
    pinch(k, x, y) { axis = 'look'; pause(); touch(); const z = world.hold().z; world.pinch(k, x, y); if (k < 1 && z <= world.minZ() * 1.01) { far += 1 - k; if (far > 0.35) { far = -9; openOver('events'); } } tools(); }, // pinching past the whole picture opens the whole timeline
    tap(x, y) { const id = world.hit(x, y); if (!id) return; pause(); const [k, v] = id.split(':'); if (k === 'who') whoSheet(WHO[v]); else placeSheet(PLACES[v]); },
  });

  // ---------- cards ----------
  const kick = (t) => h('div', 'peek-kicker', esc(t)), title = (t) => h('div', 'sy-title', esc(t)), sheet = (x) => { const e = h('div', 'sy-sheet'); e.style.setProperty('--c', hue(x, 1, P.dark ? 8 : -8)); return e; };
  const foot = (...bs) => { const f = h('div', 'peek-foot sy-foot'); for (const [t, fn, solid] of bs) { const b = h('button', `peek-go${solid ? ' solid' : ''}`, esc(t)); b.onclick = fn; f.append(b); } return f; };
  function verses(list) { const w = h('div', 'sy-refs'); for (const r of list) { const b = h('button', 'sy-ref', `<b>${esc(ctx.label(r))}</b><span></span>`); b.onclick = () => ctx.peek([r]); w.append(b); ctx.snippet(r).then((t) => { $('span', b).textContent = t || ''; }); } return w; }
  function stepSheet(s) {
    const e = sheet(s.ph.hue); e.append(kick(`${s.ph.full} · ${s.when}`), title(s.t), h('div', 'sy-line', esc(s.line)), h('div', 'sy-more', esc(s.more)));
    if (s.open) e.append(h('div', 'ra-open', `<b>Not fully told</b><span>${esc(s.open)}</span>`));
    e.append(ctx.sheets.deep(s.notes, s.ls), verses(s.refs)); const see = SEE[s.id], et = stepFor('revanim', s.id), to = (page, id) => () => { ctx.closePeek(); leave(); ctx.openStory(page, { id }); };
    const bs = [see && [see[1], to('beasts', see[0])], et && ['In End times', to('endtimes', et.id), true]].filter(Boolean); ctx.openPeek(e, bs.length ? foot(...bs) : null);
  }
  function whoSheet(g) {
    const e = sheet(g.hue), road = ROADS[g.id], now = [...road].reverse().find((x) => x.s.i <= at); e.append(kick('Who this is'), title(g.n), h('div', 'sy-line', esc(g.line)));
    if (now) e.append(h('div', 'ra-open', `<b>At this point in the story</b><span>${esc(now.w)}</span>`));
    e.append(ctx.sheets.deep(g.notes, g.ls), verses(g.refs)); ctx.openPeek(e, foot(['Follow through the story', () => { ctx.closePeek(); who = g.id; openOver('groups'); }, true]));
  }
  function placeSheet(p) { const e = sheet(p.hue); e.append(kick('Where this is'), title(p.n), h('div', 'sy-line', esc(p.line)), ctx.sheets.deep(p.notes, p.ls), verses(p.refs)); ctx.openPeek(e); }

  // ---------- zoomed all the way out: every event, each group's road, and how long everything lasts ----------
  function openOver(tab) {
    pause(); overTab = tab || overTab;
    if (!over) {
      over = h('div', 'ra-over', '<div class="ra-obar"></div><div class="ra-obody panel-body"></div>'); const s = seg([['events', 'All events'], ['groups', 'Each group'], ['times', 'How long']], overTab, (v) => { overTab = v; fill(); }, 'Overview'), x = h('button', 'ra-round', ICON.close); x.setAttribute('aria-label', 'Close'); x.onclick = closeOver; $('.ra-obar', over).append(s.el, x); over.seg = s; root.append(over); over.offsetWidth;
    }
    over.seg.set(overTab); fill(); requestAnimationFrame(() => { over?.classList.add('on'); over?.seg.set(overTab); });
  }
  function closeOver() { if (!over) return; const e = over; over = null; e.classList.remove('on'); setTimeout(() => e.remove(), calm() ? 0 : 280); touch(); }
  const jump = (i) => { closeOver(); go(i); };
  function fill() {
    const b = $('.ra-obody', over); b.scrollTop = 0; b.replaceChildren(...{ events, groups, times }[overTab]());
    if (overTab === 'events') { const on = $('.ra-ev.on', b); if (on) b.scrollTop = on.offsetTop - b.clientHeight / 2 + 40; }
  }
  function events() {
    return [...PARTS.map((p) => { const w = h('section', 'ra-sec', `<header><b>${esc(p.full)}</b><small>${esc(p.len)}</small></header><div class="ra-grid"></div>`); w.style.cssText = tint(p.hue); $('.ra-grid', w).append(...STEPS.filter((s) => s.ph === p).map((s) => { const b = h('button', `ra-ev${s.i === at ? ' on' : s.i < at ? ' done' : ''}`, `<i>${pic(s.ic)}</i><span>${esc(s.nm)}</span>`); b.setAttribute('aria-label', s.t); b.onclick = () => jump(s.i); return b; })); return w; }),
      h('p', 're-end', 'The order follows the footnotes and the Life-studies. No dates are given, because no one knows the day or the hour (Matt. 24:36). Some shapes by Lorc, Delapouite and Skoll, game-icons.net, CC BY 3.0.')];
  }
  function groups() {
    const row = h('div', 'ra-who'), body = h('div', 'ra-road'); const draw = () => {
      [...row.children].forEach((b) => b.classList.toggle('on', b.dataset.k === who)); const g = WHO[who]; body.style.cssText = tint(g.hue); body.replaceChildren(h('div', 'ra-gh', `<b>${esc(g.n)}</b><span>${esc(g.line)}</span>`), ...ROADS[who].map(({ s, w }) => { const b = h('button', `ra-stop${s.i === at ? ' on' : ''}`, `<i style="${tint(s.ph.hue)}">${pic(s.ic)}</i><span><small style="${tint(s.ph.hue)}">${esc(s.ph.full)}</small><b>${esc(w)}</b></span>`); b.onclick = () => jump(s.i); return b; }));
    };
    for (const g of Object.values(WHO)) { const b = h('button', '', `<i style="background:${hue(g.hue)}"></i>${esc(g.n)}`); b.dataset.k = g.id; b.onclick = () => { who = g.id; draw(); }; row.append(b); } draw(); return [row, body];
  }
  function times() {
    const bar = h('div', 'ra-seven', `<b>The last seven years</b><div class="ra-half"><button data-s="covenant"><b>3½ years</b><small>The covenant holds. Some time in these years the overcomers are taken.</small></button><button data-s="war"><b>3½ years</b><small>The great tribulation</small></button></div>
      <div class="ra-span" style="--x:50%;--w:50%"><i></i><span>42 months · Antichrist rules</span></div><div class="ra-span" style="--x:50%;--w:50%"><i></i><span>1,260 days · two witnesses</span></div><div class="ra-span" style="--x:50%;--w:50%"><i></i><span>1,260 days · the woman kept</span></div><p>These three names are the same length of time.</p>`);
    bar.querySelectorAll('button').forEach((b) => { b.onclick = () => jump(STEPS.findIndex((s) => s.id === b.dataset.s)); });
    return [bar, ...TIMES.map((x) => { const b = h('button', 'ra-time', `<em>${esc(x.len)}</em><span><b>${esc(x.n)}</b><small>${esc(x.line)}</small></span>`); b.style.cssText = tint(x.ph.hue); b.onclick = () => jump(x.s.i); return b; })];
  }

  // ---------- size, theme, start and stop ----------
  prog.innerHTML = PARTS.map((p) => `<i style="flex:${STEPS.filter((s) => s.ph === p).length}"><u></u></i>`).join('');
  function colours() { [...prog.children].forEach((b, i) => b.style.setProperty('--c', hue(PARTS[i].hue))); }
  // the card keeps the height of the longest step, so the picture never jumps
  let wide = 0, high = 0;
  function measure() { pads(); const w = card.clientWidth; if (!w) return; const box = h('div', 'ra-card ra-ghost'); box.style.width = `${w}px`; root.append(box); let m = 0; for (const s of STEPS) { box.replaceChildren(face(s)); m = Math.max(m, box.offsetHeight); } box.remove(); wide = w; high = root.clientHeight; card.style.height = `${Math.min(m, Math.round(root.clientHeight * (root.clientHeight < 540 ? 0.39 : 0.47)))}px`; }
  new ResizeObserver(() => { if (card.clientWidth && (card.clientWidth !== wide || root.clientHeight !== high)) measure(); }).observe(root);
  function start() { if (off) return; touch(); off = onTick((dt, now) => { if (!off) return false; if (playing) { world.touched = now; spent += dt; const n = need(STEPS[at]); play.style.setProperty('--p', clamp(spent / n, 0, 1)); if (spent > n) { if (at === STEPS.length - 1) pause(); else next(); } } return world.tick(dt, now) || playing; }); }
  function stop() { pause(); off?.(); off = null; }
  function leave() { stop(); root.classList.remove('full'); paintFull(); }
  paintFull(); paintPlay();
  return {
    show() { const k = P.bg + P.ink; if (built !== k) { const first = !built; built = k; colours(); measure(); if (first) { world.go(at, -2); } paint(0); } start(); world.dirty = true; poke(); },
    jump(id) { const i = STEPS.findIndex((s) => s.id === id); if (i >= 0) { closeOver(); go(i, 0); } },
    hide: leave, theme() { built = P.bg + P.ink + P.ts; colours(); paint(0); wide = 0; measure(); if (over) fill(); world.dirty = true; touch(); },
    top() { if (over) $('.ra-obody', over).scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); else { pause(); go(0, -1); } },
  };
}
