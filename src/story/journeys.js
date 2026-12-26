// The map page: follow a journey stop by stop, drag through all of time, or slide two eras against each other.
import { ERAS, TOTAL, toP, toYear, eraOfP, eraDates, fmtYear } from './where.js';
import { JOURNEYS, REALMS, EVENTS, PEOPLE, PLACES } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, onTick, poke, calm, tween, holdCard, holdHide, scrubber, seg, swipe, ICON } from './fx.js';
import { StoryMap, ROUTES, routeAt, routeAtYear, pointAt } from './map.js';
import { eventDate } from './river.js';

const yOf = (r) => [toP(r.y0), toP(r.y1)];
const GROUPS = [['OT', 'Old Testament'], ['NT', 'Jesus'], ['ACTS', 'The apostles'], ['PAUL', 'Paul']];
const ORDER = GROUPS.flatMap(([g]) => JOURNEYS.filter((j) => j.group === g));
export const mi = (m) => (m < 1 ? '' : `c. ${m < 100 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 10) * 10} miles`);
export const tripDate = (y) => (y > -1050 && y < -1000 ? fmtYear(y) : eventDate({ y, era: eraOfP(toP(y)) }));
const tripSpan = (r) => { const a = tripDate(r.y0), b = tripDate(r.y1); if (!a || a === b || !/\d/.test(a) || !/\d/.test(b)) return a; const m = /^(c\. )(AD )?(\d+)( BC)?$/, x = m.exec(a), y = m.exec(b); return x && y && x[4] === y[4] && x[2] === y[2] ? `c. ${x[2] || ''}${x[3]}–${y[3]}${x[4] || ''}` : a; };
// the road as a small drawing
function thumb(r) { const [x0, y0, x1, y1] = r.box, k = 40 / Math.max(6, x1 - x0, y1 - y0), ox = 28 - ((x0 + x1) / 2) * k, oy = 28 - ((y0 + y1) / 2) * k, at = (q) => `${(q[0] * k + ox).toFixed(1)} ${(q[1] * k + oy).toFixed(1)}`, e = r.s[r.s.length - 1]; return `<svg viewBox="0 0 56 56" class="jt"><path d="M${r.s.filter((_, i) => i % 3 === 0 || i === r.s.length - 1).map(at).join('L')}"/><circle cx="${at(r.s[0]).split(' ')[0]}" cy="${at(r.s[0]).split(' ')[1]}" r="3.4" class="a"/><circle cx="${at(e).split(' ')[0]}" cy="${at(e).split(' ')[1]}" r="4.6"/></svg>`; }

