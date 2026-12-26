// A drawing you can move and zoom with your fingers (SVG). Used by the temple tour and the Jerusalem map.
// World units are the drawing's own; cam = { x, y, z } with z in pixels per unit. Text keeps its size on the screen (--k).
import { h, clamp, lerp, ease, gestures, onTick, poke, calm } from './fx.js';
const NS = 'http://www.w3.org/2000/svg';
export function zoomer(host, opt) {
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'zm'); host.append(svg);
  const Z = { svg, cam: { x: 0, y: 0, z: 1 }, w: 0, h: 0, pad: { t: 10, r: 10, b: 10, l: 10 }, items: [], box: [0, 0, 100, 100], max: 40 }; let fly = null, dirty = true, sized = false;
  const paint = () => { const c = Z.cam; svg.setAttribute('viewBox', `${c.x - Z.w / 2 / c.z} ${c.y - Z.h / 2 / c.z} ${Z.w / c.z} ${Z.h / c.z}`); svg.style.setProperty('--k', 1 / c.z); const r = c.z / Z.minZ(), l = r > 3.4 ? 3 : r > 1.9 ? 2 : 1; if (svg.dataset.l !== String(l)) svg.dataset.l = l; };
  Z.minZ = () => { const p = Z.pad, [a, b, c, d] = Z.box; return Math.min((Z.w - p.l - p.r) / (c - a), (Z.h - p.t - p.b) / (d - b)) || 1; };
  Z.camFor = ([a, b, c, d], most = Z.max) => { const p = Z.pad, z = clamp(Math.min((Z.w - p.l - p.r) / (c - a), (Z.h - p.t - p.b) / (d - b)), Z.minZ(), most); return { x: (a + c) / 2 + (p.r - p.l) / 2 / z, y: (b + d) / 2 + (p.b - p.t) / 2 / z, z }; };
  const bound = () => { const c = Z.cam, [a, b, e, d] = Z.box, p = Z.pad, m = Z.minZ(); c.z = clamp(c.z, m * 0.8, Z.max); const ax = (lo, hi, size, p0, p1, v) => { const half = size / 2 / c.z, l = lo - p0 / c.z + half, r = hi + p1 / c.z - half; return l > r ? (l + r) / 2 : clamp(v, l, r); }; const slack = 40; c.x = ax(a, e, Z.w, p.l + slack, p.r + slack, c.x); c.y = ax(b, d, Z.h, p.t + slack, p.b + slack, c.y); };
  Z.toWorld = (x, y) => [Z.cam.x + (x - Z.w / 2) / Z.cam.z, Z.cam.y + (y - Z.h / 2) / Z.cam.z];
  Z.flyTo = (box, ms = 900, most) => { const b = Z.camFor(box, most); if (!Z.w || calm() || ms <= 0) { Z.cam = b; dirty = true; poke(); return; } fly = { a: { ...Z.cam }, b, t: 0, ms }; poke(); };
  Z.home = (ms) => Z.flyTo(Z.box, ms);
  const zoomAt = (k, x, y) => { const [wx, wy] = Z.toWorld(x, y), c = Z.cam; c.z = clamp(c.z * k, Z.minZ() * 0.8, Z.max); c.x = wx - (x - Z.w / 2) / c.z; c.y = wy - (y - Z.h / 2) / c.z; bound(); dirty = true; poke(); };
  // the smallest thing under the finger, with a fingertip of slack
  Z.hit = (x, y, slack = 18) => { let best = null, bs = 1e12; const [wx, wy] = Z.toWorld(x, y), s = slack / Z.cam.z; for (const it of Z.items) { const [a, b, c, d] = it.box; if (wx < a - s || wx > c + s || wy < b - s || wy > d + s) continue; const inside = wx >= a && wx <= c && wy >= b && wy <= d, sc = (c - a) * (d - b) + (inside ? 0 : 0.01) + Math.hypot((a + c) / 2 - wx, (b + d) / 2 - wy) * 0.4; if (sc < bs) { bs = sc; best = it; } } return best; };
  gestures(svg, { down: () => { fly = null; opt.onGrab?.(); }, pan: (dx, dy) => { Z.cam.x -= dx / Z.cam.z; Z.cam.y -= dy / Z.cam.z; bound(); dirty = true; }, pinch: zoomAt,
    dbl: (x, y) => { const [wx, wy] = Z.toWorld(x, y), z = Math.min(Z.max, Z.cam.z * 2.1); if (Z.cam.z > Z.minZ() * 5) { Z.home(600); return; } const w = Z.w / z / 2, q = Z.h / z / 2; Z.flyTo([wx - w * 0.8, wy - q * 0.7, wx + w * 0.8, wy + q * 0.7], 480); }, tap: (x, y) => opt.onTap?.(Z.hit(x, y)) });
  const ro = new ResizeObserver(() => { const w = host.clientWidth, ht = host.clientHeight; if (!w || !ht || (w === Z.w && ht === Z.h)) return; Z.w = w; Z.h = ht; if (!sized) { sized = true; opt.onSize?.(); } else bound(); dirty = true; poke(); }); ro.observe(host);
  const off = onTick((dt) => {
    if (!Z.w || !svg.isConnected || !host.offsetParent) return false;
    if (fly) { const f = fly; f.t = Math.min(1, f.t + dt / f.ms); const e = ease(f.t); Z.cam = { x: lerp(f.a.x, f.b.x, e), y: lerp(f.a.y, f.b.y, e), z: Math.exp(lerp(Math.log(f.a.z), Math.log(f.b.z), e)) }; if (f.t >= 1) fly = null; dirty = true; }
    if (dirty) { dirty = false; paint(); } return !!fly;
  });
  Z.set = (inner, box, items) => { svg.innerHTML = inner; Z.box = box; Z.items = items; svg.dataset.l = ''; dirty = true; poke(); };
  Z.touch = () => { dirty = true; poke(); }; Z.off = () => { off(); ro.disconnect(); };
  return Z;
}
// The card at the bottom of a drawing: small line, title, one sentence, and arrows to walk on.
export function dock(ctx, { onTap, onStep }) {
  const el = h('div', 'zd', `<button class="zd-a" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button class="zd-t"><small></small><b></b><span></span></button><button class="zd-a" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`), [a, t, b] = el.children;
  a.onclick = () => onStep(-1); b.onclick = () => onStep(1); t.onclick = () => onTap();
  return { el, set({ kick = '', title, line = '', color, first, last }) { t.children[0].textContent = kick; t.children[1].textContent = title; t.children[2].textContent = line; if (color) el.style.setProperty('--c', color); a.classList.toggle('off', !!first); b.classList.toggle('off', !!last); if (!calm()) t.animate([{ opacity: 0.2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }, tapEl: t };
}
