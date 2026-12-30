// The moving picture of the End times page. A scene (endtimes-scenes.js) only lists what stands where: animals, coins, horns, arrows,
// lands. This file draws it and carries everything smoothly from one step to the next. The picture is 400 by 300, fitted into its box.
import { LAND, LAKES, RIVERS, LANDS, W0, MN } from './endgeo.js';
import { REGIONS, HILLS } from './endtimes-scenes.js';
import { SHAPE } from './beastshapes.js';
import { SHAPES } from './revanim-shapes.js';
import { MORE } from './endtimes-shapes.js';
import { PAINT } from './endtimes-paint.js';
import { P, calm, clamp, lerp, ease, easeOut, fit, roundRect } from './fx.js';

const METAL = { gold: ['#ffe9a8', '#dda63a', '#7d5212', '#3a2a10'], silver: ['#ffffff', '#b4bec9', '#5a6673', '#232c36'], bronze: ['#ffd3a1', '#c57f3f', '#6b3a15', '#35200f'], iron: ['#d6dde6', '#79848f', '#333b44', '#1c2128'], clay: ['#efc2a4', '#b46c46', '#5f3520', '#2c1c17'], red: ['#ffb59c', '#c93d2e', '#5e120f', '#30100f'], white: ['#ffffff', '#e2dccb', '#9b927c', '#2b2a26'], green: ['#e4f5cf', '#7fae72', '#2f5a3a', '#13261b'], blue: ['#d3ecff', '#5b9bd0', '#23496b', '#13263a'], dark: ['#5b4a52', '#33262c', '#160f13', '#0c080a'], violet: ['#ecd6ff', '#9a6bc9', '#432566', '#1d1130'] };
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const merc = (la) => Math.log(Math.tan(Math.PI / 4 + (la * DEG) / 2)) / DEG;
const X = (lo) => (lo - W0) * 10, Y = (la) => (MN - merc(la)) * 10;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, s, a = 1) => (0.5 - 0.5 * Math.cos((t * TAU) / s)) * a;
const paths = {};
const shape = (k) => (paths[k] ||= new Path2D(SHAPE[k] || MORE[k] || SHAPES[k]));
function rings(list, close = true) { const p = new Path2D(); for (const r of list) { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; if (i) p.lineTo(x / 10, y / 10); else p.moveTo(x / 10, y / 10); } if (close) p.closePath(); } return p; }
let geo = null;
const geoOf = () => (geo ||= { land: rings(LAND), lakes: rings(LAKES), rivers: rings(RIVERS, false), lands: Object.fromEntries(Object.entries(LANDS).map(([k, v]) => [k, rings(v)])), regs: Object.fromEntries(Object.entries(REGIONS).map(([k, v]) => { const p = new Path2D(); v.forEach(([lo, la], i) => (i ? p.lineTo(X(lo), Y(la)) : p.moveTo(X(lo), Y(la)))); p.closePath(); return [k, p]; })) });

// an old kingdom as a soft wash of colour: nobody knows its borders to the mile, so it fades out instead of ending in a line
const washes = {};
function soft(k, col) {
  const id = k + col; if (id in washes) return washes[id]; const v = REGIONS[k], n = v ? null : LANDS[k]; if (!v && !n) return (washes[id] = null);
  const xs = v ? v.map((p) => X(p[0])) : [], ys = v ? v.map((p) => Y(p[1])) : []; for (const o of n || []) { let x = 0, y = 0; for (let i = 0; i < o.length; i += 2) { x += o[i]; y += o[i + 1]; xs.push(x / 10); ys.push(y / 10); } }
  const x0 = Math.min(...xs), y0 = Math.min(...ys), bw = Math.max(...xs) - x0, bh = Math.max(...ys) - y0, f = clamp(Math.min(bw, bh) * 0.16, 1.5, 16), pad = f * 2, z = Math.min(4, 420 / Math.max(bw, bh)), cv = document.createElement('canvas'); cv.width = Math.ceil((bw + pad * 2) * z); cv.height = Math.ceil((bh + pad * 2) * z);
  const c = cv.getContext('2d'), far = cv.width + 50; c.shadowColor = col; c.shadowBlur = f * 1.5 * z; c.shadowOffsetX = far; c.fillStyle = col; c.beginPath(); // only the shadow lands on the canvas, so every edge is a fade
  if (n) { c.setTransform(z, 0, 0, z, (pad - x0) * z - far, (pad - y0) * z); c.fill(geoOf().lands[k]); return (washes[id] = { cv, x: x0 - pad, y: y0 - pad, w: bw + pad * 2, h: bh + pad * 2 }); }
  const q = v.map((_, i) => [(xs[i] - x0 + pad) * z - far, (ys[i] - y0 + pad) * z]), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...m(q.at(-1), q[0])); q.forEach((p, i) => c.quadraticCurveTo(...p, ...m(p, q[(i + 1) % q.length]))); c.fill();
  return (washes[id] = { cv, x: x0 - pad, y: y0 - pad, w: bw + pad * 2, h: bh + pad * 2 });
}

// the statue of Daniel 2, in five parts: head, breast, thighs, legs, feet
const STATUE = [
  ['gold', 'M52 46h16v12c-4 4-12 4-16 0z M60 12c12 0 17 9 16 20-1 12-8 20-16 20s-15-8-16-20c-1-11 4-20 16-20z M42 21l3-15 7 8 8-11 8 11 7-8 3 15c-10 4-26 4-36 0z', 'M52 31h5M63 31h5M55 42q5 3 10 0M60 32v5', 34],
  ['silver', 'M47 56h26l20 7c8 3 11 11 12 20l5 58c0 6-9 7-10 1L91 92l-8 30H37l-8-30-9 50c-1 6-10 5-10-1l5-58c1-9 4-17 12-20z', 'M60 62v54M44 78q8 8 16 2 8 6 16-2M46 96h28M47 107h26', 92],
  ['bronze', 'M37 122h46c2 14 6 24 6 40l-3 50H63l-3-34-3 34H34l-3-50c0-16 4-26 6-40z', 'M36 128h48M34 138h52', 166],
  ['iron', 'M36 212h21l-1 82H37c2-22-4-52-1-82zM63 212h21c3 30-3 60-1 82H64z', 'M37 236q10 5 19 0M64 236q10 5 19 0', 252],
  ['iron', 'M36 294h20v18c0 5-5 6-12 6H28c-6 0-6-6-2-9zM64 294h20l10 15c4 3 4 9-2 9H76c-7 0-12-1-12-6z', 'M24 313v5M29.500 313v5M35 313v5M40.500 313v5M46 313v5M72 313v5M77.500 313v5M83 313v5M88.500 313v5M94 313v5', 306, 'M40 300l8 3-3 7-9-2zM30 311l7 1-1 6h-7zM72 299l9 2 1 8-9-1zM83 311l8 0 1 6-8 1zM48 311h6l-1 6h-5z'],
].map(([c, d, l, cy, clay]) => ({ c, d: new Path2D(d), l: new Path2D(l), cy, clay: clay && new Path2D(clay) }));

const BASE = { x: 0, y: 0, x2: 0, y2: 0, lo: 0, la: 0, lo2: 0, la2: 0, s: 40, a: 1, r: 0, p: 1, g: 1, w: 0, h: 0, b: 0, grey: 0, face: 0, crown: 0, fall: 0, n: 0, lk: 1, z: 0, seal: 0, mk: 0, gl: 0, cl: 0, ry: 0, ride: 0, veil: 0, py: 0, pp: 0 };
const ENV = { lid: 1, mouth: 0, red: 0, idol: 0, lamp: 1, dark: 0, thr: 1, town: 0, bolt: 0, gloom: 0, blood: 0, burn: 0, dry: 0, riv: 0, lite: 0, heat: 0, lush: 1, cap: 0 };
const NUM = Object.keys(BASE), ORDER = HILLS.map((h) => h[3]);

export class Stage {
  constructor(canvas, still) {
    this.items = new Map(); this.cam = { lo: 35, la: 34, span: 60 }; this.tw = []; this.bg = { map: 0, night: 1, sea: 0, deep: 0, holy: 0, dawn: 0, heaven: 0, air: 0, storm: 0, under: 0, coast: 0, fire: 0, king: 0, fresh: 0, void: 0 }; this.env = { ...ENV };
    this.t = 0; this.shake = 0; this.beats = []; this.still = still; this.T = 0; this.touched = 0;
    if (canvas) this.st = fit(canvas, () => { this.dirty = true; if (this.still && this.scene) this.draw(); });
  }
  destroy() { this.st?.off(); }