export function eraScene(e) { // what the map shows for one era: who ruled, who travelled, which places matter
  const mid = (e.y0 + e.y1) / 2, realms = {}; for (const r of REALMS) if (r.a < e.y1 && r.b > e.y0 && (r.a <= mid || r.b - r.a > 0) && Math.min(r.b, e.y1) - Math.max(r.a, e.y0) > (e.y1 - e.y0) * 0.2) realms[r.id] = 1;
  const js = JOURNEYS.filter((j) => { const r = ROUTES[j.id], m = (toP(r.y0) + toP(r.y1)) / 2; return m >= e.p0 && m < e.p1; });
  const names = new Set(EVENTS.filter((v) => v.era === e && v.pl).map((v) => v.pl));
  return { realms, routes: js.map((j) => ({ r: ROUTES[j.id], l: ROUTES[j.id].len, a: 0.9 })), names, also: true };
}
export function mapView(host, ctx) {
  host.innerHTML = `<canvas class="mv-cv" aria-label="Map"></canvas><div class="mv-split" hidden><i></i><button aria-label="Slide to compare">${ICON.left}${ICON.right}</button></div>
    <div class="mv-mode"></div><div class="mv-year" hidden></div>
    <div class="mv-dock"><button class="sy-fab mv-fit" aria-label="Show the whole journey">${ICON.fit}</button>
      <div class="mv-pick"><button class="mv-name" aria-haspopup="dialog"><i></i><b></b>${ICON.down}</button><button class="mv-stops" aria-label="All stops">${ICON.list}<span></span></button></div>
      <button class="mv-cap"><span class="mv-txt"><small></small><b></b><em></em></span><i class="mv-read">${ICON.book}</i></button>
      <div class="mv-ctl"><button class="mv-step" data-d="-1" aria-label="Previous stop">${ICON.prev}</button><button class="mv-play" aria-label="Play"></button><button class="mv-step" data-d="1" aria-label="Next stop">${ICON.next}</button><button class="mv-speed" aria-label="Speed">1×</button></div>
      <div class="mv-cmp" hidden></div></div>`;
  const cv = $('.mv-cv', host), dock = $('.mv-dock', host), pickB = $('.mv-pick', host), cap = $('.mv-cap', host), ctl = $('.mv-ctl', host), playB = $('.mv-play', host), split = $('.mv-split', host), cmp = $('.mv-cmp', host), yearB = $('.mv-year', host), fitB = $('.mv-fit', host);
  let mode = null, r = null, u = 0, playing = false, stopI = -1, tp = 0, cmpA = ERAS[6], cmpB = ERAS[7], sx = 0.5, readRef = null, speed = 1, fly = null, wait = 0, steering = 0, era = null, aim = null;
  let free = false; // the reader moved the map by hand: stop steering it
  const setFree = (v) => { free = v; };
  const map = new StoryMap(cv, {
    pad: { t: 70, r: 46, b: 30, l: 46 }, onGrab: () => setFree(true),
    onTap: (p) => {
      if (!p) return;
      if (mode === 'trip') { // a stop on this road: go there first; tap it again for the place itself
        const at = r.stops[stopI], ms = r.marks.filter((m) => m.pl === p.n); if (ms.length && at?.pl !== p.n) { stop(); glideTo(ms.find((m) => m.t0 / r.T > u) || ms[ms.length - 1]); return; }
      }
      stop(); map.set({ focus: p }); ctx.sheets.place(p, () => map.set({ focus: null }));
    },
    onHold: (p, x, y) => holdCard(host, x, y, { key: p, title: p.n, sub: p.refs[0] ? ctx.label(p.refs[0]) : '', color: P.accent, text: () => p.refs[0] && ctx.snippet(p.refs[0]) }), onHoldEnd: holdHide,
  });
  const sc = scrubber((x) => { setFree(false); if (mode === 'time') setTime(x * TOTAL); else setU(x, true); }, () => stop());
  $('.mv-step[data-d="1"]', host).after(sc.el);
  const modes = seg([['trip', 'Journeys'], ['time', 'All of time'], ['compare', 'Compare']], 'trip', (m) => pick(m === 'trip' ? localStorage.getItem('storyTrip') || 'exodus' : m), 'Map mode'); $('.mv-mode', host).append(modes.el);
  const padDock = () => { map.pad.b = dock.offsetHeight + 26; };
  function pick(id, opt = {}) {
    if (id !== 'time' && id !== 'compare' && !ROUTES[id]) id = 'exodus';
    stop(); mode = id === 'time' || id === 'compare' ? id : 'trip'; setFree(false); localStorage.setItem('storyMap', id); if (mode === 'trip') localStorage.setItem('storyTrip', id); modes.set(mode);
    split.hidden = cmp.hidden = mode !== 'compare'; cap.hidden = ctl.hidden = mode === 'compare'; pickB.hidden = $('.mv-speed', host).hidden = mode !== 'trip'; fitB.hidden = mode === 'compare'; yearB.hidden = mode !== 'time'; dock.className = `mv-dock ${mode}`;
    map.set({ keep: null, split: null, realms: {}, routes: [], names: null, now: null, focus: null, also: false }); r = null; padDock();
    if (mode === 'trip') {
      r = ROUTES[id]; stopI = -1; sc.color(hue(r.j.hue)); host.style.setProperty('--c', hue(r.j.hue, 1, P.dark ? 8 : -8)); sc.ticks(r.marks.map((p) => p.t0 / r.T));
      $('.mv-name b', host).textContent = r.j.name; $('.mv-stops span', host).textContent = `${r.marks.length} stops`;
      map.set({ names: new Set(r.marks.map((p) => p.pl)) }); setU(opt.u ?? 0, false); map.flyTo(map.boxCam(r.box), 1000);
      if (!opt.still) wait = setTimeout(() => play(), calm() ? 1e9 : 1150);
    } else if (mode === 'time') { sc.color(P.accent); sc.ticks(ERAS.slice(1).map((e) => e.p0 / TOTAL)); era = null; setTime(opt.p ?? (tp || toP(-2091))); } else paintCmp();
  }
  function stop() { clearTimeout(wait); fly?.(); fly = null; playing = false; playB.innerHTML = ICON.play; playB.setAttribute('aria-label', 'Play'); }
  function play() { stop(); setFree(false); if (mode === 'trip' && u >= 1) { u = 0; stopI = -1; } if (mode === 'time' && tp >= TOTAL - 0.05) tp = 0; playing = true; playB.innerHTML = ICON.pause; playB.setAttribute('aria-label', 'Pause'); poke(); }
  playB.onclick = () => (playing ? stop() : play());
  $('.mv-speed', host).onclick = (e) => { speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1; e.currentTarget.textContent = speed === 0.5 ? '½×' : `${speed}×`; };
  fitB.onclick = () => { stop(); setFree(true); if (mode === 'trip') map.flyTo(map.boxCam(r.box), 900); else map.flyTo({ x: 640, y: 420, z: 0.75 }, 900); };
  // ---------- stop by stop ----------
  function glideTo(m) { fly?.(); setFree(false); const a = u, b = clamp(m.t0 / r.T + 1e-6, 0, 1); fly = tween(clamp(Math.abs(b - a) * r.T * 0.5, 450, 1500), (t) => setU(lerp(a, b, t), true), () => { fly = null; }); }
  function step(d) {
    stop(); if (mode === 'time') { const l = EVENTS.filter((e) => e.s < 3), n = d > 0 ? l.find((e) => e.p > tp + 0.02) : [...l].reverse().find((e) => e.p < tp - 0.05); if (n) { setFree(false); const a = tp; fly = tween(700, (t) => setTime(lerp(a, n.p, t)), () => { fly = null; }); } return; }
    const cur = u * r.T + 2, m = d > 0 ? r.marks.find((q) => q.t0 > cur) : [...r.marks].reverse().find((q) => q.t0 < cur - 60); if (m) glideTo(m); else if (d > 0) { const i = ORDER.findIndex((j) => j.id === r.j.id); pick(ORDER[(i + 1) % ORDER.length].id); }
  }
  host.querySelectorAll('.mv-step').forEach((b) => { b.onclick = () => step(+b.dataset.d); });
  function caption(small, b, em, ref) { $('small', cap).textContent = small; $('b', cap).textContent = b; $('em', cap).textContent = em || ''; readRef = ref || null; cap.classList.toggle('noref', !ref?.length && !ref?.book); if (!calm()) $('.mv-txt', cap).animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); }
  cap.onclick = () => { stop(); if (mode === 'trip' && stopI >= 0) ctx.sheets.stop(r, r.stops[stopI]); else if (readRef) ctx.peek([].concat(readRef)); };
  swipe(cap, step);
  function setU(x, steer) {
    u = clamp(x, 0, 1); const q = routeAt(r, u); map.set({ routes: [{ r, l: q.l, a: 1, dot: true }] }); sc.set(u); if (steer) steering = 600;
    let i = q.i; while (i > 0 && !r.stops[i].t) i--; const s = r.stops[i];
    if (i !== stopI) { stopI = i; caption('', s.t, s.pl, s.refs); map.scene.now = s.pl; }
    $('small', cap).textContent = [tripDate(s.yr), mi(pointAt(r, q.l)[3])].filter(Boolean).join(' · '); poke();
  }
  // ---------- choosing a journey ----------
  $('.mv-name', host).onclick = () => {
    stop(); const box = h('div', 'sy-sheet'); box.append(h('div', 'sy-title', 'Journeys'));
    for (const [g, n] of GROUPS) { box.append(h('div', 'sy-lab', n)); const w = h('div', 'jgrid'); for (const j of ORDER.filter((x) => x.group === g)) { const q = ROUTES[j.id], b = h('button', 'jcard' + (r?.j === j ? ' on' : ''), `${thumb(q)}<span><b>${esc(j.name)}</b><small>${esc(tripSpan(q))}</small><small>${esc(mi(q.mi))}</small></span>`); b.style.setProperty('--c', hue(j.hue)); b.onclick = () => { ctx.closePeek(); pick(j.id); }; w.append(b); } box.append(w); }
    ctx.openPeek(box).classList.add('peek-tall'); requestAnimationFrame(() => $('.jcard.on', box)?.scrollIntoView({ block: 'center' }));
  };
  $('.mv-stops', host).onclick = () => {
    stop(); const box = h('div', 'sy-sheet'); box.style.setProperty('--c', hue(r.j.hue, 1, P.dark ? 8 : -8)); box.append(h('div', 'peek-kicker', esc([tripSpan(r), mi(r.mi)].filter(Boolean).join(' · '))), h('div', 'sy-title', esc(r.j.name))); const w = h('div', 'jstops');
    r.marks.forEach((m) => { const b = h('button', m === r.stops[stopI] ? 'on' : '', `<i></i><span><b>${esc(m.t)}</b><small>${esc([m.pl, tripDate(m.yr)].filter(Boolean).join(' · '))}</small></span>`); b.onclick = () => { ctx.closePeek(); glideTo(m); }; w.append(b); }); box.append(w); ctx.openPeek(box).classList.add('peek-tall'); requestAnimationFrame(() => $('.on', w)?.scrollIntoView({ block: 'center' }));
  };
  // ---------- all of time ----------
  function setTime(p) {
    tp = clamp(p, 0, TOTAL - 0.001); const e = eraOfP(tp), y = toYear(tp); sc.set(tp / TOTAL);
    const realms = {}; if (!e.undated) for (const q of REALMS) { const a = toP(Math.max(q.a, -3000)), b = toP(Math.min(q.b, 99.9)); realms[q.id] = clamp(Math.min((tp - a) / 0.16, (b - tp) / 0.16) + 0.5, 0, 1); }
    const routes = []; let lead = null;
    for (const j of JOURNEYS) { const q = ROUTES[j.id], [a, b] = yOf(q); if (tp < a - 0.05 || tp > b + 0.7) continue; const l = routeAtYear(q, y), al = tp < a ? 0 : tp > b ? clamp(1 - (tp - b - 0.12) / 0.55, 0, 1) : 1; const o = { r: q, l, a: al, dot: tp >= a && tp <= b }; routes.push(o); if (o.dot && (!lead || b - a < yOf(lead.r)[1] - yOf(lead.r)[0])) lead = o; }
    let ev = null, bd = 0.4; for (const x of EVENTS) if (x.p <= tp + 0.03 && tp - x.p < bd && (x.pl || !ev)) { bd = tp - x.p; ev = x; }
    const names = new Set(routes.filter((o) => o.a > 0.5).flatMap((o) => o.r.stops.filter((s) => s.t && s.l <= o.l + 0.1).slice(-3).map((s) => s.pl))); if (ev?.pl) names.add(ev.pl);
    map.set({ realms, routes, names, also: true, now: ev?.pl || null, keep: [0, 0, map.v.w, e.undated ? 56 : 104] });
    yearB.textContent = e.undated ? '' : e.id === 'judges' ? 'c. ' + Math.round(-y / 25) * 25 + ' BC' : y < 0 ? `${Math.max(1, Math.round(-y))} BC` : `AD ${Math.max(1, Math.floor(y))}`; yearB.classList.toggle('none', !yearB.textContent);
    const key = ev || e; if (key !== era) { era = key; host.style.setProperty('--c', hue(e.hue, 1, P.dark ? 8 : -8)); caption(e.name, ev ? ev.t : e.name, ev?.pl || '', ev?.refs[0]); }
    const tgt = lead ? pointAt(lead.r, lead.l) : ev?.pl ? [PLACES[ev.pl].x, PLACES[ev.pl].y] : null;
    if (tgt) aim = { x: tgt[0], y: tgt[1], z: lead ? clamp(map.boxCam(lead.r.box, 6).z * 1.25, 0.8, 6) : PLACES[ev.pl].lo > 33 && PLACES[ev.pl].lo < 37 ? 2.0 : 1.1 }; else aim = { x: 640, y: 420, z: 0.75 };
    steering = 900; poke();
  }
  const off = onTick((dt) => {
    if (!host.classList.contains('on') || !ctx.visible()) return false; let more = false;
    if (playing && mode === 'trip') { const n = u + (dt * speed) / r.T; setU(n, true); if (n >= 1) { stop(); setTimeout(() => { if (!playing && !free && mode === 'trip') map.flyTo(map.boxCam(r.box), 1100); }, 500); } more = true; }
    if (playing && mode === 'time') { setTime(tp + dt / 2600); if (tp >= TOTAL - 0.01) stop(); more = true; }
    if (steering > 0 && !free) { steering -= dt; if (mode === 'trip' && r) { const q = routeAt(r, u), [x, y] = pointAt(r, q.l), full = map.boxCam(r.box).z; map.follow(x, y, clamp(full * 1.75, 1, 11), dt); } else if (mode === 'time' && aim) map.follow(aim.x, aim.y, aim.z, dt); more = true; }
    return more;
  });
  // ---------- compare ----------
  const facts = (e) => { const ppl = PEOPLE.filter((x) => { const a = toP(x.a), b = toP(Math.min(99.9, x.b)); return Math.min(b, e.p1) - Math.max(a, e.p0) > 0.12; }).slice(0, 3).map((x) => x.n); const big = EVENTS.filter((v) => v.era === e && v.s === 1).slice(0, 2); return { ppl, big }; };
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
  let first = true; playB.innerHTML = ICON.play;
  return {
    show(opt) { map.v.size(); if (opt?.id) pick(opt.id, opt); else if (opt?.place) { const p = PLACES[opt.place]; pick('time', { p: opt.p }); setFree(true); map.set({ focus: p }); padDock(); map.flyTo({ x: p.x, y: p.y + map.pad.b / 2 / 5, z: 5 }, 1300); } else if (first) pick(localStorage.getItem('storyMap') || 'exodus'); else pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); first = false; map.dirty = true; poke(); },
    hide() { stop(); holdHide(); map.set({ focus: null }); }, theme() { map.dirty = true; if (mode) pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); poke(); }, map, pick, setU, setTime, step, state: () => ({ mode, u, tp, playing }),
    destroy() { off(); map.destroy(); },
  };
}
