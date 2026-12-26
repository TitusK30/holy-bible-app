// The map itself: drawn on a canvas from bundled outlines and a baked relief, so it works offline and zooms smoothly.
import { LAND, LAKES, RIVERS, RELIEF, H, W0, K, MN } from './geo.js';
import { PLACES, JOURNEYS, REALMS } from './data.js';
import { P, hue, clamp, lerp, ease, fit, gestures, onTick, poke, calm } from './fx.js';

export const WX = (lo) => (lo - W0) * K;
export const invLL = (x, y) => [(Math.atan(Math.sinh(((MN - y / K) * Math.PI) / 180)) * 180) / Math.PI, x / K + W0];
export const miles = ([a, b], [c, d]) => { const q = Math.PI / 180, s = Math.sin(((c - a) * q) / 2) ** 2 + Math.cos(a * q) * Math.cos(c * q) * Math.sin(((d - b) * q) / 2) ** 2; return 7918 * Math.asin(Math.sqrt(s)); };
export const WY = (la) => (MN - (Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360)) * 180) / Math.PI) * K;
for (const p of Object.values(PLACES)) { p.x = WX(p.lo); p.y = WY(p.la); }
export const placeList = Object.values(PLACES).filter((p) => p.refs.length);

function path(list, close) {
  const o = new Path2D();
  for (const a of list) { let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; if (i) o.lineTo(x / 20, y / 20); else o.moveTo(x / 20, y / 20); } if (close) o.closePath(); }
  return o;
}
const land = path(LAND, true), lakes = path(LAKES, true), rivers = path(RIVERS, false);
for (const r of REALMS) {
  // smooth outline through the corner points
  const q = r.pts.map(([la, lo]) => [WX(lo), WY(la)]), o = new Path2D(), n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  o.moveTo(...m(q[n - 1], q[0])); q.forEach((c, i) => o.quadraticCurveTo(...c, ...m(c, q[(i + 1) % n]))); o.closePath(); r.path = o;
  // the label sits in the middle, nudged onto the kingdom's own heartland
  const c = { assyria: [36.0, 42.0], babylon: [32.6, 43.0], persia: [32.0, 51.0], greece: [36.5, 33.5], rome: [40.4, 16.8], kingdom: [32.6, 36.6], israel: [32.45, 35.35], judah: [31.25, 34.95] }[r.id];
  r.cx = WX(c[1]); r.cy = WY(c[0]);
}

// The relief is stored as a grey picture (128 = flat) and turned into soft light and shadow once.
const relief = {};
function loadRelief(k) {
  if (relief[k]) return relief[k];
  const im = new Image(), st = (relief[k] = { cv: null });
  im.onload = () => setTimeout(() => {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const v = a[i] - 128; a[i] = a[i + 1] = a[i + 2] = v > 0 ? 255 : 0; a[i + 3] = Math.abs(v) < 4 ? 0 : Math.min(255, Math.abs(v) * (v > 0 ? 1.0 : 1.25)); }
    x.putImageData(d, 0, 0); st.cv = c; poke();
  }, 30);
  im.src = `${import.meta.env.BASE_URL}story/relief-${k}.webp`;
  return st;
}

