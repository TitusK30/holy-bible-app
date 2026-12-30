// Shared bits for the Timeline page: theme colours, one animation loop, touch gestures with glide, small widgets.
export const $ = (s, el = document) => el.querySelector(s);
export const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Colours, read from the app's theme ----------
const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function rgb(c) { cv.fillStyle = '#000'; cv.fillStyle = c; cv.clearRect(0, 0, 1, 1); cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`; };
export let P = {};
export function readTheme() {
  const cs = getComputedStyle(document.documentElement), g = (n) => cs.getPropertyValue(n).trim();
  const bg = g('--bg') || '#fff', [r, gg, b] = rgb(bg), dark = (r * 3 + gg * 6 + b) / 10 < 110;
  const bright = document.documentElement.dataset.theme === 'bright';
  P = {
    bg, clear: `rgba(${r},${gg},${b},0)`, bg2: g('--bg-2'), card: g('--card'), ink: g('--ink'), ink2: g('--ink-2'), ink3: g('--ink-3'), line: g('--line'), accent: g('--accent'), gold: g('--gold'),
    ui: g('--ui') || 'sans-serif', serif: bright ? g('--ui') : g('--serif'), dark, bright, ts: +g('--ts') || 1,
    sea: dark ? mix(bg, bright ? '#1c6a96' : '#2d5a78', 0.42) : mix(bg, bright ? '#7fd0f7' : '#8fbccb', 0.5),
    land: dark ? mix(bg, bright ? '#8fb0a0' : '#b39a72', 0.2) : mix(bg, bright ? '#e8d9a8' : '#d9c29a', bright ? 0.5 : 0.42),
    shore: dark ? mix(bg, '#ffffff', 0.3) : mix(bg, bright ? '#c9ad66' : '#8a7350', bright ? 0.75 : 0.5),
    water: dark ? mix(bg, '#5fa8d0', 0.5) : mix(bg, bright ? '#4fbdf2' : '#6fa6ba', 0.75),
    on: dark && !bright ? '#14120e' : '#fff',
  };
  return P;
}
export const hue = (x, a = 1, dl = 0) => {
  const [s, l] = P.bright ? [82, P.dark ? 58 : 50] : P.dark ? [46, 64] : [44, 45];
  const d = x > 40 && x < 75 && !P.dark ? -5 : 0; // yellows need to be a little deeper on light pages
  return `hsla(${x}, ${s}%, ${l + d + dl}%, ${a})`;
};

// ---------- One loop for everything ----------
// A view's tick(dt, now) returns true while it still moves; poke() wakes the loop.
const ticks = new Set(); let raf = 0, last = 0;
function frame(now) {
  const dt = Math.min(50, now - last || 16); last = now; raf = 0;
  let more = false;
  for (const t of [...ticks]) { try { if (t(dt, now)) more = true; } catch (e) { console.error(e); } } // one view's trouble must not freeze the rest
  if (more) raf ||= requestAnimationFrame(frame); else last = 0;
}
export const poke = () => { raf ||= requestAnimationFrame(frame); };
export function onTick(fn) { ticks.add(fn); poke(); return () => ticks.delete(fn); }
export function tween(ms, step, done) {
  if (calm()) ms = Math.min(ms, 1);
  let t = 0, off = null, dead = false;
  const stop = () => { dead = true; off?.(); };
  off = onTick((dt) => { if (dead) return false; t = Math.min(1, t + dt / ms); step(ease(t), t); if (t >= 1) { stop(); done?.(); } return true; });
  return stop;
}

// ---------- Canvas that follows its box ----------
export function fit(canvas, onsize, cap = 3) {
  const st = { w: 0, h: 0, ctx: canvas.getContext('2d') };
  const size = () => {
    const w = canvas.clientWidth, ht = canvas.clientHeight, d = Math.min(cap, devicePixelRatio || 1);
    if (!w || !ht) return;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(ht * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(ht * d); }
    st.w = w; st.h = ht; st.d = d; st.ctx.setTransform(d, 0, 0, d, 0, 0); onsize?.(st); poke();
  };
  const ro = new ResizeObserver(size); ro.observe(canvas); st.size = size; st.off = () => ro.disconnect(); Promise.resolve().then(size); // after the caller has finished setting up
  return st;
}

// ---------- Gestures: drag with glide, pinch, tap, double tap, hold (then slide) ----------
export function gestures(el, on) {
  const pts = new Map(); let mode = null, sx = 0, sy = 0, lx = 0, ly = 0, vx = 0, vy = 0, lt = 0, holdT = 0, tapT = 0, tx = 0, ty = 0, d0 = 0, mx = 0, my = 0, glide = null;
  el.style.touchAction = on.touchAction || 'none';
  const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const stop = () => { glide?.(); glide = null; };
  const pair = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    const moving = !!glide; stop(); on.down?.();
    const [x, y] = at(e); pts.set(e.pointerId, [x, y]); try { el.setPointerCapture(e.pointerId); } catch {}
    clearTimeout(holdT);
    if (pts.size === 1) {
      mode = moving ? 'caught' : 'wait'; sx = lx = x; sy = ly = y; vx = vy = 0; lt = e.timeStamp;
      if (on.hold) holdT = setTimeout(() => { if (mode === 'wait' || mode === 'caught') { if (on.hold(sx, sy) !== false) mode = 'hold'; } }, 340);
    } else if (pts.size === 2 && on.pinch) { if (mode === 'hold') on.holdEnd?.(); mode = 'pinch'; [d0, mx, my] = pair(); }
  });
  el.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const [x, y] = at(e); pts.set(e.pointerId, [x, y]);
    if (mode === 'pinch') { const [d, cx, cy] = pair(); on.pan?.(cx - mx, cy - my, cx, cy); on.pinch(d / d0, cx, cy); d0 = d; mx = cx; my = cy; poke(); return; }
    if (mode === 'hold') { on.holdMove?.(x, y); return; }
    if ((mode === 'wait' || mode === 'caught') && Math.hypot(x - sx, y - sy) > 7) { clearTimeout(holdT); mode = 'pan'; lx = x; ly = y; on.start?.(sx, sy); }
    if (mode === 'pan') {
      const dt = Math.max(1, e.timeStamp - lt), k = Math.min(1, dt / 40); vx = lerp(vx, (x - lx) / dt, k); vy = lerp(vy, (y - ly) / dt, k); lt = e.timeStamp;
      on.pan?.(x - lx, y - ly, x, y); lx = x; ly = y; poke();
    }
  });
  const up = (e) => {
    if (!pts.delete(e.pointerId)) return;
    clearTimeout(holdT);
    if (mode === 'hold') { on.holdEnd?.(e.type === 'pointerup'); mode = null; return; }
    if (mode === 'pinch') { if (pts.size === 1) { [lx, ly] = [...pts.values()][0]; mode = 'pan'; vx = vy = 0; lt = e.timeStamp; } else { mode = null; on.end?.(0, 0); } return; }
    if (mode === 'wait' && e.type === 'pointerup') {
      const now = performance.now();
      if (on.dbl && now - tapT < 280 && Math.hypot(sx - tx, sy - ty) < 30) { tapT = 0; on.dbl(sx, sy); } else { tapT = now; tx = sx; ty = sy; on.tap?.(sx, sy); }
    } else if (mode === 'pan') {
      if (e.timeStamp - lt > 70) vx = vy = 0;
      if (on.glide !== false && Math.hypot(vx, vy) > 0.05 && !calm()) {
        glide = onTick((dt) => { const f = (on.glideK || 0.9972) ** dt; if (on.pan?.(vx * dt, vy * dt, null, null) === false) { vx *= 0.6; vy *= 0.6; } vx *= f; vy *= f; if (Math.hypot(vx, vy) < 0.012) { stop(); on.end?.(0, 0); return false; } return true; });
      } else on.end?.(vx, vy);
    } else if (mode === 'caught') on.end?.(0, 0);
    mode = null;
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { e.preventDefault(); stop(); const [x, y] = at(e); if (on.pinch && (e.ctrlKey || e.metaKey)) on.pinch(Math.exp(-e.deltaY / 200), x, y); else on.pan?.(-(e.deltaX || (on.wheelX ? e.deltaY : 0)), on.wheelX ? 0 : -e.deltaY, x, y); on.end?.(0, 0); poke(); }, { passive: false });
  return { stop };
}

// ---------- The little card that pops up while you hold ----------
let hc = null, hcKey = null;
export function holdCard(host, x, y, { key, title, sub, color, text }) {
  if (!hc) { hc = h('div', 'sy-hold'); }
  if (hc.parentElement !== host) host.append(hc);
  if (key !== hcKey) {
    hcKey = key;
    hc.innerHTML = `<i style="background:${color}"></i><small>${esc(sub || '')}</small><b>${esc(title)}</b><p></p>`;
    Promise.resolve(text?.()).then((t) => { if (hcKey === key && t) { const p = $('p', hc); p.textContent = t; p.classList.add('on'); place(); } });
  }
  const place = () => { const W = host.clientWidth, w = hc.offsetWidth, ht = hc.offsetHeight; const lx = clamp(x - w / 2, 12, W - w - 12), ty = y - ht - 34 < 8 ? Math.min(y + 44, host.clientHeight - ht - 8) : y - ht - 34; hc.style.transform = `translate(${lx}px,${ty}px)`; };
  place(); requestAnimationFrame(() => hc?.classList.add('on'));
}
export function holdHide() { hcKey = null; if (hc) { const e = hc; hc = null; e.classList.remove('on'); setTimeout(() => e.remove(), 220); } }

// ---------- Scrub bar ----------
export function scrubber(onmove, onstart) {
  const el = h('div', 'sy-scrub', '<div class="sc-track"><i class="sc-fill"></i><span class="sc-ticks"></span></div><i class="sc-thumb"></i>');
  el.setAttribute('role', 'slider'); el.setAttribute('aria-label', 'Move through time'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100); el.tabIndex = 0;
  const fill = $('.sc-fill', el), th = $('.sc-thumb', el); let v = 0;
  const api = {
    el, get value() { return v; },
    set(x) { v = clamp(x, 0, 1); fill.style.transform = `scaleX(${v})`; th.style.transform = `translateX(${v * (el.clientWidth - 28)}px)`; el.setAttribute('aria-valuenow', Math.round(v * 100)); },
    ticks(list) { $('.sc-ticks', el).innerHTML = list.map((t) => `<i style="left:${t * 100}%"></i>`).join(''); },
    color(c) { el.style.setProperty('--c', c); },
  };
  const go = (x) => { api.set((x - 14) / (el.clientWidth - 28)); onmove(v); };
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { try { el.setPointerCapture(e.pointerId); } catch {} el.classList.add('drag'); onstart?.(); go(e.clientX - el.getBoundingClientRect().left); });
  el.addEventListener('pointermove', (e) => { if (el.classList.contains('drag')) go(e.clientX - el.getBoundingClientRect().left); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => el.classList.remove('drag'));
  el.addEventListener('keydown', (e) => { const d = { ArrowRight: 0.02, ArrowLeft: -0.02 }[e.key]; if (d) { e.preventDefault(); onstart?.(); api.set(v + d); onmove(v); } });
  new ResizeObserver(() => api.set(v)).observe(el);
  return api;
}

export const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.4"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>', right: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  go: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12.5" rx="2.4"/><path d="M4.5 8l7.5 5.6L19.5 8"/></svg>',
};
export function roundRect(c, x, y, w, ht, r) { r = Math.min(r, w / 2, ht / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + ht, r); c.arcTo(x + w, y + ht, x, y + ht, r); c.arcTo(x, y + ht, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ---------- Small choices in one row, with a sliding highlight ----------
export function seg(list, val, on, label) {
  const el = h('div', 'sy-seg', `<i></i>${list.map(([id, t]) => `<button data-v="${id}">${t}</button>`).join('')}`); if (label) el.setAttribute('aria-label', label); el.setAttribute('role', 'group');
  const paint = () => el.querySelectorAll('button').forEach((b) => { const o = b.dataset.v === val; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); if (o && b.offsetWidth) { const i = $('i', el); i.style.width = `${b.offsetWidth}px`; i.style.transform = `translateX(${b.offsetLeft}px)`; } });
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.v === val) return; val = b.dataset.v; paint(); on(val); });
  new ResizeObserver(paint).observe(el);
  return { el, get value() { return val; }, set(v) { val = v; paint(); } };
}
// Swipe a card sideways: it follows the finger, then on(1) for next or on(-1) for previous. A tap still works as a tap.
export function swipe(el, on) {
  let x0 = null, y0 = 0, dx = 0, id = null, did = false; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; dx = 0; id = null; did = false; });
  el.addEventListener('pointermove', (e) => { if (x0 == null) return; const d = e.clientX - x0; if (id == null) { if (Math.abs(d) < 9 || Math.abs(d) < Math.abs(e.clientY - y0)) return; id = e.pointerId; did = true; try { el.setPointerCapture(id); } catch {} } dx = d; el.style.transform = `translateX(${dx * 0.6}px)`; el.style.opacity = 1 - Math.min(0.5, Math.abs(dx) / 300); });
  const up = (e) => { if (x0 == null) return; x0 = null; if (id == null) return; const go = e.type === 'pointerup' && Math.abs(dx) > 34, s = Math.sign(dx); el.style.transform = el.style.opacity = ''; if (calm()) { if (go) on(-s); return; } if (go) { on(-s); el.animate([{ transform: `translateX(${-s * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.22,.8,.22,1)' }); } else el.animate([{ transform: `translateX(${dx * 0.6}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('click', (e) => { if (did) { e.stopImmediatePropagation(); e.preventDefault(); did = false; } }, true);
}
Object.assign(ICON, {
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  fit: '<svg viewBox="0 0 24 24"><path d="M4 9V5.500A1.5 1.5 0 0 1 5.5 4H9M15 4h3.500A1.5 1.5 0 0 1 20 5.500V9M20 15v3.500a1.5 1.5 0 0 1-1.500 1.500H15M9 20H5.500A1.5 1.5 0 0 1 4 18.500V15"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M9 6.500h11M9 12h11M9 17.500h11"/><circle cx="4.7" cy="6.5" r="1"/><circle cx="4.7" cy="12" r="1"/><circle cx="4.7" cy="17.5" r="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M17.5 6.500v11L9 12z" fill="currentColor"/><path d="M6.5 6.500v11"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M6.5 6.500v11L15 12z" fill="currentColor"/><path d="M17.5 6.500v11"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>', close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M6 4h9.500L19 7.500V20H6z"/><path d="M9 11h7M9 15h5"/></svg>', book: '<svg viewBox="0 0 24 24"><path d="M12 6.500C10.2 5.2 7.6 4.6 4 4.600v13.200c3.6 0 6.2.6 8 1.9 1.8-1.300 4.4-1.900 8-1.900V4.600c-3.600 0-6.200.6-8 1.900zM12 6.500v13.2"/></svg>',
  good: '<svg viewBox="0 0 24 24"><path d="M6 12.500l4 4 8-9"/></svg>', evil: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>', mixed: '<svg viewBox="0 0 24 24"><path d="M6 9.500c2-2 4-2 6 0s4 2 6 0M6 15c2-2 4-2 6 0s4 2 6 0"/></svg>',
});