  // ---------- moving from one scene to the next ----------
  num(o, k, to, d, dl) { // carry one number to its new value
    this.tw = this.tw.filter((q) => q.o !== o || q.k !== k); if (d <= 0) { o[k] = to; return; }
    if (o[k] !== to) this.tw.push({ o, k, a: o[k], b: to, t: -dl, d });
  }
  put(items, snap, first) {
    let i = 0;
    for (const [k, v] of Object.entries(items)) {
      let it = this.items.get(k), fresh = !it; const d = snap ? 0 : v.d ?? 1.1, dl = snap ? 0 : v.dl ?? 0;
      if (!it || (v.t && it.t !== v.t) || (v.k && it.k !== v.k && first)) { // new here: it grows in where it stands, or from where the scene says
        if (it) this.items.delete(k);
        it = { ...BASE, ...v, id: k }; const from = { a: 0, ...(v.from || {}) }; if (v.pop !== 0 && !v.from && (v.t === 'ic' || v.t === 'coin' || v.t === 'beast')) from.s = it.s * 0.7;
        for (const q of Object.keys(from)) { const to = it[q]; it[q] = from[q]; this.num(it, q, to, snap ? 0 : q === 'a' ? Math.min(d, 0.7) : d, dl + (snap ? 0 : first ? Math.min(0.5, i * 0.05) : 0)); }
        this.items.set(k, it);
      } else {
        if (first) for (const q of NUM) if (!(q in v) && q !== 'z') this.num(it, q, BASE[q], d, dl);
        if (first) for (const q of ['l', 'sub', 'lp', 'c', 'flip', 'dash', 'nohead', 'k', 'bob', 'o', 'icon', 'look', 'pose', 'mix', 'hold', 'pour', 'air', 'wood', 'white', 'life', 'rows', 'halo', 'lc', 'dark', 'harp', 'veiled', 'jar']) if (!(q in v)) it[q] = undefined;
        for (const [q, x] of Object.entries(v)) { if (NUM.includes(q)) this.num(it, q, x, d, dl); else if (q !== 'from') it[q] = x; }
      }
      it.gone = false; if (first) it.z = v.z ?? i; else if (v.z != null) it.z = v.z; else if (fresh) it.z = 50 + (this.zn = (this.zn || 0) + 1) % 900; i++;
    }
  }
  apply(sc, snap, first) {
    if (sc.cam) { const [lo, la, span] = sc.cam; for (const [k, v] of [['lo', lo], ['la', la], ['span', span]]) this.num(this.cam, k, v, snap ? 0 : sc.camD || 2, 0); }
    if (sc.bg) for (const k of Object.keys(this.bg)) this.num(this.bg, k, k === sc.bg ? 1 : 0, snap ? 0 : 0.8, 0);
    const env = first ? { ...ENV, ...sc.env } : sc.env; if (env) for (const [k, v] of Object.entries(env)) this.num(this.env, k, v, snap ? 0 : 1.2, 0);
    if (first) for (const [k, it] of this.items) if (!(k in sc.items)) { it.gone = true; it.l = it.t === 'ic' || it.t === 'coin' ? undefined : it.l; this.num(it, 'a', 0, snap ? 0 : 0.45, 0); if (snap) this.items.delete(k); }
    if (sc.items) this.put(sc.items, snap, first); if (sc.shake && !snap) this.shake = sc.shake;
  }
  go(sc, snap) { // snap: show how the scene ends, with nothing moving
    const wasMap = this.bg.map > 0.5; this.scene = sc; this.t = 0; this.beats = [...(sc.beats || [])].sort((a, b) => a[0] - b[0]); this.dirty = true;
    if (sc.bg === 'map' && !wasMap && sc.cam) { const [lo, la, span] = sc.cam; Object.assign(this.cam, { lo, la, span: snap ? span : span * 1.12 }); this.tw = this.tw.filter((q) => q.o !== this.cam); }
    this.apply(sc, snap, true);
    if (snap) { for (const [, b] of this.beats) this.apply(b, true, false); this.beats = []; this.t = 99; }
  }
  // the scene is over when every beat has played
  get length() { const b = this.scene?.beats || []; return Math.max(3.2, ...b.map((x) => x[0] + 2.2), this.scene?.hold || 0); }
  tick(dt, now) {
    const s = dt / 1000; this.t += s; this.T += s;
    while (this.beats.length && this.beats[0][0] <= this.t) this.apply(this.beats.shift()[1], false, false);
    for (const q of this.tw) { q.t += s; const u = clamp(q.t / q.d, 0, 1); if (q.t > 0) q.o[q.k] = q.a + (q.b - q.a) * (q.k === 'a' ? u : ease(u)); }
    this.tw = this.tw.filter((q) => q.t < q.d); for (const [k, it] of this.items) if (it.gone && it.a <= 0.005) this.items.delete(k);
    this.shake *= 0.93 ** (dt / 16); if (this.shake < 0.05) this.shake = 0;
    if (this.dirty || !this.rest) { this.draw(); this.dirty = false; }
    const live = this.tw.length || this.beats.length || this.shake; this.rest = !live && (calm() || now - this.touched > 45000); // ambient motion stops by itself after a while
    return !this.rest;
  }
  touch(now = performance.now()) { this.touched = now; this.rest = false; this.dirty = true; }

