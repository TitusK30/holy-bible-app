// Paul's years: the map above, and below it a strip of time you pull under the marker: Acts, his journeys, his letters.
import { JOURNEYS, LETTERS, PLACES } from './data.js';
import { SPANS } from './where.js';
import { P, $, h, esc, hue, clamp, lerp, fit, gestures, onTick, poke, tween, calm, roundRect, ICON } from './fx.js';
import { StoryMap, ROUTES, routeAtYear, pointAt } from './map.js';

const KN = [[33, 0], [34.2, .03], [37.3, .075], [43, .1], [46.5, .125], [47, .14], [48.7, .27], [49.4, .3], [50.5, .4], [52.5, .5], [53, .52], [56, .6], [57.45, .72], [59.5, .77], [60.2, .84], [62.4, .91], [67.6, 1]];
const A0 = KN[0][0], A1 = KN[KN.length - 1][0];
const f = (y) => { y = clamp(y, A0, A1); let i = 1; while (i < KN.length - 1 && y > KN[i][0]) i++; const [a, b] = KN[i - 1], [c, d] = KN[i]; return b + ((d - b) * (y - a)) / (c - a); };
const inv = (x) => { x = clamp(x, 0, 1); let i = 1; while (i < KN.length - 1 && x > KN[i][1]) i++; const [a, b] = KN[i - 1], [c, d] = KN[i]; return a + ((c - a) * (x - b)) / (d - b); };
const trips = JOURNEYS.filter((j) => j.group === 'PAUL').map((j) => ROUTES[j.id]);
const ACTS = SPANS.Act.flatMap(([a, b, y0, y1]) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, f(Math.max(A0, y0 + ((y1 - y0) * i) / (b - a + 1))), f(Math.max(A0, y0 + ((y1 - y0) * (i + 1)) / (b - a + 1)))])).filter((c) => c[0] >= 8 && c[2] - c[1] > 0.001);
const lcol = (l) => (l.y < 53 ? 150 : l.y < 58 ? 28 : l.y < 62.5 ? 268 : 330);

