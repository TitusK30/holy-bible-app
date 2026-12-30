// The map page: follow a journey stop by stop, or drag through all of time.
import { ERAS, TOTAL, toP, toYear, eraOfP, fmtYear } from './where.js';
import { JOURNEYS, REALMS, EVENTS, PLACES } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, onTick, poke, calm, tween, holdCard, holdHide, scrubber, seg, swipe, ICON } from './fx.js';
import { StoryMap, ROUTES, routeAt, routeAtYear, pointAt } from './map.js';
import { eventDate } from './river.js';

const yOf = (r) => [toP(r.y0), toP(r.y1)];
const GROUPS = [['OT', 'Old Testament'], ['NT', 'Jesus'], ['ACTS', 'The apostles'], ['PAUL', 'Paul']];
const ORDER = GROUPS.flatMap(([g]) => JOURNEYS.filter((j) => j.group === g));
export const mi = (m) => (m < 1 ? '' : `c. ${m < 100 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 10) * 10} miles`);
export const tripDate = (y) => (y > -1096 && y < -1046 ? fmtYear(y) : eventDate({ y, era: eraOfP(toP(y)) }));
const tripSpan = (r) => { const a = tripDate(r.y0), b = tripDate(r.y1); if (!a || a === b || !/\d/.test(a) || !/\d/.test(b)) return a; const m = /^(c\. )(AD )?(\d+)( BC)?$/, x = m.exec(a), y = m.exec(b); return x && y && x[4] === y[4] && x[2] === y[2] ? `c. ${x[2] || ''}${x[3]}–${y[3]}${x[4] || ''}` : a; };
// the road as a small drawing
function thumb(r) { const [x0, y0, x1, y1] = r.box, k = 40 / Math.max(6, x1 - x0, y1 - y0), ox = 28 - ((x0 + x1) / 2) * k, oy = 28 - ((y0 + y1) / 2) * k, at = (q) => `${(q[0] * k + ox).toFixed(1)} ${(q[1] * k + oy).toFixed(1)}`, e = r.s[r.s.length - 1]; return `<svg viewBox="0 0 56 56" class="jt"><path d="M${r.s.filter((_, i) => i % 3 === 0 || i === r.s.length - 1).map(at).join('L')}"/><circle cx="${at(r.s[0]).split(' ')[0]}" cy="${at(r.s[0]).split(' ')[1]}" r="3.4" class="a"/><circle cx="${at(e).split(' ')[0]}" cy="${at(e).split(' ')[1]}" r="4.6"/></svg>`; }

export function mapView(host, ctx) {
  host.innerHTML = `<canvas class="mv-cv" aria-label="Map"></canvas>
    <div class="mv-mode"></div><div class="mv-year" hidden></div>
    <div class="mv-dock"><button class="sy-fab mv-fit" aria-label="Show the whole journey">${ICON.fit}</button>
      <div class="mv-pick"><button class="mv-name" aria-haspopup="dialog"><i></i><b></b>${ICON.down}</button><button class="mv-stops" aria-label="All stops">${ICON.list}<span></span></button></div>
      <button class="mv-cap"><span class="mv-txt"><small></small><b></b><em></em></span><i class="mv-read">${ICON.book}</i></button>
      <div class="mv-ctl"><button class="mv-step" data-d="-1" aria-label="Previous stop">${ICON.prev}</button><button class="mv-play" aria-label="Play"></button><button class="mv-step" data-d="1" aria-label="Next stop">${ICON.next}</button><button class="mv-speed" aria-label="Speed">1×</button></div></div>`;
  const cv = $('.mv-cv', host), dock = $('.mv-dock', host), pickB = $('.mv-pick', host), cap = $('.mv-cap', host), ctl = $('.mv-ctl', host), playB = $('.mv-play', host), yearB = $('.mv-year', host), fitB = $('.mv-fit', host);
  let mode = null, r = null, u = 0, playing = false, stopI = -1, tp = 0, readRef = null, speed = 1, fly = null, wait = 0, steering = 0, era = null, aim = null;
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
  const modes = seg([['trip', 'Journeys'], ['time', 'All of time']], 'trip', (m) => pick(m === 'trip' ? localStorage.getItem('storyTrip') || 'exodus' : m), 'Map mode'); $('.mv-mode', host).append(modes.el);
  const padDock = () => { map.pad.b = dock.offsetHeight + 26; };
  function pick(id, opt = {}) {
    if (id !== 'time' && !ROUTES[id]) id = 'exodus';
    stop(); mode = id === 'time' ? id : 'trip'; setFree(false); localStorage.setItem('storyMap', id); if (mode === 'trip') localStorage.setItem('storyTrip', id); modes.set(mode);
    pickB.hidden = $('.mv-speed', host).hidden = mode !== 'trip'; yearB.hidden = mode !== 'time'; dock.className = `mv-dock ${mode}`;
    map.set({ keep: null, realms: {}, routes: [], names: null, now: null, focus: null, also: false }); r = null; padDock();
    if (mode === 'trip') {
      r = ROUTES[id]; stopI = -1; sc.color(hue(r.j.hue)); host.style.setProperty('--c', hue(r.j.hue, 1, P.dark ? 8 : -8)); sc.ticks(r.marks.map((p) => p.t0 / r.T));
      $('.mv-name b', host).textContent = r.j.name; $('.mv-stops span', host).textContent = `${r.marks.length} stops`;
      map.set({ names: new Set(r.marks.map((p) => p.pl)) }); setU(opt.u ?? 0, false); map.flyTo(map.boxCam(r.box), 1000);
      if (!opt.still) wait = setTimeout(() => play(), calm() ? 1e9 : 1150);
    } else { sc.color(P.accent); sc.ticks(ERAS.slice(1).map((e) => e.p0 / TOTAL)); era = null; setTime(opt.p ?? (tp || toP(-1921))); }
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
    if (steering > 0 && !free) { steering -= dt; if (mode === 'trip' && r) { const q = routeAt(r, u), [x, y] = pointAt(r, q.l), full = map.boxCam(r.box).z; map.follow(x, y, clamp(full * 1.75, 1, full > 12 ? full : 11), dt); } else if (mode === 'time' && aim) map.follow(aim.x, aim.y, aim.z, dt); more = true; }
    return more;
  });
  let first = true; playB.innerHTML = ICON.play;
  return {
    show(opt) { map.v.size(); if (opt?.id) pick(opt.id, opt); else if (opt?.place) { const p = PLACES[opt.place]; pick('time', { p: opt.p }); setFree(true); map.set({ focus: p }); padDock(); map.flyTo({ x: p.x, y: p.y + map.pad.b / 2 / 5, z: 5 }, 1300); } else if (first) pick(localStorage.getItem('storyMap') || 'exodus'); else pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); first = false; map.dirty = true; poke(); },
    hide() { stop(); holdHide(); map.set({ focus: null }); }, theme() { map.dirty = true; if (mode) pick(mode === 'trip' ? r.j.id : mode, { still: true, u }); poke(); }, map, pick, setU, setTime, step, state: () => ({ mode, u, tp, playing }),
    top() { stop(); if (mode === 'trip') { setU(0, false); setFree(true); map.flyTo(map.boxCam(r.box), 900); } else { setFree(false); setTime(0); } },
    destroy() { off(); map.destroy(); },
  };
}