  // ---------- drawing ----------
  grad(col, dark) { const m = METAL[col]; if (!m) return col; const k = `${col}${dark ? 1 : 0}`; const c = this.c; this.gs ||= new Map(); let g = this.gs.get(k); if (!g) { if (dark) { g = c.createRadialGradient(0, -4, 2, 0, 0, 52); g.addColorStop(0, m[1]); g.addColorStop(0.5, m[3]); g.addColorStop(1, '#0e0f13'); } else { g = c.createLinearGradient(50, 0, 390, 512); g.addColorStop(0, m[0]); g.addColorStop(0.45, m[1]); g.addColorStop(1, m[2]); } this.gs.set(k, g); } return g; }
  glow(x, y, r, col, a = 1) { if (a < 0.01 || r < 1) return; const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; }
  sh(k, x, y, s, col, { r = 0, flip, a = 1, edge } = {}) { // one shape: middle x, middle y, size, colour, turn in degrees
    if (a < 0.01 || s < 0.5) return; const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, y); if (r) c.rotate(r * DEG); c.scale((flip ? -s : s) / 512, s / 512); c.translate(-256, -256);
    if (edge) { c.lineWidth = edge; c.lineJoin = 'round'; c.strokeStyle = 'rgba(14,14,20,.78)'; c.stroke(shape(k)); } c.fillStyle = this.grad(col); c.fill(shape(k)); c.restore();
  }
  horn(x, y, h, w, col, { r = 0, b = 0, crown = 0, face = 0, a = 1 } = {}) {
    if (h < 1 || a < 0.01) return; const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r * DEG); const m = METAL[col] || METAL.white, g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, m[0]); g.addColorStop(0.45, m[1]); g.addColorStop(1, m[2]);
    c.beginPath(); c.moveTo(-w / 2, 0); c.bezierCurveTo(-w * 0.62 - b * 0.42, -h * 0.42, -w * 0.3 - b * 0.1, -h * 0.82, b, -h); c.bezierCurveTo(w * 0.16 + b * 0.16, -h * 0.72, w * 0.36 - b * 0.2, -h * 0.36, w / 2, 0); c.quadraticCurveTo(0, w * 0.22, -w / 2, 0); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(14,14,20,.55)'; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.2)'; for (let i = 1; i < 4; i++) { const u = i * 0.17, q = w * 0.5 * (1 - u * 0.85), cx = b * (u * u - 0.62 * Math.sin(u * 3)) * 0.62; c.beginPath(); c.moveTo(cx - q, -h * u); c.quadraticCurveTo(cx, -h * u + w * 0.16, cx + q, -h * u); c.stroke(); }
    if (face > 0.01) { c.globalAlpha *= face; for (const e of [-1, 1]) { const ex = e * w * 0.15 - b * 0.24; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, -h * 0.36, w * 0.13, w * 0.09, 0, 0, TAU); c.fill(); c.fillStyle = '#1a0c08'; c.beginPath(); c.arc(ex, -h * 0.36, w * 0.055, 0, TAU); c.fill(); } const o = 0.5 + 0.5 * Math.abs(Math.sin(this.T * 5)); c.fillStyle = '#1a0c08'; c.beginPath(); c.ellipse(-b * 0.16, -h * 0.19, w * 0.17, w * 0.11 * o + 0.8, 0, 0, TAU); c.fill(); c.globalAlpha /= face; }
    if (crown > 0.01) this.sh('crown', b, -h - 7, 17 * crown, 'gold', { edge: 26 }); c.restore();
  }
  coin(x, y, s, icon, col, { grey = 0, a = 1, r = 0 } = {}) {
    const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r * DEG); c.scale(s / 100, s / 100); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fillStyle = this.grad(col, true); c.fill(); c.lineWidth = 4; c.strokeStyle = (METAL[col] || METAL.gold)[1]; c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.stroke();
    this.sh(icon, 0, 0, 68, col); if (grey > 0.01) { c.globalAlpha *= grey * 0.72; c.fillStyle = '#23262c'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); } c.restore();
  }
  beast(k, x, y, s) { // the beasts, put together from their parts, in a 200-wide frame
    const c = this.c, T = this.T, q = Math.sin(T * 1.3) * 2.5; c.save(); c.translate(x, y); c.scale(s / 200, s / 200);
    if (k === 'babylon') { this.sh('wing', 72, -24, 122, 'gold', { r: -8 + q, a: 0.85 }); this.sh('wing', -72, -24, 122, 'gold', { flip: true, r: 8 - q, a: 0.85 }); this.sh('lion', 0, 0, 138, 'gold', { edge: 14 }); }
    if (k === 'persia') { this.sh('grizzly', 0, 0, 178, 'silver', { r: -8 + q * 0.5, edge: 12 }); c.strokeStyle = '#f7ecd6'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(53 + i * 8, -8 - i * 3); c.quadraticCurveTo(64 + i * 8, 2 - i * 3, 54 + i * 8, 16 - i * 3); c.stroke(); } }
    if (k === 'greece') { for (const [wx, wy, r, f] of [[-74, -42, 12, 1], [74, -42, -12, 0], [-84, 20, -6, 1], [84, 20, 6, 0]]) this.sh('wing', wx, wy, 92, 'silver', { flip: f, r: r + (f ? -q : q), a: 0.8 }); for (const [cy, cs] of [[-34, 76], [34, 84]]) { this.sh('cat', cs / 2, cy, cs, 'bronze', { edge: 16 }); this.sh('cat', -cs / 2, cy, cs, 'bronze', { flip: true, edge: 16 }); } }
    if (k === 'rome' || k === 'rome10') { for (let i = 0; i < 10; i++) { const t = i / 9 - 0.5; this.horn(-10 + t * 128, -46 + Math.abs(t) * 50, 40, 10, 'white', { r: t * 105, b: 4 }); } this.sh('iron', 6, 6, 148, 'iron', { edge: 12 }); }
    if (k === 'leopard') { // Revelation 13: leopard's body, bear's feet, lion's mouth
      const b = c.createLinearGradient(0, -20, 0, 80); b.addColorStop(0, '#e79a56'); b.addColorStop(1, '#6b3a15'); c.beginPath(); c.moveTo(-58, 78); c.bezierCurveTo(-70, 10, -44, -22, 0, -22); c.bezierCurveTo(44, -22, 70, 10, 58, 78); c.closePath(); c.fillStyle = b; c.fill(); c.strokeStyle = 'rgba(14,14,20,.6)'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = '#4a240c'; c.lineWidth = 3; for (const [px, py] of [[-36, 28], [-18, 44], [4, 34], [24, 46], [38, 26], [-28, 62], [10, 62], [40, 60], [-6, 54]]) { c.beginPath(); c.arc(px, py, 5, 0.4, 5.6); c.stroke(); }
      for (const f of [-1, 1]) { c.fillStyle = this.grad('silver'); c.save(); c.translate(f * 40, 84); c.beginPath(); c.moveTo(-24, 6); c.quadraticCurveTo(-24, -20, 0, -20); c.quadraticCurveTo(24, -20, 24, 6); c.quadraticCurveTo(0, 14, -24, 6); c.fillStyle = '#8e9aa6'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; for (const u of [-14, -5, 5, 14]) { c.beginPath(); c.moveTo(u, 6); c.lineTo(u, 15); c.stroke(); } c.restore(); }
      for (let i = 0; i < 10; i++) { const t = i / 9 - 0.5, a = t * 2; this.horn(Math.sin(a) * 52, -52 - Math.cos(a) * 34, 24, 8, 'white', { r: t * 110, b: 2, crown: 0.62 }); } this.sh('lion', 0, -46, 104, 'gold', { edge: 14 });
    }
    if (k === 'dragon') { this.sh('dragon', 0, 0, 150, 'red', { edge: 12, r: q * 0.6 }); }
    if (k === 'lamb') { this.sh('dragon', 34, -26, 138, 'dark', { a: 0.75 + 0.2 * Math.sin(T * 2) }); this.sh('lamb', -8, 20, 118, 'white', { edge: 14 }); }
    if (k === 'harlot') { for (let i = 0; i < 7; i++) { const t = i / 6 - 0.5; this.sh('dragon', t * 190, 46 - Math.cos(t * 3) * 8, 48, 'red', { flip: t < 0, edge: 14 }); } this.sh('cup', 0, -18, 104, 'gold', { edge: 14 }); }
    c.restore();
  }
  at(it, two) { // where a thing stands, in the 400 by 300 picture
    const lo = two ? it.lo2 : it.lo, la = two ? it.la2 : it.la; if (it.geo) return [200 + (X(lo) - this.cx) * this.mz, 150 + (Y(la) - this.cy) * this.mz]; return two ? [it.x2, it.y2] : [it.x, it.y];
  }

  draw() {
    const { st } = this; if (!st?.w) return; const c = (this.c = st.ctx), W = st.w, Ht = st.h, u = (this.u = Math.min(W / 400, Ht / 300)); if (this.gctx !== c) { this.gctx = c; this.gs = null; }
    const T = this.T, sx = this.shake ? Math.sin(T * 61) * this.shake : 0, sy = this.shake ? Math.cos(T * 53) * this.shake : 0;
    this.L = -(W / u - 400) / 2; this.R = 400 - this.L; this.U = -(Ht / u - 300) / 2; this.B = 300 - this.U;
    const { cam } = this; this.mz = 400 / (cam.span * 10); this.cx = X(cam.lo); this.cy = Y(cam.la);
    c.setTransform(st.d, 0, 0, st.d, 0, 0); c.globalAlpha = 1; c.fillStyle = '#10131f'; c.fillRect(0, 0, W, Ht);
    c.save(); c.scale(u, u); c.translate(-this.L + sx, -this.U + sy);
    const list = [...this.items.values()].sort((a, b) => a.z - b.z), bg = this.bg;
    for (const [k, f] of [['night', this.night], ['dawn', this.dawn], ['sea', this.sea], ['holy', this.holy], ['deep', this.deep], ['map', this.map], ['heaven', this.heaven], ['air', this.air], ['storm', this.storm], ['under', this.under], ['coast', this.coast], ['fire', this.fire], ['king', this.king], ['fresh', this.fresh], ['void', this.void]]) if (bg[k] > 0.01) { c.save(); c.globalAlpha = bg[k]; f.call(this, T, list); c.restore(); }
    this.labels = []; let front = bg.sea > 0.01; if (front) list.sort((a, b) => (b.t === 'beast') - (a.t === 'beast') || a.z - b.z); // a beast rises behind the nearest waves
    for (const it of list) { if (front && it.t !== 'beast') { front = false; this.front(T); } if (it.a > 0.004 && this[`d_${it.t}`]) { c.save(); c.globalAlpha = clamp(it.a, 0, 1); this[`d_${it.t}`](it, T); c.restore(); } } if (front) this.front(T); if (bg.fire > 0.01) this.lakeFront(T);
    if (this.env.red > 0.01) { c.globalAlpha = this.env.red * 0.4; c.fillStyle = '#b01e10'; c.globalCompositeOperation = 'multiply'; c.fillRect(this.L - 9, this.U - 9, this.R - this.L + 18, this.B - this.U + 18); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.restore(); this.tags();
  }

  // ---------- backgrounds ----------
  sky(stops) { const c = this.c, g = c.createLinearGradient(0, this.U, 0, this.B); for (const [q, col] of stops) g.addColorStop(q, col); c.fillStyle = g; c.fillRect(this.L - 9, this.U - 9, this.R - this.L + 18, this.B - this.U + 18); }
  stars(n, y1, a = 1) { const c = this.c, T = this.T; c.fillStyle = '#fff'; const o = c.globalAlpha; for (let i = 0; i < n; i++) { c.globalAlpha = o * a * (0.3 + 0.5 * pulse(T + rnd(i) * 9, 3 + rnd(i + 9) * 4)); const s = 0.5 + rnd(i + 3) * 0.9; c.beginPath(); c.arc(lerp(this.L, this.R, rnd(i + 50)), lerp(this.U, y1, rnd(i + 70)), s, 0, TAU); c.fill(); } c.globalAlpha = o; }
  hills(y, col, k = 1) { const c = this.c; c.fillStyle = col; c.beginPath(); c.moveTo(this.L - 9, this.B + 9); for (let x = this.L - 9; x <= this.R + 12; x += 12) c.lineTo(x, y + Math.sin(x * 0.021 * k + k) * 6 + Math.sin(x * 0.047 * k) * 3); c.lineTo(this.R + 12, this.B + 9); c.fill(); }
  night() { this.sky([[0, '#141a38'], [0.55, '#2b2b57'], [0.85, '#59405f'], [1, '#6d4a55']]); this.stars(60, 210); this.hills(262, '#2a2338', 1); this.hills(278, '#1a1626', 1.7); }
  dawn(T) { this.sky([[0, '#26406f'], [0.45, '#7d7fa8'], [0.75, '#f1b27a'], [1, '#ffd9a0']]); this.glow(200, 236, 190 + pulse(T, 6, 14), '255,226,160', 0.75); this.hills(258, '#7a6a5c', 1); this.hills(276, '#4b4038', 1.7); }
  waves(y, amp, col, sp, T) { const c = this.c; c.fillStyle = col; c.beginPath(); c.moveTo(this.L - 9, this.B + 12); for (let x = this.L - 9; x <= this.R + 12; x += 8) c.lineTo(x, y + Math.sin(x * 0.036 + T * sp) * amp + Math.sin(x * 0.083 - T * sp * 1.4) * amp * 0.4); c.lineTo(this.R + 12, this.B + 12); c.fill(); }
  sea(T) { this.sky([[0, '#131a2b'], [0.5, '#33435c'], [0.8, '#5b7086'], [1, '#2c5f82']]); const c = this.c; c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = lerp(this.L - 90, this.R + 60, (rnd(i) + T * (0.03 + rnd(i + 4) * 0.03) * (i % 2 ? 1 : -1) + 9) % 1), y = lerp(this.U + 12, 170, rnd(i + 20)); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 26, y - 6, x + 40, y + 6, x + 70, y); c.stroke(); } this.waves(196, 6, '#35688c', 0.9, T); }
  front(T) { const c = this.c; c.save(); c.globalAlpha = this.bg.sea; this.waves(232, 6, '#235377', -1.1, T); this.waves(252, 5, '#173f5c', 1.3, T); this.waves(275, 4, '#0f2c43', -1.5, T); c.restore(); }
  holy(T) { // inside the temple: pillars, a floor, a warm light
    const c = this.c, e = this.env; this.sky([[0, '#2a1a12'], [0.5, '#5a3a1d'], [0.8, '#8c6230'], [1, '#3a2412']]); this.glow(200, 140, 190, '255,190,90', 0.55 * e.lamp + 0.08); c.fillStyle = '#c79a53'; c.fillRect(this.L - 9, this.U - 9, this.R - this.L + 18, 26 - this.U); c.fillStyle = '#7d5a2a'; c.fillRect(this.L - 9, 17, this.R - this.L + 18, 4);
    for (let i = -3; i < 10; i++) { const x = 22 + i * 59.300, g = c.createLinearGradient(x - 11, 0, x + 11, 0); if (Math.abs(x - 200) < 70 || x < this.L - 20 || x > this.R + 20) continue; g.addColorStop(0, '#f0cd87'); g.addColorStop(0.5, '#b98a45'); g.addColorStop(1, '#5e411c'); c.fillStyle = g; c.fillRect(x - 10, 26, 20, 208); c.fillStyle = '#e3bb70'; c.fillRect(x - 14, 22, 28, 8); c.fillRect(x - 14, 230, 28, 8); }
    const f = c.createLinearGradient(0, 236, 0, this.B); f.addColorStop(0, '#a87b3e'); f.addColorStop(1, '#3a2412'); c.fillStyle = f; c.fillRect(this.L - 9, 237, this.R - this.L + 18, this.B - 220); if (e.dark > 0.01) { c.globalAlpha *= e.dark * 0.62; c.fillStyle = '#170a0a'; c.fillRect(this.L - 9, this.U - 9, this.R - this.L + 18, this.B - this.U + 18); }
  }
  deep(T) { // cut through: heaven, the air, the land and the sea, and the abyss below
    const c = this.c, e = this.env, L = this.L - 9, R = this.R + 9; this.sky([[0, '#f6dfa0'], [0.1, '#8fb4dc'], [0.3, '#3f6798'], [0.52, '#29456b'], [0.53, '#29456b'], [1, '#0c0a10']]); this.stars(24, 70, 0.6); this.glow(200, this.U, 150, '255,236,180', 0.5);
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const x = lerp(L - 30, R + 30, (i / 9 + T * 0.004) % 1); c.beginPath(); c.ellipse(x, 40 + (i % 3) * 3, 40, 8, 0, 0, TAU); c.fill(); }
    const g = c.createLinearGradient(0, 140, 0, this.B); g.addColorStop(0, '#6b8a4b'); g.addColorStop(0.05, '#5a4630'); g.addColorStop(0.4, '#33251d'); g.addColorStop(1, '#120d10'); c.fillStyle = g; c.beginPath(); c.moveTo(L, 146); c.quadraticCurveTo(90, 136, 190, 146); c.quadraticCurveTo(222, 150, 236, 176); c.quadraticCurveTo(262, 206, 320, 204); c.lineTo(R, 200); c.lineTo(R, this.B + 9); c.lineTo(L, this.B + 9); c.fill();
    // the abyss, its shaft on the land, and its mouth under the sea
    const open = 1 - e.lid; c.fillStyle = '#050307'; c.beginPath(); c.ellipse(250, 266, 132, 34, 0, 0, TAU); c.fill(); this.glow(250, 272, 130, '210,50,20', 0.35 + 0.35 * open + 0.06 * Math.sin(T * 2)); c.beginPath(); c.fillStyle = '#050307'; c.moveTo(136, 146); c.lineTo(162, 146); c.quadraticCurveTo(166, 210, 196, 246); c.lineTo(160, 262); c.quadraticCurveTo(138, 210, 136, 146); c.fill();
    if (open > 0.02) { this.glow(149, 150, 50 * open, '255,110,40', 0.7); } if (e.lid > 0.02) { c.save(); c.globalAlpha *= e.lid; c.fillStyle = '#8a7a64'; roundRect(c, 130, 140, 38, 9, 3); c.fill(); c.strokeStyle = '#3a3128'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
    if (e.mouth > 0.01) { c.save(); c.globalAlpha *= e.mouth; c.fillStyle = '#050307'; c.beginPath(); c.moveTo(288, 200); c.lineTo(318, 200); c.quadraticCurveTo(306, 220, 312, 244); c.lineTo(280, 244); c.quadraticCurveTo(296, 220, 288, 200); c.fill(); this.glow(303, 206, 40, '255,90,40', 0.5); c.restore(); }
    const s = c.createLinearGradient(0, 152, 0, 206); s.addColorStop(0, 'rgba(86,158,196,.86)'); s.addColorStop(1, 'rgba(18,58,92,.82)'); c.fillStyle = s; c.beginPath(); c.moveTo(218, 156); for (let x = 218; x <= R + 8; x += 8) c.lineTo(x, 155 + Math.sin(x * 0.07 + T * 1.6) * 1.8); c.lineTo(R + 8, 199); c.lineTo(320, 204); c.quadraticCurveTo(262, 206, 236, 176); c.quadraticCurveTo(228, 160, 218, 156); c.fill();
  }
  map(T, list) {
    const c = this.c, G = geoOf(), z = this.mz, { L, R, U, B } = this; const g = c.createLinearGradient(0, U, 0, B); g.addColorStop(0, '#2b6283'); g.addColorStop(1, '#1b4560'); c.fillStyle = g; c.fillRect(L - 9, U - 9, R - L + 18, B - U + 18);
    c.save(); c.translate(200, 150); c.scale(z, z); c.translate(-this.cx, -this.cy); c.lineJoin = 'round'; c.strokeStyle = 'rgba(190,232,246,.2)'; c.lineWidth = 7 / z; c.stroke(G.land); c.fillStyle = '#d9c79c'; c.fill(G.land, 'evenodd');
    const base = c.globalAlpha, regs = list.filter((x) => (x.t === 'reg' || x.t === 'land') && x.a > 0.01);
    if (regs.length) { c.save(); c.clip(G.land, 'evenodd'); for (const r of regs) { const q = soft(r.k, r.c); if (q) { c.globalAlpha = base * r.a * 0.78; c.drawImage(q.cv, q.x, q.y, q.w, q.h); } } c.restore(); c.globalAlpha = base; }
    c.strokeStyle = '#8a7446'; c.lineWidth = 1 / z; c.stroke(G.land); c.fillStyle = '#4d8fb0'; c.fill(G.lakes); c.strokeStyle = 'rgba(70,132,166,.85)'; c.lineWidth = 1.2 / z; c.stroke(G.rivers); c.restore();
    const v = c.createRadialGradient(200, 150, 120, 200, 150, 290); v.addColorStop(0, 'rgba(10,16,26,0)'); v.addColorStop(1, 'rgba(10,16,26,.42)'); c.fillStyle = v; c.fillRect(L - 9, U - 9, R - L + 18, B - U + 18);
  }

  // ---------- things ----------
  move(it, T) { let [x, y] = this.at(it), r = it.r; if (calm() || this.still) return [x, y, r]; if (it.bob) y += Math.sin(T * 1.7 + (it.ph || 0)) * 2.4 * it.bob; if (it.run) { const v = this.tw.some((q) => q.o === it && (q.k === 'lo' || q.k === 'x')) ? 1 : 0.12; y -= Math.abs(Math.sin(T * 11)) * 7 * v; r += Math.sin(T * 11) * 6 * v; } return [x, y, r]; }
  tag(it, x, y, half) { if (it.l && it.a > 0.03 && it.lk > 0.03) this.labels.push({ x, y, half, l: it.l, sub: it.sub, p: it.lp || 'b', c: it.dot, a: it.a * it.lk, big: it.big }); }
  d_ic(it, T) { const [x, y, r] = this.move(it, T); if (it.halo) this.glow(x, y, it.s * 0.95, it.halo, 0.6 + 0.1 * Math.sin(T * 2)); this.sh(it.k, x, y, it.s, it.c || 'white', { r, flip: it.flip, edge: it.o === 0 ? 0 : it.o || 20 }); if (it.grey > 0.01) this.sh(it.k, x, y, it.s, '#4a4d55', { r, flip: it.flip, a: it.grey }); this.tag(it, x, y, it.s / 2); }
  d_coin(it, T) { const [x, y, r] = this.move(it, T); if (it.halo) this.glow(x, y, it.s * 0.95, it.halo, 0.65 + 0.12 * Math.sin(T * 2.4)); this.coin(x, y + it.fall * 26, it.s, it.k, it.c || 'white', { grey: it.grey, r: r + it.fall * 78 }); if (it.crown > 0.01) this.sh('crown', x, y - it.s * 0.62, it.s * 0.42 * it.crown, 'gold', { edge: 24 }); this.tag(it, x, y, it.s / 2); }
  d_beast(it, T) { const [x, y] = this.move(it, T); if (it.halo) this.glow(x, y, it.s * 0.8, it.halo, 0.5); this.beast(it.k, x, y, it.s); this.tag(it, x, y, it.s * 0.47); }
  d_horn(it) { const [x, y] = this.at(it); if (it.halo) this.glow(x, y - it.h * it.g * 0.5, it.h * it.g * 0.75, it.halo, 0.55); this.horn(x, y, it.h * it.g, it.w || 16, it.c || 'white', { r: it.r, b: it.b, crown: it.crown, face: it.face }); if (it.l) this.tag({ ...it, lp: it.lp || 't' }, x, y - (it.lp === 'b' ? -2 : it.h * it.g + (it.crown > 0.4 ? 10 : 0)), 3); }
  d_arrow(it, T) {
    const [x0, y0] = this.at(it), [x1, y1] = this.at(it, true), c = this.c, p = clamp(it.p, 0, 1); if (p < 0.02) return; const mx = (x0 + x1) / 2 - (y1 - y0) * it.b, my = (y0 + y1) / 2 + (x1 - x0) * it.b, at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1], w = it.w || 6;
    const trace = () => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i <= 24; i++) c.lineTo(...at((p * i) / 24)); }; c.lineCap = 'round'; c.lineJoin = 'round'; if (!it.nohead) { trace(); c.strokeStyle = 'rgba(12,14,22,.5)'; c.lineWidth = w + 3; c.stroke(); } trace(); c.strokeStyle = it.c || '#fff'; c.lineWidth = w; if (it.dash) { c.setLineDash([w * 0.4, w * 2.2]); c.lineDashOffset = -T * 14; } c.stroke(); c.setLineDash([]);
    if (!it.nohead) { const [ax, ay] = at(p), [bx, by] = at(Math.max(0, p - 0.06)), a = Math.atan2(ay - by, ax - bx), q = w * 1.9; c.save(); c.translate(ax, ay); c.rotate(a); c.beginPath(); c.moveTo(q * 1.15, 0); c.lineTo(-q * 0.55, -q * 0.95); c.lineTo(-q * 0.55, q * 0.95); c.closePath(); c.fillStyle = it.c || '#fff'; c.strokeStyle = 'rgba(12,14,22,.5)'; c.lineWidth = 2; c.stroke(); c.fill(); c.restore(); } if (it.l && p > 0.6) { const [q, w2] = at(it.mid ? 0.5 : 1); this.tag(it, q, w2, 4); }
  }
  d_pin(it, T) { const [x, y] = this.at(it), c = this.c, s = it.s === 40 ? 5 : it.s; if (it.halo) { const q = (T * 0.7) % 1; c.strokeStyle = `rgba(${it.halo},${1 - q})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, s + q * 16, 0, TAU); c.stroke(); } c.fillStyle = it.c || '#b3261e'; c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.stroke(); this.tag(it, x, y, s + 1); }
  d_at(it) { const [x, y] = this.at(it); this.tag({ ...it, lp: it.lp || 'm' }, x, y, 0); } // only a label
  d_txt(it) { const c = this.c, [x, y0] = this.at(it), y = Math.min(y0, this.B - it.s * (0.85 + 1.15 * (String(it.l).split('\n').length - 1))); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${it.wt || 800} ${it.s}px ${P.ui || 'sans-serif'}`; c.lineJoin = 'round'; c.lineWidth = it.s * 0.16; c.strokeStyle = 'rgba(10,12,20,.55)'; String(it.l).split('\n').forEach((s, i) => { c.strokeText(s, x, y + i * it.s * 1.15); c.fillStyle = it.c || '#fff'; c.fillText(s, x, y + i * it.s * 1.15); }); }
  d_bar(it) { const c = this.c, w = it.w * clamp(it.g, 0, 1), h = it.h || 14; if (w < 1) return; roundRect(c, it.x, it.y, w, h, it.rd ?? h / 2.6); c.fillStyle = it.c; c.fill(); if (it.edge) { c.strokeStyle = it.edge; c.lineWidth = 2; c.stroke(); } if (it.txt && it.g > 0.85) { c.fillStyle = it.ink || '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${it.s === 40 ? 13 : it.s}px ${P.ui}`; c.fillText(it.txt, it.x + it.w / 2, it.y + h / 2 + 0.5); } if (it.l) this.tag(it, it.x + it.w / 2, it.y + h / 2, h / 2); }
  d_glow(it, T) { const [x, y] = this.at(it); this.glow(x, y, it.s * (1 + 0.05 * Math.sin(T * 2)), it.c, 0.8); }
  d_ring(it, T) { const [x, y] = this.at(it), c = this.c; for (let i = 0; i < 2; i++) { const q = calm() ? 0.5 : (T * 0.45 + i / 2) % 1; c.globalAlpha = it.a * (1 - q); c.strokeStyle = it.c || '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, it.s * (0.45 + q * 0.6), 0, TAU); c.stroke(); } }
  d_beam(it) { const c = this.c, g = c.createLinearGradient(0, it.y, 0, it.y2); g.addColorStop(0, it.c || 'rgba(255,240,190,.8)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(it.x - it.w * 0.25, it.y); c.lineTo(it.x + it.w * 0.25, it.y); c.lineTo(it.x2 + it.w, it.y2); c.lineTo(it.x2 - it.w, it.y2); c.fill(); }
  d_fire(it, T) { const [x, y] = this.at(it); this.glow(x, y, it.s * 1.1, '255,120,30', 0.55); for (const [k, col, ph] of [[1, '#c92a12', 0], [0.74, '#ff7a1e', 1.7], [0.46, '#ffd24a', 3.1]]) { const f = 1 + 0.08 * Math.sin(T * 9 + ph); this.sh('fire', x + Math.sin(T * 6 + ph) * it.s * 0.02, y + (it.s * (1 - k * f)) / 2, it.s * k * f, col); } this.tag(it, x, y, it.s / 2); }
  d_fires(it, T) { const n = it.n || 7; for (let i = 0; i < n; i++) { const s = it.s * (0.75 + rnd(i) * 0.5); this.d_fire({ ...BASE, x: it.x + ((i + 0.5) / n - 0.5) * it.w, y: it.y - s / 2 + 4, s }, T + i); } }
  d_smoke(it, T) { const c = this.c, [x, y] = this.at(it), n = 12; for (let i = 0; i < n; i++) { const q = calm() ? i / n : (T * 0.16 + i / n) % 1; c.globalAlpha = it.a * 0.5 * Math.sin(q * Math.PI); c.fillStyle = it.c || '#2b2430'; c.beginPath(); c.arc(x + Math.sin(i * 2.4 + T * 0.6) * (6 + q * it.s * 0.35), y - q * it.h, 5 + q * it.s * 0.35, 0, TAU); c.fill(); } }
  d_swarm(it, T) { const c = this.c, n = it.n || 24; for (let i = 0; i < n; i++) { const q = calm() ? rnd(i) : (T * (0.12 + rnd(i) * 0.1) + rnd(i + 5)) % 1, x = it.x + Math.sin(i * 1.9 + T * 1.4) * it.w * q * 0.6 + (rnd(i + 8) - 0.5) * it.w * q, y = it.y - q * it.h; c.globalAlpha = it.a * Math.min(1, 3 * (1 - q)); c.save(); c.translate(x, y); c.rotate(Math.sin(T * 5 + i) * 0.5); c.fillStyle = '#2a1712'; c.beginPath(); c.ellipse(0, 0, 4.5, 1.9, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,214,150,.75)'; c.beginPath(); c.ellipse(-1, -2, 3.8, 1.2, Math.sin(T * 40 + i) * 0.5, 0, TAU); c.fill(); c.restore(); } }
  d_spirit(it, T) { const [x, y] = this.at(it); for (let i = 7; i >= 0; i--) this.glow(x + Math.sin(T * 2.6 + i * 0.7) * i * 1.3, y + i * it.s * 0.13, it.s * (0.62 - i * 0.05), '255,60,40', 0.42 - i * 0.045); this.sh('caesar', x, y, it.s * 0.62, '#ffd9cf', { a: 0.82 }); this.tag(it, x, y, it.s * 0.46); }
  d_army(it, T) { const [x, y] = this.at(it), n = it.n || 9, col = it.c || 'iron', run = it.still ? 0 : 1, rows = it.rows || 3; for (let i = 0; i < n; i++) { const row = i % rows, k = Math.floor(i / rows), m = Math.ceil(n / rows), px = x + ((k + 0.5) / m - 0.5) * it.w + (row - 1) * 5 + (rnd(i) - 0.5) * 4, py = y + (row / Math.max(1, rows - 1) - 0.5) * it.h, bb = calm() || this.still ? 0 : Math.abs(Math.sin(T * 7 + i * 1.3)) * 2.2 * run; this.sh(it.k || 'rider', px, py - bb, it.s, col, { flip: it.flip, edge: 26 }); } this.tag(it, x, y, it.h / 2 + it.s / 2); }
  d_figs(it, T) { const [x, y] = this.at(it), n = Math.round(it.n) || 5; for (let i = 0; i < n; i++) { const px = x + ((i + 0.5) / n - 0.5) * it.w, py = y + (i % 2) * it.s * 0.16; this.sh(it.k || 'person', px, py, it.s, it.c || 'white', { edge: 26, a: 1 }); if (it.crown > 0.01) this.sh('crown', px, py - it.s * 0.62, it.s * 0.4 * it.crown, 'gold', { edge: 30 }); } this.tag(it, x, y, it.s * 0.6); }
  d_stars(it, T) { const c = this.c, n = it.n || 12; for (let i = 0; i < n; i++) { const q = i % 3 === 0 ? it.fall : 0, x = it.x + (rnd(i + 2) - 0.5) * it.w - q * 30, y = it.y + (rnd(i + 30) - 0.5) * it.h, yy = lerp(y, it.y2 - 4, q * q), s = 3.2 + rnd(i) * 2.2; if (q > 0.02 && q < 0.98) { c.strokeStyle = 'rgba(255,232,170,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 14, yy - 30); c.stroke(); } this.glow(x, yy, s * 3.4, '255,230,160', 0.55 * (1 - q * 0.6)); c.fillStyle = q > 0.9 ? '#b9a27a' : '#fff6da'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * TAU - Math.PI / 2 + q * 5, r = j % 2 ? s * 0.42 : s; c.lineTo(x + Math.cos(a) * r, yy + Math.sin(a) * r); } c.fill(); } this.tag(it, it.x, it.y, it.h / 2); }
  d_hail(it, T) { const c = this.c; for (let i = 0; i < 34; i++) { const q = calm() ? rnd(i) : (T * (0.55 + rnd(i) * 0.4) + rnd(i + 7)) % 1, x = lerp(this.L - 20, this.R + 60, rnd(i + 14)) - q * 46, y = lerp(this.U - 30, 268, q), f = i % 3 === 0; c.strokeStyle = f ? 'rgba(255,140,40,.75)' : 'rgba(225,240,255,.55)'; c.lineWidth = f ? 3 : 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y - 24); c.stroke(); c.fillStyle = f ? '#ffd24a' : '#fff'; c.beginPath(); c.arc(x, y, f ? 2.8 : 2.4, 0, TAU); c.fill(); } }
  d_crack(it) { const c = this.c; c.strokeStyle = '#120b10'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 5; const pts = [[0, 0], [14, 16], [4, 34], [22, 52], [12, 74]], k = it.p * (pts.length - 1); c.beginPath(); c.moveTo(it.x, it.y); for (let i = 1; i < pts.length; i++) { const u = clamp(k - i + 1, 0, 1); if (u <= 0) break; c.lineTo(it.x + lerp(pts[i - 1][0], pts[i][0], u) * (it.w || 1), it.y + lerp(pts[i - 1][1], pts[i][1], u) * (it.h || 1)); } c.stroke(); c.strokeStyle = 'rgba(255,120,50,.8)'; c.lineWidth = 1.6; c.stroke(); }
  d_mount(it) { const c = this.c, g = clamp(it.g, 0, 1.6), x = it.x, y = it.y, s = it.s; if (g < 0.02) return; this.glow(x, y - s * g * 0.7, s * g * 1.3, '255,233,168', 0.5); c.save(); c.translate(x, y); c.scale(g, g); const m = c.createLinearGradient(0, -s, 0, 0); m.addColorStop(0, '#e4f5cf'); m.addColorStop(0.5, '#7fae72'); m.addColorStop(1, '#2f5a3a'); c.fillStyle = m; c.beginPath(); for (const [q, r] of [[-1.7, 0], [-1.02, 0.5], [-0.72, 0.36], [0, 1], [0.34, 0.62], [0.6, 0.72], [1.7, 0]]) c.lineTo(q * s, -r * s); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); for (const [q, r] of [[0, 1], [-0.24, 0.79], [-0.1, 0.82], [0, 0.72], [0.1, 0.81], [0.2, 0.78]]) c.lineTo(q * s, -r * s); c.closePath(); c.fill(); c.restore(); this.tag(it, x, y - s * g * 0.4, s * g * 0.4); }
  d_statue(it, T) { // hi: which part is lit (-1 all). fall: it breaks from the feet up
    const c = this.c, k = it.s / 322; it.lit ||= [1, 1, 1, 1, 1]; c.save(); c.translate(it.x, it.y); c.scale(k, k); c.translate(-60, -162);
    STATUE.forEach((q, i) => { const on = it.hi === -1 || it.hi === i || (it.hi === 5 && i >= 3), to = on ? 1 : 0.3; it.lit[i] = this.still || calm() ? to : lerp(it.lit[i], to, 0.09); const f = clamp(it.fall * 1.5 - (4 - i) * 0.12, 0, 1), dy = f * f * (318 - q.cy), dx = (i % 2 ? 1 : -1) * f * (26 + i * 9); c.save(); c.globalAlpha *= (0.25 + 0.75 * it.lit[i]) * (1 - clamp(it.fall - 0.72, 0, 0.28) / 0.28); c.translate(60 + dx, q.cy + dy); c.rotate((i % 2 ? 1 : -1) * f * 1.25); c.scale(1 - f * 0.25, 1 - f * 0.25); c.translate(-60, -q.cy); if (on && it.hi !== -1) this.glow(60, q.cy, 74, '255,226,150', 0.5 * it.lit[i]); const m = METAL[q.c], g = c.createLinearGradient(20, 0, 100, 0); g.addColorStop(0, m[0]); g.addColorStop(0.5, m[1]); g.addColorStop(1, m[2]); c.lineWidth = 2; c.strokeStyle = 'rgba(12,12,18,.6)'; c.stroke(q.d); c.fillStyle = g; c.fill(q.d); if (q.clay) { c.fillStyle = '#c47a52'; c.fill(q.clay); } c.strokeStyle = 'rgba(30,24,20,.45)'; c.lineWidth = 1.6; c.stroke(q.l); c.restore(); });
    c.restore(); if (it.fall > 0.05 && it.fall < 0.98) for (let i = 0; i < 14; i++) { c.globalAlpha = it.a * 0.5 * Math.sin(it.fall * Math.PI); c.fillStyle = '#c9b8a0'; c.beginPath(); c.arc(it.x + (rnd(i) - 0.5) * 150 * it.fall, it.y + it.s * 0.48 - rnd(i + 4) * 60 * it.fall, 5 + rnd(i + 9) * 11, 0, TAU); c.fill(); }
  }
  d_seven(it) { // seven low hills
    const c = this.c; for (let i = 0; i < 7; i++) { const x = it.x + (i / 6 - 0.5) * it.w, h = it.h * (0.8 + rnd(i + 3) * 0.4), g = c.createLinearGradient(0, it.y - h, 0, it.y); g.addColorStop(0, '#b99566'); g.addColorStop(1, '#4b3826'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 40, it.y); c.quadraticCurveTo(x, it.y - h * 2 * it.g, x + 40, it.y); c.fill(); c.strokeStyle = 'rgba(255,226,170,.35)'; c.lineWidth = 1.2; c.stroke(); } }

  d_wash(it) { const [x, y] = this.at(it), c = this.c, g = c.createRadialGradient(x, y, 0, x, y, it.s); g.addColorStop(0, `rgba(${it.c},.62)`); g.addColorStop(0.45, `rgba(${it.c},.4)`); g.addColorStop(1, `rgba(${it.c},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, it.s, 0, TAU); c.fill(); }
  // the city of Rome on its seven hills, seen from across the Tiber; n is how many hills have risen
  temple(x, y, w, col = 0) { const c = this.c, h = w * 0.46; c.fillStyle = '#8f7a5c'; c.fillRect(x - w * 0.56, y - 2, w * 1.12, 3); c.fillStyle = '#5a4a3a'; c.fillRect(x - w / 2, y - h, w, h - 2); c.fillStyle = col ? '#e9dcc0' : '#fbf3e0'; for (let i = 0; i < 6; i++) c.fillRect(x - w / 2 + (i * (w - w * 0.1)) / 5, y - h, w * 0.1, h - 2); c.fillRect(x - w * 0.55, y - h - 2.4, w * 1.1, 3); c.beginPath(); c.moveTo(x - w * 0.58, y - h - 2.4); c.lineTo(x, y - h - w * 0.3); c.lineTo(x + w * 0.58, y - h - 2.4); c.fill(); c.strokeStyle = '#b9643c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - w * 0.58, y - h - 3); c.lineTo(x, y - h - w * 0.31); c.lineTo(x + w * 0.58, y - h - 3); c.stroke(); }
  house(x, y, w, h) { const c = this.c; c.fillStyle = '#e2c79c'; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = '#c0693f'; c.beginPath(); c.moveTo(x - w * 0.6, y - h); c.lineTo(x - w * 0.36, y - h - w * 0.3); c.lineTo(x + w * 0.36, y - h - w * 0.3); c.lineTo(x + w * 0.6, y - h); c.fill(); c.fillStyle = '#5b4330'; for (let i = -1; i < 2; i++) c.fillRect(x + i * w * 0.28 - 0.9, y - h * 0.68, 1.8, h * 0.34); }
  tree(x, y, h) { const c = this.c; c.fillStyle = '#3f5a36'; c.beginPath(); c.ellipse(x, y - h / 2, h * 0.17, h / 2, 0, 0, TAU); c.fill(); }
  arena(x, y, w) { const c = this.c, h = w * 0.42; c.fillStyle = '#d9bf92'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); c.quadraticCurveTo(x, y - h * 0.72, x + w / 2, y - h); c.lineTo(x + w / 2, y); c.quadraticCurveTo(x, y + h * 0.24, x - w / 2, y); c.fill(); c.fillStyle = '#6a5236'; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const u = (i - 4) / 4.7, bow = (1 - u * u) * h * 0.12; roundRect(c, x + u * w * 0.5 - w * 0.032, y - h * 0.3 - r * h * 0.27 + bow, w * 0.064, h * 0.17, w * 0.03); c.fill(); } }
  d_rome(it, T) {
    const c = this.c, [px, py] = this.at(it); c.save(); c.translate(px, py); c.scale(it.s, it.s); c.translate(-200, -200 + (it.geo ? 0 : 0)); if (it.geo) { c.beginPath(); c.ellipse(200, 196, 214, 92, 0, 0, TAU); c.fillStyle = 'rgba(66,48,30,.42)'; c.fill(); } else c.translate(0, -56);
    const mound = (i, x, y, w, h, far, art) => { const g = clamp(it.n - ORDER[i], 0, 1); if (g < 0.01) return; const e = easeOut(g), top = y - h * e, q = c.createLinearGradient(0, top, 0, y); q.addColorStop(0, far ? '#a9ab78' : '#94a35e'); q.addColorStop(0.5, far ? '#9a8a62' : '#7d7a48'); q.addColorStop(1, far ? '#7d6a50' : '#5a4a32'); c.save(); c.globalAlpha *= Math.min(1, g * 2.5); c.fillStyle = q; c.beginPath(); c.moveTo(x - w / 2, y); c.bezierCurveTo(x - w * 0.36, y - h * 0.2 * e, x - w * 0.34, top, x - w * 0.14, top); c.lineTo(x + w * 0.14, top); c.bezierCurveTo(x + w * 0.34, top, x + w * 0.36, y - h * 0.2 * e, x + w / 2, y); c.fill(); c.strokeStyle = 'rgba(255,236,190,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - w * 0.31, y - h * 0.62 * e); c.bezierCurveTo(x - w * 0.27, top + 1, x - w * 0.2, top, x - w * 0.14, top); c.lineTo(x + w * 0.14, top); c.stroke(); const b = clamp((g - 0.45) / 0.55, 0, 1); if (b > 0.01) { c.globalAlpha *= b; c.translate(0, (1 - b) * 8); art(x, top + 1, y); } c.restore(); };
    const base = clamp(it.n * 2, 0, 1); c.save(); c.globalAlpha *= base; const pl = c.createLinearGradient(0, 180, 0, 262); pl.addColorStop(0, '#a58d60'); pl.addColorStop(1, '#6e6138'); c.fillStyle = pl; c.beginPath(); if (it.geo) c.ellipse(200, 210, 200, 44, 0, 0, TAU); else { c.moveTo(this.L - 9, 200); c.quadraticCurveTo(200, 188, this.R + 9, 200); c.lineTo(this.R + 9, 330 + this.B - 300); c.lineTo(this.L - 9, 330 + this.B - 300); } c.fill(); c.restore();
    mound(0, 52, 214, 128, 48, 1, (x, y) => { this.temple(x - 8, y, 26, 1); this.tree(x + 14, y, 13); this.house(x + 24, y + 6, 11, 8); });
    mound(1, 146, 210, 120, 56, 1, (x, y) => { this.house(x - 14, y, 12, 9); this.house(x, y, 13, 12); this.house(x + 15, y + 1, 12, 8); });
    mound(2, 246, 210, 126, 58, 1, (x, y) => { this.tree(x - 20, y + 1, 14); this.house(x - 8, y, 14, 9); this.temple(x + 12, y, 22, 1); });
    mound(3, 346, 214, 126, 48, 1, (x, y) => { this.temple(x + 4, y, 26, 1); this.tree(x - 16, y, 14); this.house(x - 26, y + 6, 11, 8); });
    if (it.n > 6.2) { c.save(); c.globalAlpha *= clamp(it.n - 6.2, 0, 0.8) / 0.8; this.arena(262, 224, 50); c.restore(); }
    mound(4, 84, 252, 134, 56, 0, (x, y) => { this.temple(x, y, 40); this.tree(x - 27, y + 6, 15); this.tree(x + 27, y + 6, 15); });
    mound(5, 200, 254, 142, 62, 0, (x, y) => { this.house(x - 20, y, 17, 14); this.house(x, y, 20, 20); this.house(x + 20, y, 17, 14); this.tree(x - 34, y + 7, 15); this.tree(x + 34, y + 7, 15); });
    mound(6, 316, 252, 134, 52, 0, (x, y) => { this.temple(x - 10, y, 28); this.house(x + 14, y, 14, 10); this.tree(x + 28, y + 6, 15); });
    if (!it.geo) { c.globalAlpha *= base; const w = c.createLinearGradient(0, 258, 0, 330); w.addColorStop(0, '#6fa3b4'); w.addColorStop(1, '#2d5a72'); c.fillStyle = w; c.beginPath(); c.moveTo(this.L - 9, 262); for (let x = this.L - 9; x <= this.R + 12; x += 10) c.lineTo(x, 262 + Math.sin(x * 0.02) * 4 + Math.sin(x * 0.06 + T) * 0.7); c.lineTo(this.R + 12, 380 + this.B - 300); c.lineTo(this.L - 9, 380 + this.B - 300); c.fill(); c.strokeStyle = 'rgba(255,240,205,.4)'; c.lineWidth = 1.4; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = lerp(this.L, this.R, (rnd(i) + T * 0.008) % 1), y = 274 + rnd(i + 7) * 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16 + rnd(i + 2) * 16, y); c.stroke(); } }
    c.restore(); this.tag(it, px, py - 60 * it.s, it.geo ? 6 : 0);
  }
  d_ruler(it, T) { // a man in a purple robe, crowned like a Caesar, speaking from a stand
    const c = this.c, [x, y] = this.at(it); c.save(); c.translate(x, y); c.scale(it.s, it.s); this.glow(0, -30, 74, '255,196,120', 0.35 + 0.05 * Math.sin(T * 2));
    const g = c.createLinearGradient(-52, 0, 52, 0); g.addColorStop(0, '#9a6bc9'); g.addColorStop(0.5, '#6a3f98'); g.addColorStop(1, '#341a52'); c.fillStyle = g; c.strokeStyle = 'rgba(14,14,20,.75)'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, 10); c.bezierCurveTo(-34, 14, -50, 20, -53, 48); c.lineTo(-55, 100); c.lineTo(-44, 124); c.lineTo(44, 124); c.lineTo(55, 100); c.lineTo(53, 48); c.bezierCurveTo(50, 20, 34, 14, 16, 10); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.6; for (const [a, b] of [[-36, -42], [-22, -30], [40, 44]]) { c.beginPath(); c.moveTo(a, 32); c.quadraticCurveTo(a - 3, 66, b, 104); c.stroke(); }
    const q = c.createLinearGradient(-20, 10, 40, 110); q.addColorStop(0, '#ffe9a8'); q.addColorStop(0.5, '#dda63a'); q.addColorStop(1, '#7d5212'); c.fillStyle = q; c.strokeStyle = 'rgba(14,14,20,.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-26, 14); c.quadraticCurveTo(-4, 62, 44, 100); c.lineTo(50, 84); c.quadraticCurveTo(12, 54, -10, 11); c.closePath(); c.fill(); c.stroke();
    this.sh('caesar', 2, -30, 98, 'gold', { edge: 18 });
    const w = c.createLinearGradient(0, 72, 0, 124); w.addColorStop(0, '#8b2a22'); w.addColorStop(1, '#3c100e'); c.fillStyle = w; c.strokeStyle = '#e0a93c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-50, 80); c.lineTo(50, 80); c.lineTo(42, 126); c.lineTo(-42, 126); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e0a93c'; roundRect(c, -55, 73, 110, 9, 3); c.fill(); this.sh('laurel', 0, 104, 28, 'gold', { edge: 0 }); c.restore(); this.tag(it, x, y, 100);
  }
  d_vcoin(it) { // Vespasian's coin: Rome as a woman, sitting on seven hills
    const c = this.c, [x, y] = this.at(it); this.glow(x, y, it.s * 0.8, '255,226,160', 0.4); c.save(); c.translate(x, y); c.scale(it.s / 100, it.s / 100); const g = c.createRadialGradient(-14, -18, 4, 0, 0, 54); g.addColorStop(0, '#f0bd82'); g.addColorStop(0.6, '#b8763a'); g.addColorStop(1, '#6b3a15'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#4a260c'; c.stroke(); c.setLineDash([1.5, 3.2]); c.lineWidth = 2; c.strokeStyle = '#5e3414'; c.beginPath(); c.arc(0, 0, 45, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#ffdcae'; c.strokeStyle = '#5a3010'; c.lineWidth = 1.5; for (const [hx, hy] of [[-13, 12], [0, 8], [13, 12], [-22, 24], [-7, 23], [8, 23], [22, 24]]) { c.beginPath(); c.moveTo(hx - 11, hy + 10); c.quadraticCurveTo(hx, hy - 13, hx + 11, hy + 10); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-9, 4); c.lineTo(-7, -15); c.quadraticCurveTo(0, -20, 6, -14); c.lineTo(8, -4); c.lineTo(20, 0); c.lineTo(19, 16); c.lineTo(12, 16); c.lineTo(11, 7); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -23, 5.6, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, -25); c.quadraticCurveTo(0, -37, 7, -25); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2.2; c.strokeStyle = '#ffdcae'; c.beginPath(); c.moveTo(22, -26); c.lineTo(17, 14); c.stroke(); c.fillStyle = '#4a260c'; c.font = `800 10px ${P.ui}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, lx, ly] of [['R', -31, -18], ['O', -23, -29], ['M', 25, -31], ['A', 34, -18]]) c.fillText(t, lx, ly); c.restore(); this.tag(it, x, y, it.s / 2);
  }

  // ---------- labels: always upright, always the same size, never outside the picture, never on top of each other ----------
  tags() {
    const c = this.c, { st, u } = this, k = clamp(u * 1.02, 0.86, 1.12) * Math.min(P.ts || 1, 1.15), done = []; c.textBaseline = 'middle'; c.textAlign = 'center';
    for (const t of this.labels) {
      const px = 13 * k, f1 = `700 ${px}px ${P.ui || 'sans-serif'}`, f2 = `600 ${px * 0.88}px ${P.ui || 'sans-serif'}`; c.font = f1; let w = c.measureText(t.l).width; if (t.sub) { c.font = f2; w = Math.max(w, c.measureText(t.sub).width); }
      const dot = t.c ? 13 * k : 0, bw = w + 15 * k + dot, bh = (t.sub ? 34 : 21) * k, X0 = (t.x - this.L) * u, Y0 = (t.y - this.U) * u, hf = t.half * u + 3; let x = X0, y = Y0;
      if (t.p === 'b') y += hf + bh / 2; else if (t.p === 't') y -= hf + bh / 2; else if (t.p === 'l') x -= hf + bw / 2 + 2; else if (t.p === 'r') x += hf + bw / 2 + 2;
      x = clamp(x, bw / 2 + 5, st.w - bw / 2 - 5); y = clamp(y, bh / 2 + 5, st.h - bh / 2 - 5);
      const hit = (yy) => done.find((d) => Math.abs(d.x - x) < (d.w + bw) / 2 + 2 && Math.abs(d.y - yy) < (d.h + bh) / 2 + 2); let y1 = y;
      for (let i = 0, d; i < 6 && (d = hit(y1)); i++) y1 = (t.p === 't' ? d.y - (d.h + bh) / 2 - 3 : d.y + (d.h + bh) / 2 + 3); if (y1 > st.h - bh / 2 - 4 || y1 < bh / 2 + 4) { y1 = y; for (let i = 0, d; i < 6 && (d = hit(y1)); i++) y1 = d.y + (t.p === 't' ? 1 : -1) * ((d.h + bh) / 2 + 3); } y = clamp(y1, bh / 2 + 4, st.h - bh / 2 - 4);
      done.push({ x, y, w: bw, h: bh, l: t.l }); c.globalAlpha = clamp(t.a, 0, 1); roundRect(c, x - bw / 2, y - bh / 2, bw, bh, 9 * k); c.fillStyle = 'rgba(11,15,24,.8)'; c.fill(); if (t.c) { c.fillStyle = t.c; c.beginPath(); c.arc(x - bw / 2 + 11 * k, y, 4.2 * k, 0, TAU); c.fill(); }
      c.fillStyle = '#fff'; c.font = f1; c.fillText(t.l, x + dot / 2, y + (t.sub ? -7.500 * k : 0.5)); if (t.sub) { c.font = f2; c.fillStyle = '#e9d9b0'; c.fillText(t.sub, x + dot / 2, y + 8 * k); }
    }
    c.globalAlpha = 1; this.placed = done;
  }
}
Object.assign(Stage.prototype, PAINT);