// ---------- Routes: smooth curves through the stops ----------
export function buildRoute(j) {
  const pts = j.pts.map((p) => { if (p.via) return { x: WX(p.via[1]), y: WY(p.via[0]) }; const q = PLACES[p.pl]; return { x: q.x, y: q.y, stop: p }; });
  const s = [], stops = []; let len = 0;
  pts.forEach((b, i) => {
    if (i) {
      const a = pts[i - 1], z = pts[i - 2] || a, c = pts[i + 1] || b, d = Math.hypot(b.x - a.x, b.y - a.y), n = clamp(Math.round(d / 2.2), 5, 40);
      const lim = (vx, vy) => { const m = Math.hypot(vx, vy) || 1, k = Math.min(1, (d * 0.42) / m); return [vx * k, vy * k]; };
      const [ax, ay] = lim((b.x - z.x) / 6, (b.y - z.y) / 6), [bx, by] = lim((c.x - a.x) / 6, (c.y - a.y) / 6);
      for (let t = 1; t <= n; t++) {
        const u = t / n, v = 1 - u, x = v * v * v * a.x + 3 * v * v * u * (a.x + ax) + 3 * v * u * u * (b.x - bx) + u * u * u * b.x, y = v * v * v * a.y + 3 * v * v * u * (a.y + ay) + 3 * v * u * u * (b.y - by) + u * u * u * b.y;
        const l = s[s.length - 1]; len += Math.hypot(x - l[0], y - l[1]); s.push([x, y, len]);
      }
    } else s.push([b.x, b.y, 0]);
    if (b.stop) stops.push({ ...b.stop, yr: b.stop.y, x: b.x, y: b.y, l: len, idx: s.length - 1 });
  });
  // playing time: move between stops (longer roads take longer, but not in proportion), pause where something happens
  let T = 0; stops.forEach((p, i) => { if (i) T += 420 + Math.sqrt(p.l - stops[i - 1].l) * 150; p.t0 = T; T += p.t ? 1150 : 0; p.t1 = T; });
  const xs = s.map((p) => p[0]), ys = s.map((p) => p[1]);
  let mi = 0, pm = null; s.forEach((q, i) => { const ll = invLL(q[0], q[1]); if (i) mi += miles(pm, ll); pm = ll; q.push(mi); }); stops.forEach((p) => { p.mi = s[p.idx][3]; });
  return { j, s, len, stops, T, mi, marks: stops.filter((p) => p.t), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], y0: stops[0].yr, y1: stops[stops.length - 1].yr };
}
export const ROUTES = Object.fromEntries(JOURNEYS.map((j) => [j.id, buildRoute(j)]));
// u (0..1 of the playing time) -> how far along, and the stop we are at or have last passed
export function routeAt(r, u) {
  const t = u * r.T, st = r.stops; let i = 0; while (i < st.length - 1 && t >= st[i + 1].t0) i++;
  const a = st[i], b = st[i + 1]; const l = !b || t <= a.t1 ? a.l : lerp(a.l, b.l, ease(clamp((t - a.t1) / (b.t0 - a.t1), 0, 1)));
  return { l, i, at: t <= a.t1 };
}
export function routeAtYear(r, y) {
  const st = r.stops; if (y <= r.y0) return 0; if (y >= r.y1) return r.len;
  let i = 0; while (i < st.length - 2 && y >= st[i + 1].yr) i++;
  const a = st[i], b = st[i + 1]; return lerp(a.l, b.l, b.yr > a.yr ? clamp((y - a.yr) / (b.yr - a.yr), 0, 1) : 1);
}
export function pointAt(r, l) {
  const s = r.s; let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m][2] <= l) a = m; else b = m; }
  const f = clamp((l - s[a][2]) / (s[b][2] - s[a][2] || 1), 0, 1); return [lerp(s[a][0], s[b][0], f), lerp(s[a][1], s[b][1], f), a, lerp(s[a][3], s[b][3], f)];
}

