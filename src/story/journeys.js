// The map page: play a journey, drag through all of time, or slide two eras against each other.
import { ERAS, TOTAL, toP, toYear, eraOfP, eraDates, fmtYear } from './where.js';
import { JOURNEYS, REALMS, EVENTS, PEOPLE, PLACES } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, onTick, poke, calm, holdCard, holdHide, scrubber, ICON } from './fx.js';
import { StoryMap, ROUTES, routeAt, routeAtYear, pointAt } from './map.js';
import { eventDate } from './river.js';

const yOf = (r) => [toP(r.y0), toP(r.y1)];
export function eraScene(e) { // what the map shows for one era: who ruled, who travelled, which places matter
  const mid = (e.y0 + e.y1) / 2, realms = {}; for (const r of REALMS) if (r.a < e.y1 && r.b > e.y0 && (r.a <= mid || r.b - r.a > 0) && Math.min(r.b, e.y1) - Math.max(r.a, e.y0) > (e.y1 - e.y0) * 0.2) realms[r.id] = 1;
  const js = JOURNEYS.filter((j) => { const r = ROUTES[j.id], m = (toP(r.y0) + toP(r.y1)) / 2; return m >= e.p0 && m < e.p1; });
  const names = new Set(EVENTS.filter((v) => v.era === e && v.pl).map((v) => v.pl));
  return { realms, routes: js.map((j) => ({ r: ROUTES[j.id], l: ROUTES[j.id].len, a: 0.9 })), names, also: true };
}
export function mapView(host, ctx) {
  host.innerHTML = `<canvas class="mv-cv" aria-label="Map"></canvas><div class="mv-split" hidden><i></i><button aria-label="Slide to compare">${ICON.left}${ICON.right}</button></div>
    <div class="mv-year" hidden></div>
    <div class="mv-dock"><div class="mv-chips"></div><div class="mv-cap"><div class="mv-txt"><small></small><b></b><em></em></div><button class="mv-read" aria-label="Read">${ICON.go}</button></div><div class="mv-ctl"><button class="mv-play" aria-label="Play"></button></div>
    <div class="mv-cmp" hidden></div></div>`;
  const cv = $('.mv-cv', host), dock = $('.mv-dock', host), chips = $('.mv-chips', host), cap = $('.mv-cap', host), playB = $('.mv-play', host), split = $('.mv-split', host), cmp = $('.mv-cmp', host), yearB = $('.mv-year', host);
  let mode = null, r = null, u = 0, playing = false, stopI = -1, tp = 0, cmpA = ERAS[6], cmpB = ERAS[7], sx = 0.5, readRef = null, busyT = false;
  const map = new StoryMap(cv, {
    pad: { t: 26, r: 46, b: 30, l: 46 }, onGrab: () => { free = true; }, onTap: (p) => { if (p) { focusPlace(p); ctx.sheets.place(p, () => map.set({ focus: null })); } },
    onHold: (p, x, y) => holdCard(host, x, y, { key: p, title: p.n, sub: p.refs[0] ? ctx.label(p.refs[0]) : '', color: P.accent, text: () => p.refs[0] && ctx.snippet(p.refs[0]) }), onHoldEnd: holdHide,
  });
  let free = false; // the reader moved the map by hand: stop steering it
  const sc = scrubber((x) => { free = false; if (mode === 'time') setTime(x * TOTAL); else setU(x, true); }, () => stop());
  $('.mv-ctl', host).append(sc.el);
  // Related places: everywhere else on the journeys that pass through this one
  function focusPlace(p) { map.set({ focus: p }); }
  const groups = [['OT', 'Old Testament'], ['NT', 'Jesus'], ['PAUL', 'Paul']];
  const chip = (id, label, col) => { const b = h('button', 'mv-chip', `${col != null ? `<i style="--h:${col}"></i>` : ''}${esc(label)}`); b.dataset.id = id; b.onclick = () => pick(id); return b; };
  function paintChips() {
    chips.replaceChildren(chip('time', 'All of time'), chip('compare', 'Compare'));
    for (const [g] of groups) { chips.append(h('span', 'mv-sep')); for (const j of JOURNEYS.filter((x) => x.group === g)) chips.append(chip(j.id, j.name, j.hue)); }
    chips.querySelectorAll('i').forEach((i) => { i.style.background = hue(+i.style.getPropertyValue('--h')); });
  }
  const padDock = () => { map.pad.b = dock.offsetHeight + 26; };
  function pick(id, opt = {}) {
    stop(); mode = id === 'time' || id === 'compare' ? id : 'trip'; free = false; localStorage.setItem('storyMap', id);
    chips.querySelectorAll('.mv-chip').forEach((b) => { const on = b.dataset.id === id; b.classList.toggle('on', on); if (on) chips.scrollTo({ left: b.offsetLeft - (chips.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); });
    split.hidden = cmp.hidden = mode !== 'compare'; cap.hidden = $('.mv-ctl', host).hidden = mode === 'compare'; yearB.hidden = mode !== 'time'; dock.classList.toggle('time', mode === 'time');
    map.set({ keep: null, split: null, realms: {}, routes: [], names: null, now: null, focus: null, also: false }); r = null; padDock();
    if (mode === 'trip') {
      r = ROUTES[id]; stopI = -1; sc.color(hue(r.j.hue)); host.style.setProperty('--c', hue(r.j.hue, 1, P.dark ? 8 : -8)); sc.ticks(r.stops.filter((p) => p.t).map((p) => p.t0 / r.T));
      map.set({ names: new Set(r.stops.filter((p) => p.t).map((p) => p.pl)) }); setU(opt.u ?? 0, false); map.flyTo(map.boxCam(r.box), 1000);
      if (!opt.still) wait = setTimeout(() => play(), calm() ? 1e9 : 1150);
    } else if (mode === 'time') { sc.color(P.accent); sc.ticks(ERAS.slice(1).map((e) => e.p0 / TOTAL)); era = null; setTime(opt.p ?? (tp || toP(-2091))); } else paintCmp();
  }
  let wait = 0;
  function stop() { clearTimeout(wait); playing = false; playB.innerHTML = ICON.play; playB.setAttribute('aria-label', 'Play'); }
  function play() { clearTimeout(wait); free = false; if (mode === 'trip' && u >= 1) { u = 0; stopI = -1; } if (mode === 'time' && tp >= TOTAL - 0.05) tp = 0; playing = true; playB.innerHTML = ICON.pause; playB.setAttribute('aria-label', 'Pause'); poke(); }
  playB.onclick = () => (playing ? stop() : play());
  function caption(small, b, em, ref) { const t = $('.mv-txt', cap); $('small', t).textContent = small; $('b', t).textContent = b; $('em', t).textContent = em || ''; readRef = ref || null; $('.mv-read', cap).style.visibility = ref ? '' : 'hidden'; if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); }
  $('.mv-read', cap).onclick = () => { stop(); if (readRef) ctx.peek(readRef); };
  function setU(x, steer) {
    u = clamp(x, 0, 1); const q = routeAt(r, u); map.set({ routes: [{ r, l: q.l, a: 1, dot: true }] }); sc.set(u); if (steer) steering = 600;
    let i = q.i; while (i > 0 && !r.stops[i].t) i--; if (i !== stopI) { stopI = i; const s = r.stops[i]; caption(tripDate(s.yr), s.pl, s.t, s.refs); map.scene.now = s.pl; }
    poke();
  }
  let steering = 0, era = null;
  const tripDate = (y) => (y > -1050 && y < -1000 ? fmtYear(y) : eventDate({ y, era: eraOfP(toP(y)) }));
  function setTime(p, quiet) {
    tp = clamp(p, 0, TOTAL - 0.001); const e = eraOfP(tp), y = toYear(tp); sc.set(tp / TOTAL);
    const realms = {}; if (!e.undated) for (const q of REALMS) { const a = toP(Math.max(q.a, -3000)), b = toP(Math.min(q.b, 99.9)); realms[q.id] = clamp(Math.min((tp - a) / 0.16, (b - tp) / 0.16) + 0.5, 0, 1); }
    const routes = []; let lead = null;
    for (const j of JOURNEYS) { const q = ROUTES[j.id], [a, b] = yOf(q); if (tp < a - 0.05 || tp > b + 0.7) continue; const l = routeAtYear(q, y), al = tp < a ? 0 : tp > b ? clamp(1 - (tp - b - 0.12) / 0.55, 0, 1) : 1; const o = { r: q, l, a: al, dot: tp >= a && tp <= b }; routes.push(o); if (o.dot && (!lead || b - a < yOf(lead.r)[1] - yOf(lead.r)[0])) lead = o; }
    let ev = null, bd = 0.4; for (const x of EVENTS) if (x.p <= tp + 0.03 && tp - x.p < bd && (x.pl || !ev)) { bd = tp - x.p; ev = x; }
    const names = new Set(routes.filter((o) => o.a > 0.5).flatMap((o) => o.r.stops.filter((s) => s.t && s.l <= o.l + 0.1).slice(-3).map((s) => s.pl))); if (ev?.pl) names.add(ev.pl);
    map.set({ realms, routes, names, also: true, now: ev?.pl || null, keep: e.undated ? null : [map.v.w / 2 - 75, 0, map.v.w / 2 + 75, 60] });
    yearB.textContent = e.undated ? '' : e.id === 'judges' ? 'c. ' + Math.round(-y / 25) * 25 + ' BC' : y < 0 ? `${Math.max(1, Math.round(-y))} BC` : `AD ${Math.max(1, Math.floor(y))}`; yearB.classList.toggle('none', !yearB.textContent);
    const key = ev || e; if (key !== era) { era = key; host.style.setProperty('--c', hue(e.hue, 1, P.dark ? 8 : -8)); caption(e.name, ev ? ev.t : e.name, ev?.pl || '', ev?.refs[0]); }
    const tgt = lead ? pointAt(lead.r, lead.l) : ev?.pl ? [PLACES[ev.pl].x, PLACES[ev.pl].y] : null;
    if (tgt) aim = { x: tgt[0], y: tgt[1], z: lead ? clamp(map.boxCam(lead.r.box, 6).z * 1.25, 0.8, 6) : PLACES[ev.pl].lo > 33 && PLACES[ev.pl].lo < 37 ? 2.0 : 1.1 }; else aim = { x: 640, y: 420, z: 0.75 };
    steering = 900; poke();
  }
  let aim = null;
  const off = onTick((dt) => {
    if (!host.classList.contains('on') || !ctx.visible()) return false; let more = false;
    if (playing && mode === 'trip') { const n = u + dt / (r.T * 1.0); setU(n, true); if (n >= 1) { stop(); setTimeout(() => { if (!playing && !free && mode === 'trip') map.flyTo(map.boxCam(r.box), 1100); }, 500); } more = true; }
    if (playing && mode === 'time') { setTime(tp + dt / 2600); if (tp >= TOTAL - 0.01) stop(); more = true; }
    if (steering > 0 && !free) { steering -= dt; if (mode === 'trip' && r) { const q = routeAt(r, u), [x, y] = pointAt(r, q.l), full = map.boxCam(r.box).z; map.follow(x, y, clamp(full * 1.75, 1, 11), dt); } else if (mode === 'time' && aim) map.follow(aim.x, aim.y, aim.z, dt); more = true; }
    return more;
  });
  // ---------- compare ----------
  const facts = (e) => { const ppl = PEOPLE.filter((x) => { const a = toP(x.a), b = toP(Math.min(99.9, x.b)); return Math.min(b, e.p1) - Math.max(a, e.p0) > 0.12; }).slice(0, 4).map((x) => x.n); const big = EVENTS.filter((v) => v.era === e && v.s === 1).slice(0, 3); return { ppl, big }; };
  function paintCmp() {
    const col = (e, k) => { const f = facts(e); return `<div class="cmp-col" style="--c:${hue(e.hue, 1, P.dark ? 8 : -8)}"><div class="cmp-h"><button data-k="${k}" data-d="-1" aria-label="Earlier era">${ICON.left}</button><b>${esc(e.name.replace(/^The /, ''))}</b><button data-k="${k}" data-d="1" aria-label="Later era">${ICON.right}</button></div><small>${esc(eraDates(e)) || '&nbsp;'}</small><p>${f.ppl.map(esc).join(' · ') || '&nbsp;'}</p><ul>${f.big.map((v) => `<li data-e="${v.i}">${esc(v.t)}</li>`).join('')}</ul></div>`; };
    cmp.innerHTML = col(cmpA, 'a') + col(cmpB, 'b');
    cmp.querySelectorAll('button').forEach((b) => { b.onclick = () => { const d = +b.dataset.d; if (b.dataset.k === 'a') cmpA = ERAS[clamp(cmpA.i + d, 0, ERAS.length - 1)]; else cmpB = ERAS[clamp(cmpB.i + d, 0, ERAS.length - 1)]; map.la.clear(); map.lb?.clear(); paintCmp(); }; });
    cmp.querySelectorAll('li').forEach((l) => { l.onclick = () => ctx.sheets.event(EVENTS[+l.dataset.e]); });
    padDock(); const [a, b] = [eraScene(cmpA), eraScene(cmpB)]; map.set({ split: { x: sx, a, b } }); placeSplit();
    // frame where most of it happens; a few far places can sit off the edge
    let pts = [...a.names, ...b.names].map((n) => PLACES[n]).filter(Boolean); const md = (l) => l.sort((q, w) => q - w)[l.length >> 1]; if (pts.length > 3) { const mx = md(pts.map((q) => q.x)), my = md(pts.map((q) => q.y)), far = (q) => Math.hypot(q.x - mx, q.y - my), lim = Math.max(25, md(pts.map(far)) * 3); pts = pts.filter((q) => far(q) <= lim); }
    if (pts.length) map.flyTo(map.boxCam([Math.min(...pts.map((q) => q.x)) - 12, Math.min(...pts.map((q) => q.y)) - 12, Math.max(...pts.map((q) => q.x)) + 12, Math.max(...pts.map((q) => q.y)) + 12], 5), 900);
  }
  const placeSplit = () => { split.style.transform = `translateX(${sx * map.v.w}px)`; split.style.height = `${map.v.h - dock.offsetHeight + 14}px`; };
  { const b = $('button', split); b.style.touchAction = 'none'; let on = false; b.addEventListener('pointerdown', (e) => { on = true; try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('drag'); }); b.addEventListener('pointermove', (e) => { if (!on) return; const R = cv.getBoundingClientRect(); sx = clamp((e.clientX - R.left) / R.width, 0.04, 0.96); map.scene.split.x = sx; map.dirty = true; placeSplit(); poke(); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { on = false; b.classList.remove('drag'); }); }
  let first = true;
  return {
    show(opt) { map.v.size(); paintChips(); if (opt?.id) pick(opt.id, opt); else if (opt?.place) { const p = PLACES[opt.place]; pick('time', { p: opt.p }); free = true; map.set({ focus: p }); padDock(); map.flyTo({ x: p.x, y: p.y + map.pad.b / 2 / 5, z: 5 }, 1300); } else if (first) { let id = localStorage.getItem('storyMap'); if (id !== 'time' && id !== 'compare' && !ROUTES[id]) id = 'exodus'; pick(id); } else { pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); } first = false; map.dirty = true; poke(); },
    hide() { stop(); holdHide(); map.set({ focus: null }); }, theme() { paintChips(); map.dirty = true; if (mode) pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); poke(); }, map, pick, setU, setTime, state: () => ({ mode, u, tp, playing }),
    destroy() { off(); map.destroy(); },
  };
}