export function paulView(host, ctx) {
  host.innerHTML = `<canvas class="pv-map" aria-label="Map of Paul's journeys"></canvas><div class="pv-dock"><div class="mv-cap"><div class="mv-txt"><small></small><b></b><em></em></div><button class="mv-read" aria-label="Read">${ICON.go}</button><button class="mv-play" aria-label="Play">${ICON.play}</button></div><canvas class="pv-strip" aria-label="Paul's years"></canvas></div>`;
  const dock = $('.pv-dock', host), cv = $('.pv-strip', host), t = $('.mv-txt', host), readB = $('.mv-read', host), playB = $('.mv-play', host);
  const W = 2500; let x = f(47), playing = false, dirty = true, key = null, ref = null, steer = 0, fly = null, arcT = 0, active = null, free = false;
  const map = new StoryMap($('.pv-map', host), { pad: { t: 24, r: 40, b: 30, l: 40 }, onGrab: () => { free = true; }, onTap: (p) => { if (p) { map.set({ focus: p }); ctx.sheets.place(p, () => map.set({ focus: null })); } } });
  const v = fit(cv, () => { dirty = true; });
  const X = (q) => (q - x) * W + v.w / 2;
  const letterRows = (() => { const o = new Map(); let ends = [-1e9, -1e9]; for (const l of LETTERS) { const c = f(l.y) * W, w = 78; let r = ends.findIndex((e) => c - w / 2 > e); if (r < 0) r = ends[0] < ends[1] ? 0 : 1; const cx = Math.max(c, ends[r] + w / 2); ends[r] = cx + w / 2 + 6; o.set(l, { r, dx: cx - c }); } return o; })();
  function set(q, by) { x = clamp(q, 0, 1); update(); steer = 700; if (by) free = false; dirty = true; poke(); }
  function update() {
    const y = inv(x); let r = trips.find((q) => y >= q.y0 - 0.02 && y <= q.y1 + 0.02); const last = [...trips].reverse().find((q) => q.y1 <= y); const after = y > 62.4;
    active = LETTERS.find((l) => Math.abs(f(l.y) - x) < 0.01) || null;
    const routes = trips.filter((q) => q.y0 <= y).map((q) => ({ r: q, l: q === r ? routeAtYear(q, y) : q.len, a: q === r ? 1 : after ? 0.25 : q === last && !r ? 0.8 : 0.16, dot: q === r || (!r && q === last && !after) }));
    const cur = r || (after ? null : last); let st = null; if (cur) { const l = r ? routeAtYear(r, y) : cur.len; for (const s of cur.stops) if (s.t && s.l <= l + 0.5) st = s; }
    const names = new Set(cur ? cur.stops.filter((s) => s.t).map((s) => s.pl) : ['Rome', 'Ephesus', 'Crete', 'Macedonia']); if (active) { names.add(active.from); names.add(active.to); }
    map.set({ routes, names, now: active ? active.from : st?.pl || null });
    const k = active || st || 'after'; if (k !== key) {
      key = k; arcT = 0; let c;
      if (active) { const bk = ctx.name(active.b); c = [`Letter · ${active.d}`, bk, `${active.from} to ${active.to}${active.q ? ' · debated' : ''}`]; ref = [{ book: active.b, c1: 1, c2: 1, v1: null, v2: null }]; host.style.setProperty('--c', hue(lcol(active), 1, P.dark ? 8 : -8)); }
      else if (st) { c = [`${cur.j.name} · c. AD ${Math.floor(st.yr)}`, st.pl, st.t]; ref = st.refs; host.style.setProperty('--c', hue(cur.j.hue, 1, P.dark ? 8 : -8)); } else { c = ['After Acts · c. AD 62–67', 'Last years', '']; ref = null; host.style.setProperty('--c', hue(330, 1, P.dark ? 8 : -8)); }
      $('small', t).textContent = c[0]; $('b', t).textContent = c[1]; $('em', t).textContent = c[2]; readB.style.visibility = ref ? '' : 'hidden'; if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
    }
    set.r = r; set.y = y;
  }
  function draw() {
    const c = v.ctx, { w, h: ht } = v; c.clearRect(0, 0, w, ht); c.textAlign = 'center'; c.textBaseline = 'middle';
    const rowH = 27, top = 6, bar = top + rowH * 2 + 13, act = bar + 26;
    // letters
    for (const l of LETTERS) { const st = letterRows.get(l), cx = X(f(l.y)) + st.dx, on = l === active, y = top + st.r * rowH + 11, col = hue(lcol(l)); if (cx < -60 || cx > w + 60) continue; const name = ctx.short(l.b); c.font = `700 ${12.5 * P.ts}px ${P.ui}`; const tw = c.measureText(name).width + 33; l.box = [cx - tw / 2, y - 11, cx + tw / 2, y + 11]; const nx = X(f(l.y)); c.strokeStyle = hue(lcol(l), 0.45); c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, y + 11); c.lineTo(nx, bar); c.stroke(); roundRect(c, cx - tw / 2, y - 11, tw, 22, 8); c.fillStyle = on ? col : P.card; c.fill(); c.strokeStyle = col; c.lineWidth = 1.6; if (l.q) c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]); const ic = on ? P.on : hue(lcol(l), 1, P.dark ? 8 : -8); c.strokeStyle = ic; c.lineWidth = 1.5; const ex = cx - tw / 2 + 9; c.beginPath(); c.roundRect(ex, y - 4.5, 13, 9.5, 2); c.moveTo(ex + 1, y - 3); c.lineTo(ex + 6.5, y + 1); c.lineTo(ex + 12, y - 3); c.stroke(); c.fillStyle = on ? P.on : P.ink; c.fillText(name, cx + 9, y + 0.5); }
    // journeys
    roundRect(c, X(0), bar - 3, W, 6, 3); c.fillStyle = P.line; c.fill();
    for (const q of trips) { const a = X(f(q.y0)), b = X(f(q.y1)); if (b < 0 || a > w) continue; roundRect(c, a, bar - 8, b - a, 16, 8); c.fillStyle = hue(q.j.hue); c.fill(); c.font = `700 ${11 * P.ts}px ${P.ui}`; const tw = c.measureText(q.j.name).width; const n = clamp((a + b) / 2, Math.max(a, 0) + tw / 2 + 9, Math.min(b, w) - tw / 2 - 9); if (Math.min(b, w) - Math.max(a, 0) > tw + 16) { c.fillStyle = P.on; c.fillText(q.j.name, n, bar + 0.5); } }
    // Acts
    c.font = `600 ${11.5 * P.ts}px ${P.ui}`; for (const [ch, a, b] of ACTS) { const p0 = X(a), p1 = X(b); if (p1 < 0 || p0 > w || p1 - p0 < 5) continue; const rd = ctx.read('Act', ch), here = x >= a && x < b; roundRect(c, p0 + 1.5, act, p1 - p0 - 3, 25, 6); c.fillStyle = hue(22, rd ? 0.85 : here ? 0.4 : 0.17); c.fill(); if (p1 - p0 > 16) { c.fillStyle = rd ? P.on : P.ink; c.fillText(p1 - p0 > 50 ? `Acts ${ch}` : ch, clamp((p0 + p1) / 2, Math.min(p1 - 20, 22), Math.max(p0 + 20, w - 22)), act + 13); } }
    // the marker stays in the middle; time moves under it
    c.fillStyle = P.ink; c.fillRect(w / 2 - 1, bar - 13, 2, act + 27 - bar + 13); c.beginPath(); c.arc(w / 2, bar - 13, 4.5, 0, 7); c.fill();
  }
  gestures(cv, { wheelX: true, down: () => { stop(); fly?.(); fly = null; }, pan: (dx) => { const o = x; set(x - dx / W, true); return o !== x || !dx; }, tap: (px, py) => {
    const l = LETTERS.find((q) => q.box && px > q.box[0] - 4 && px < q.box[2] + 4 && py > q.box[1] - 4 && py < q.box[3] + 5); if (l) { if (l === active) ctx.sheets.letter(l); else glide(f(l.y)); return; }
    if (py > 90) { const a = ACTS.find(([, p, q]) => px >= X(p) && px < X(q)); if (a) { ctx.openChapter('Act', a[0]); return; } } glide(x + (px - v.w / 2) / W); } });
  function glide(to) { fly?.(); const a = x; fly = tween(clamp(Math.abs(to - a) * 5000, 350, 1400), (q) => set(lerp(a, to, q), true), () => { fly = null; }); }
  function stop() { playing = false; playB.innerHTML = ICON.play; }
  playB.onclick = () => { if (playing) stop(); else { if (x > 0.995) set(0); playing = true; free = false; playB.innerHTML = ICON.pause; poke(); } };
  readB.onclick = () => { stop(); if (active) ctx.sheets.letter(active); else if (ref) ctx.peek(ref); };
  const off = onTick((dt) => {
    if (!host.classList.contains('on') || !ctx.visible()) return false; let more = false;
    if (playing) { set(x + dt / 62000 * (active ? 0.45 : 1), true); if (x >= 1) stop(); more = true; }
    if (active) { arcT = Math.min(1, arcT + dt / 1500); map.set({ arcs: [{ from: PLACES[active.from], to: PLACES[active.to], t: calm() ? 0.5 : 0.5 - Math.cos(arcT * Math.PI) / 2, a: Math.min(1, arcT * 5), col: hue(lcol(active)) }] }); if (arcT < 1) more = true; } else if (map.scene.arcs?.length) map.set({ arcs: [] });
    if (steer > 0 && !free && map.v.w) { steer -= dt; more = true; if (active) { const a = PLACES[active.from], b = PLACES[active.to], c = map.boxCam([Math.min(a.x, b.x), Math.min(a.y, b.y) - 20, Math.max(a.x, b.x), Math.max(a.y, b.y)], 5); map.follow(c.x - (map.pad.r - map.pad.l) / 2 / c.z, c.y - (map.pad.b - map.pad.t) / 2 / c.z, c.z, dt); } else if (set.r) { const [a, b] = pointAt(set.r, routeAtYear(set.r, set.y)), z = clamp(map.boxCam(set.r.box, 5).z * 1.5, 0.9, 5); map.follow(a, b, z, dt); } else { const c = map.boxCam([PLACES.Rome.x, PLACES.Philippi.y - 20, PLACES.Jerusalem.x, PLACES.Jerusalem.y], 3); map.follow((PLACES.Rome.x + PLACES.Jerusalem.x) / 2, 370, c.z, dt); } }
    if (dirty) { dirty = false; draw(); } return more;
  });
  return { show(opt) { v.size(); map.v.size(); map.pad.b = dock.offsetHeight + 22; const to = opt?.y ? f(opt.y) : x; free = false; set(to); if (!host.dataset.in) { host.dataset.in = '1'; map.cam = { ...map.boxCam([250, 230, 620, 460]) }; } dirty = true; poke(); }, hide: stop, theme() { key = null; update(); map.dirty = dirty = true; poke(); }, set, f, map, destroy() { off(); map.destroy(); v.off(); } };
}