const MINZ = [0, 0, 2.1, 3.6, 7, 12];
export class StoryMap {
  // scene: what to show. { routes: [{ r, l, a (opacity), dot }], realms: {id: opacity}, focus: place, names: Set|null }
  constructor(canvas, opt = {}) {
    this.cv = canvas; this.opt = opt; this.cam = { x: 560, y: 380, z: 1.2 }; this.scene = { routes: [], realms: {}, names: null }; this.la = new Map(); this.pulse = 0;
    this.pad = opt.pad || { t: 20, r: 20, b: 20, l: 20 };
    this.v = fit(canvas, () => { this.dirty = true; if (!this.sized) { this.sized = true; this.home?.(); } });
    loadRelief('far'); if (!opt.mini) loadRelief('near');
    this.dirty = true;
    if (!opt.mini) {
      this.g = gestures(canvas, {
        down: () => { this.fly = null; opt.onGrab?.(); },
        pan: (dx, dy) => { const c = this.cam; c.x -= dx / c.z; c.y -= dy / c.z; this.bound(); this.dirty = true; },
        pinch: (k, x, y) => this.zoomAt(k, x, y),
        dbl: (x, y) => { const [wx, wy] = this.toWorld(x, y); this.flyTo({ x: wx, y: wy, z: this.cam.z * 2.2 }, 520); },
        tap: (x, y) => { const p = this.hit(x, y); opt.onTap?.(p, x, y); },
        hold: (x, y) => { const p = this.hit(x, y, 44); if (!p) return false; this.held = p; this.dirty = true; opt.onHold?.(p, ...this.toScreen(p.x, p.y)); return true; },
        holdMove: (x, y) => { const p = this.hit(x, y, 44); if (p && p !== this.held) { this.held = p; this.dirty = true; opt.onHold?.(p, ...this.toScreen(p.x, p.y)); poke(); } },
        holdEnd: () => { this.held = null; this.dirty = true; opt.onHoldEnd?.(); poke(); },
      });
    }
    this.off = onTick((dt, now) => this.tick(dt, now));
  }
  destroy() { this.off(); this.v.off(); }
  set(scene) { Object.assign(this.scene, scene); this.dirty = true; poke(); }
  minZ() { return this.opt.mini ? 0.2 : Math.max(0.5, (this.v.w / 1000) * 1.3, (this.v.h - this.pad.b) / (H - 40)); }
  bound() { const c = this.cam; c.z = clamp(c.z, this.minZ(), 34); const mx = Math.min(480, this.v.w / 2 / c.z), top = this.v.h / 2 / c.z; c.x = clamp(c.x, mx, 1000 - mx); c.y = clamp(c.y, top, Math.max(top, H - top + (this.opt.mini ? 0 : (this.pad.b - 40) / c.z))); }
  zoomAt(k, x, y) { const [wx, wy] = this.toWorld(x, y), c = this.cam; c.z = clamp(c.z * k, this.minZ(), 34); c.x = wx - (x - this.v.w / 2) / c.z; c.y = wy - (y - this.v.h / 2) / c.z; this.bound(); this.dirty = true; poke(); }
  toWorld(x, y) { const c = this.cam; return [c.x + (x - this.v.w / 2) / c.z, c.y + (y - this.v.h / 2) / c.z]; }
  toScreen(x, y) { const c = this.cam; return [(x - c.x) * c.z + this.v.w / 2, (y - c.y) * c.z + this.v.h / 2]; }
  boxCam([x0, y0, x1, y1], maxZ = 9) {
    const p = this.pad, w = Math.max(60, this.v.w - p.l - p.r), ht = Math.max(60, this.v.h - p.t - p.b), z = clamp(Math.min(w / Math.max(4, x1 - x0), ht / Math.max(4, y1 - y0)), this.minZ(), maxZ);
    return { x: (x0 + x1) / 2 + (p.r - p.l) / 2 / z, y: (y0 + y1) / 2 + (p.b - p.t) / 2 / z, z };
  }
  flyTo(to, ms = 900) {
    if (!this.v.w) { this.cam = { ...to }; return; }
    const a = { ...this.cam }, far = Math.hypot(to.x - a.x, to.y - a.y) * Math.min(a.z, to.z) / Math.max(200, this.v.w);
    if (calm()) ms = 1;
    this.fly = { a, b: { ...to }, t: 0, ms: ms * clamp(0.7 + far * 0.35, 0.7, 1.7), dip: clamp(far * 0.22, 0, 0.55) }; poke();
  }
  // steady camera that eases after a moving point
  follow(x, y, z, dt) { if (this.fly) return; const c = this.cam, k = 1 - Math.exp(-dt / 260), p = this.pad; c.z = Math.exp(lerp(Math.log(c.z), Math.log(z), k * 0.7)); c.x = lerp(c.x, x + (p.r - p.l) / 2 / c.z, k); c.y = lerp(c.y, y + (p.b - p.t) / 2 / c.z, k); this.bound(); this.dirty = true; }
  tick(dt, now) {
    if (!this.v.w || !this.cv.isConnected) return false;
    let busy = false;
    if (this.fly) {
      const f = this.fly; f.t = Math.min(1, f.t + dt / f.ms); const e = ease(f.t), dip = 1 - f.dip * Math.sin(Math.PI * e);
      this.cam = { x: lerp(f.a.x, f.b.x, e), y: lerp(f.a.y, f.b.y, e), z: Math.exp(lerp(Math.log(f.a.z), Math.log(f.b.z), e)) * dip }; if (!this.opt.mini) this.bound();
      if (f.t >= 1) this.fly = null; busy = this.dirty = true;
    }
    const s = this.scene, dots = s.routes.some((r) => r.dot && r.a > 0.05) || s.focus;
    if (dots && !calm()) { this.pulse = now; if (!this.dirty && now - (this.lp || 0) > 40) this.dirty = true; busy = true; }
    if (this.fade) { this.dirty = true; busy = true; }
    if (this.dirty) { this.dirty = false; this.lp = now; this.draw(dt); if (this.fade) busy = true; }
    return busy;
  }
  hit(x, y, rad = 30) {
    let best = null, bd = rad;
    for (const p of placeList) { const st = this.la.get(p.n); if (!st || st.a < 0.35) continue; const [sx, sy] = this.toScreen(p.x, p.y); let d = Math.hypot(sx - x, sy - y); if (st.box && x > st.box[0] - 5 && x < st.box[2] + 5 && y > st.box[1] - 7 && y < st.box[3] + 7) d = Math.min(d, 6); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  // Two eras side by side: the same map drawn twice with a clip at the divider
  draw(dt) {
    const c = this.v.ctx, { w, h: ht } = this.v, sp = this.scene.split;
    this.fade = false;
    if (!sp) { this.paint(c, this.scene, dt, 'la'); return; }
    this.lb ||= new Map(); const x = sp.x * w;
    c.save(); c.beginPath(); c.rect(0, 0, x, ht); c.clip(); this.paint(c, sp.a, dt, 'la', 0, x); c.restore();
    c.save(); c.beginPath(); c.rect(x, 0, w - x, ht); c.clip(); this.paint(c, sp.b, dt, 'lb', x, w); c.restore();
  }
  paint(c, s, dt, key, cx0 = 0, cx1 = 1e9) {
    const { w, h: ht, d } = this.v, cam = this.cam, z = cam.z, ox = w / 2 - cam.x * z, oy = ht / 2 - cam.y * z, mini = this.opt.mini;
    const world = () => c.setTransform(d * z, 0, 0, d * z, d * ox, d * oy), flat = () => c.setTransform(d, 0, 0, d, 0, 0);
    flat(); c.fillStyle = P.sea; c.fillRect(0, 0, w, ht);
    world(); c.fillStyle = P.land; c.fill(land, 'evenodd');
    c.lineJoin = c.lineCap = 'round';
    // kingdoms
    const on = Object.entries(s.realms || {}).filter(([, a]) => a > 0.01);
    for (const [id, a] of on) {
      const r = REALMS.find((q) => q.id === id); c.save(); c.clip(land, 'evenodd');
      c.fillStyle = hue(r.hue, (P.dark ? 0.26 : 0.24) * a); c.fill(r.path); c.strokeStyle = hue(r.hue, 0.5 * a); c.lineWidth = 2 / z; c.setLineDash([5 / z, 5 / z]); c.stroke(r.path); c.setLineDash([]); c.restore();
    }
    c.globalAlpha = P.dark ? 0.55 : P.bright ? 0.42 : 0.62; c.imageSmoothingEnabled = true;
    const near = relief.near?.cv, far = relief.far?.cv, nf = near ? clamp((z - 1.6) / 1.6, 0, 1) : 0;
    const base = c.globalAlpha;
    if (far) { const [x, y, a, b] = RELIEF.far; if (nf > 0) { const [p, q, e, f] = RELIEF.near; c.save(); c.beginPath(); c.rect(x, y, a, b); c.rect(p, q, e, f); c.clip('evenodd'); c.drawImage(far, x, y, a, b); c.restore(); if (nf < 1) { c.save(); c.beginPath(); c.rect(p, q, e, f); c.clip(); c.globalAlpha = base * (1 - nf); c.drawImage(far, x, y, a, b); c.restore(); } } else c.drawImage(far, x, y, a, b); }
    if (nf > 0) { const [x, y, a, b] = RELIEF.near; c.globalAlpha = base * nf; c.drawImage(near, x, y, a, b); }
    c.globalAlpha = 1;
    c.strokeStyle = P.water; c.lineWidth = clamp(0.7 + z * 0.16, 0.8, 2.4) / z; c.stroke(rivers);
    c.fillStyle = P.sea; c.fill(lakes);
    c.strokeStyle = P.shore; c.lineWidth = (mini ? 0.6 : 0.9) / z; c.stroke(land); c.stroke(lakes);
    // the far edges melt into the page
    const e = 60; flat();
    const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, P.bg); g.addColorStop(1, P.clear); c.fillStyle = g; c.fillRect(rx, ry, rw, rh); };
    const L = ox, T = oy, R = ox + 1000 * z, B = oy + H * z;
    if (T > -e) { c.fillStyle = P.bg; c.fillRect(0, 0, w, Math.max(0, T)); edge(0, T, 0, T + e, 0, T, w, e); }
    if (B < ht + e) { c.fillStyle = P.bg; c.fillRect(0, B, w, Math.max(0, ht - B)); edge(0, B, 0, B - e, 0, B - e, w, e); }
    if (L > -e) { c.fillStyle = P.bg; c.fillRect(0, 0, Math.max(0, L), ht); edge(L, 0, L + e, 0, L, 0, e, ht); }
    if (R < w + e) { c.fillStyle = P.bg; c.fillRect(R, 0, Math.max(0, w - R), ht); edge(R, 0, R - e, 0, R - e, 0, e, ht); }

    // routes
    for (const q of s.routes || []) if (q.a > 0.01) this.route(c, q, world, flat, mini);
    flat();
    if (!mini) this.labels(c, s, dt, key, on, cx0, cx1); else if (s.focus) this.beacon(c, s.focus);
  }
  route(c, { r, l, a, dot }, world, flat, mini) {
    const z = this.cam.z, col = r.j.hue, w = mini ? 2.2 : 4.6; world(); c.globalAlpha = a;
    const line = (to) => { c.beginPath(); c.moveTo(r.s[0][0], r.s[0][1]); const [x, y, i] = pointAt(r, to); for (let k = 1; k <= i; k++) c.lineTo(r.s[k][0], r.s[k][1]); c.lineTo(x, y); return [x, y]; };
    if (l < r.len - 0.01) { line(r.len); c.strokeStyle = hue(col, 0.5); c.lineWidth = (w * 0.5) / z; c.setLineDash([0.1 / z, (w * 1.9) / z]); c.lineWidth = (w * 0.75) / z; c.stroke(); c.setLineDash([]); }
    if (l > 0) { line(l); c.strokeStyle = P.bg; c.lineWidth = (w + 3.6) / z; c.globalAlpha = a * 0.9; c.stroke(); c.globalAlpha = a; c.strokeStyle = hue(col); c.lineWidth = w / z; c.stroke(); }
    flat();
    if (!mini && l > 0) { const gap = 62 / z; c.strokeStyle = P.on; c.lineWidth = 1.7; c.lineJoin = 'round'; for (let q = gap * 0.6; q < l - 10 / z; q += gap) { if (r.marks.some((m) => Math.abs(m.l - q) < 13 / z)) continue; const a0 = pointAt(r, q - 1.5 / z), a1 = pointAt(r, q + 1.5 / z), [x, y] = this.toScreen((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2); if (x < -9 || y < -9 || x > this.v.w + 9 || y > this.v.h + 9) continue; c.save(); c.translate(x, y); c.rotate(Math.atan2(a1[1] - a0[1], a1[0] - a0[0])); c.beginPath(); c.arc(0, 0, 6.5, 0, 7); c.fillStyle = hue(col); c.fill(); c.beginPath(); c.moveTo(-1.6, -3); c.lineTo(1.8, 0); c.lineTo(-1.6, 3); c.stroke(); c.restore(); } }
    if (!mini) for (const p of r.stops) if (p.t) { const [x, y] = this.toScreen(p.x, p.y), done = p.l <= l + 0.01; c.beginPath(); c.arc(x, y, done ? 4.6 : 3.4, 0, 7); c.fillStyle = done ? hue(col) : P.bg; c.fill(); c.lineWidth = 1.8; c.strokeStyle = done ? P.bg : hue(col); c.stroke(); }
    if (dot) { const [x, y] = this.toScreen(...pointAt(r, l)); this.dotAt(c, x, y, hue(col), mini ? 0.7 : 1, a); }
    c.globalAlpha = 1;
  }
  dotAt(c, x, y, col, k = 1, a = 1) {
    const t = (this.pulse % 1700) / 1700; c.globalAlpha = a * (1 - t) * 0.45; c.fillStyle = col; c.beginPath(); c.arc(x, y, (8 + t * 20) * k, 0, 7); c.fill();
    c.globalAlpha = a; c.beginPath(); c.arc(x, y, 9.5 * k, 0, 7); c.fillStyle = P.card; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 2; c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0; c.beginPath(); c.arc(x, y, 6.2 * k, 0, 7); c.fillStyle = col; c.fill(); c.globalAlpha = 1;
  }
  beacon(c, p) { const [x, y] = this.toScreen(p.x, p.y); this.dotAt(c, x, y, P.accent, 0.85); }
  labels(c, s, dt, key, realms, cx0, cx1) {
    const { w, h: ht } = this.v, z = this.cam.z, m = this[key], used = s.keep ? [s.keep] : [], k = 1 - Math.exp(-dt / 110), names = s.names;
    // kingdom names, wide and quiet
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [id, a] of realms) { const r = REALMS.find((q) => q.id === id), [rx, y] = this.toScreen(r.cx, r.cy); c.font = `600 ${clamp(12 + z * 2.4, 13, 21) * P.ts}px ${P.serif}`; c.letterSpacing = '2px'; const tw = c.measureText(r.n).width / 2, lo = cx0 + tw + 8, hi = Math.min(w, cx1) - tw - 8, x = cx0 || cx1 < w ? clamp(rx, lo, hi) : rx; if (lo > hi || Math.abs(x - rx) > 90 || x < -80 || x > w + 80) continue; c.globalAlpha = 0.85 * a; c.lineWidth = 4; c.strokeStyle = P.land; c.strokeText(r.n, x, y); c.fillStyle = hue(r.hue, 1, P.dark ? 12 : -12); c.fillText(r.n, x, y); used.push([x - tw, y - 11, x + tw, y + 11]); }
    c.letterSpacing = '0px'; c.globalAlpha = 1; c.textAlign = 'left';
    const act = this.held || s.focus;
    const rank = (p) => (p === act ? -2 : names?.has(p.n) ? (s.now === p.n ? -1 : 0) : p.s);
    const list = placeList.filter((p) => p === act || (names ? names.has(p.n) || (s.also && p.s === 1) : z >= MINZ[p.s])).sort((a, b) => rank(a) - rank(b));
    const want = new Set();
    for (const p of list) {
      const [x, y] = this.toScreen(p.x, p.y); if (x < cx0 - 20 || x > Math.min(w, cx1) + 20 || y < -20 || y > ht + 20) continue;
      const big = p === act || s.now === p.n, main = big || names?.has(p.n) || p.s === 1, fs = (big ? 16 : main ? 13.5 : 12) * P.ts;
      const font = `${big ? 700 : main ? 600 : 500} ${fs}px ${P.ui}`; c.font = font; const tw = c.measureText(p.n).width, off = big ? 14 : 8;
      let box = null, spot = null; const prev = m.get(p.n)?.spot;
      const opts = [['r', x + off, y], ['l', x - off - tw, y], ['b', x - tw / 2, y + off + 7], ['t', x - tw / 2, y - off - 7]]; if (prev) opts.sort((a, b) => (b[0] === prev) - (a[0] === prev));
      for (const [n, bx, by] of opts) { const q = [bx - 2, by - fs * 0.62, bx + tw + 2, by + fs * 0.62]; if (q[0] < cx0 + 2 || q[2] > Math.min(w, cx1) - 2) continue; if (!used.some((u) => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1])) { box = q; spot = n; break; } }
      if (!box) { if (rank(p) < 1) used.push([x - 4, y - 4, x + 4, y + 4]); continue; }
      used.push(box, [x - 5, y - 5, x + 5, y + 5]); want.add(p.n);
      const st = m.get(p.n) || { a: 0 }; st.spot = spot; st.box = box; st.bx = box[0] + 2 - x; st.by = box[1] + fs * 0.62 - y; st.font = font; st.main = main; st.big = big; m.set(p.n, st);
    }
    const routeStop = new Set((s.routes || []).flatMap((q) => (q.a > 0.3 ? q.r.stops.filter((t) => t.t).map((t) => t.pl) : [])));
    for (const [n, st] of m) {
      const to = want.has(n) ? 1 : 0; st.a = Math.abs(to - st.a) < 0.02 ? to : lerp(st.a, to, k); if (st.a !== to) this.fade = true; if (!st.a && !to) { m.delete(n); continue; }
      const p = PLACES[n], [x, y] = this.toScreen(p.x, p.y); c.globalAlpha = st.a;
      if (st.big && p === act) this.dotAt(c, x, y, P.accent, 0.9, st.a);
      else if (!routeStop.has(n)) { c.beginPath(); c.arc(x, y, p.s === 1 ? 4 : 3, 0, 7); c.fillStyle = p.q ? P.bg : P.ink; c.fill(); c.lineWidth = 1.5; c.strokeStyle = p.q ? P.ink : P.bg; c.stroke(); }
      c.globalAlpha = st.a; c.font = st.font; c.lineWidth = st.big ? 5 : 3.6; c.strokeStyle = P.land; c.strokeText(n, x + st.bx, y + st.by); c.fillStyle = st.main ? P.ink : P.ink2; c.fillText(n, x + st.bx, y + st.by);
    }
    c.globalAlpha = 1;
  }
}
