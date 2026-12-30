// Adam to Jesus, one life under another. Drag: time runs with you, and everyone alive at that moment lights up.
// The scale opens up along the way (nine-hundred-year lives first, short ones later), so every bar stays readable.
// One canvas draws it all, so the rows, the bars and the years always move in the same frame as the finger.
import { LIVES, AGES, FLOOD, fromAdam } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, fit, calm, tween, poke, onTick, roundRect } from './fx.js';

const GAP = { gap: true, y: -210 }; // the quiet years between Malachi and Christ
const ROWS = LIVES.flatMap((l) => (l.n === 'Herod the Great' ? [GAP, l] : [l]));
{ let y = -1e9; for (const r of ROWS) { if (!r.gap) r.y = r.ever ? 32.6 : r === ROWS[0] ? r.a : Math.min(r.b - 0.02 * (r.b - r.a), r.a + (r.b - r.a) * 0.3); r.y = y = Math.max(y + 0.01, r.y); } }
// a smooth curve through points that only ever rise or fall between them (monotone cubic): no jerk from one row to the next
function curve(xs, ys) {
  const n = xs.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => { x = clamp(x, xs[0], xs[n - 1]); let lo = 0, hi = n - 1; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (xs[k] <= x) lo = k; else hi = k; } const w = xs[hi] - xs[lo], t = (x - xs[lo]) / w, t2 = t * t, t3 = t2 * t; return ys[lo] * (2 * t3 - 3 * t2 + 1) + m[lo] * w * (t3 - 2 * t2 + t) + ys[hi] * (3 * t2 - 2 * t3) + m[hi] * w * (t3 - t2); };
}
const yearAt = curve(ROWS.map((_, i) => i), ROWS.map((r) => r.y));
const WIDE = [[-4004, 1650], [-2530, 1500], [-2030, 900], [-1830, 460], [-1545, 330], [-1045, 230], [-600, 200], [-430, 190], [-210, 420], [-30, 120], [30, 100]]; // years across the screen, at a year
const wideAt = curve(WIDE.map((q) => q[0]), WIDE.map((q) => Math.log(q[1])));
const JUMPS = ['Adam', 'Noah', 'Abraham', 'Moses', 'Ruth', 'David', 'Elijah', 'Isaiah', 'Daniel', 'Ezra', 'Jesus'];
const MARKS = [[FLOOD, 'The flood'], [-1491, 'The Exodus'], [-975, 'The kingdom splits'], [-721, 'Israel falls'], [-588, 'Jerusalem falls'], [-536, 'The return'], [33.3, 'The cross']];
export const lifeYears = (l) => (l.k === 'L' ? `${AGES[l.n] || (l.early || l.a % 1 === 0 ? l.b - l.a : Math.round(l.b - l.a))}` : '');
const hueOf = (l) => (l.ever ? 46 : (262 + l.i * 17) % 360);
const barHue = (l) => { const q = hueOf(l); return hue(q, 1, l.ever ? (P.dark ? 0 : 6) : P.dark ? -4 : q > 35 && q < 200 ? -17 : -4); };

export function livesView(host, ctx) {
  host.innerHTML = `<div class="lv-top"><div><b class="lv-y"></b><small></small></div><div class="lv-n"><b></b><small>alive together</small></div></div><div class="lv-with"></div>
    <div class="lv-stage"><canvas aria-label="Lives from Adam to Jesus, one under another"></canvas><div class="lv-scroll"><div class="lv-spacer"></div></div></div><div class="lv-jump"></div>`;
  const cv = $('canvas', host), sc = $('.lv-scroll', host), spacer = $('.lv-spacer', host), withEl = $('.lv-with', host), jump = $('.lv-jump', host), yEl = $('.lv-y', host), sEl = $('.lv-top small', host), nEl = $('.lv-n b', host);
  let RH = 40, LINE = 0, pos = 0, key = '', stop = null, aliveKey = null, cur = -1, dirty = true, axis = null, Y = 0, press = -1; // pos: pixels travelled down the rows
  const st = ROWS.map(() => ({ a: 0, m: null, w: 0, nw: 0 })), chips = []; // a: how lit, m: name inside its bar (1) or beside it (0)
  addEventListener('pagehide', () => { if (host.dataset.in) localStorage.setItem('storyLivesPos', JSON.stringify({ r: +(sc.scrollTop / RH).toFixed(3), t: Date.now() })); });
  const v = fit(cv, () => { LINE = Math.round(v.h * 0.3); size(); dirty = true; }, 2), max = () => (ROWS.length - 1) * RH;
  const font = (small) => `${small ? 500 : 600} ${(small ? 12 : 13.5) * Math.min(P.ts, 1.2)}px ${P.ui}`;
  function build() {
    const f = sc.scrollTop / RH; RH = Math.round(40 * Math.min(P.ts, 1.25)); size(); sc.scrollTop = f * RH; aliveKey = null; cur = -1;
    const c = document.createElement('canvas').getContext('2d'); ROWS.forEach((l, i) => { if (l.gap) return; const s = st[i], y = lifeYears(l); c.font = font(); s.w = c.measureText(l.n).width; c.font = font(true); s.nw = s.w + (y ? 6 + c.measureText(y).width : 0); s.y = y; s.c = barHue(l); });
    // everyone's button is made once and only shown or hidden; the latest born stands first
    chips.length = 0; withEl.replaceChildren(...[...LIVES].reverse().map((l) => { const b = h('button', '', `<i></i>${esc(l.n)}`); b.style.setProperty('--c', hue(hueOf(l))); b.hidden = true; b.onclick = () => { halt(); ctx.sheets.life(l); }; chips[l.i] = b; return b; }));
    jump.replaceChildren(...JUMPS.map((n) => { const b = h('button', '', n); b._i = ROWS.findIndex((r) => r.n === n); b.onclick = () => to(b._i); return b; })); dirty = true;
  }
  // the page's own scroller drives the position: the phone's native momentum, rubber-band and touch handling, with the canvas drawn behind it
  const size = () => { spacer.style.height = `${max() + v.h}px`; };
  sc.addEventListener('scroll', () => { dirty = true; poke(); }, { passive: true });
  sc.addEventListener('touchstart', () => halt(), { passive: true });
  const halt = () => { stop?.(); stop = null; };
  const to = (i, ms = 900) => { halt(); const a = sc.scrollTop, b = clamp(i * RH, 0, max()); if (calm()) { sc.scrollTop = b; return; } stop = tween(clamp(Math.sqrt(Math.abs(b - a)) * 42, 380, ms * 1.7), (t) => { sc.scrollTop = lerp(a, b, t); }, () => { stop = null; }); };
  const rowAt = (y) => Math.round((y - LINE + pos) / RH);
  sc.addEventListener('click', (e) => { const r = sc.getBoundingClientRect(), i = rowAt(e.clientY - r.top), l = ROWS[i]; if (!l || l.gap) return; press = i; dirty = true; poke(); setTimeout(() => { press = -1; dirty = true; poke(); }, 220); ctx.sheets.life(l); });
  function draw(dt) {
    pos = sc.scrollTop; const c = v.ctx, W = v.w, H = v.h, f = pos / RH, y = (Y = yearAt(f)), k = W / Math.exp(wideAt(y)), cx = W / 2, X = (q) => cx + (q - y) * k, ease = calm() ? 1 : 1 - Math.exp(-dt / 80), alive = []; let busy = false;
    c.clearRect(0, 0, W, H); ground(c, X, k, y, W, H);
    const dark = P.dark ? (P.bright ? '#0d1518' : '#14120e') : '#fff', foc = Math.round(f), bh0 = RH - 12; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    c.save(); c.beginPath(); c.rect(0, 24, W, H - 45); c.clip();
    ROWS.forEach((l, n) => {
      const py = LINE + n * RH - pos, s = st[n], dist = clamp(Math.abs(py - LINE) / (H * 0.6), 0, 1), fade = 1 - 0.5 * dist * dist, bh = bh0 * (1 - 0.1 * dist), seen = py > -RH && py < H + RH;
      if (l.gap) { if (seen) { const t = 'About 400 years without a prophet’s book'; c.font = font(); const tw = c.measureText(t).width; roundRect(c, cx - tw / 2 - 14, py - 14, tw + 28, 28, 14); c.fillStyle = P.bg2; c.fill(); c.fillStyle = P.ink2; c.fillText(t, cx - tw / 2, py + 0.5); } return; }
      const on = y >= l.a - 1e-6 && (y <= l.b || l.ever); if (on) alive.push(l); if (!seen) { s.a = on ? 1 : 0; s.m = null; return; }
      if (Math.abs(on - s.a) > 0.01) { s.a = lerp(s.a, +on, ease); busy = true; } else s.a = +on;
      const a = X(l.a), b = l.ever ? W + 30 : X(l.b), w = Math.max(6, b - a), al = lerp(0.5, 1, s.a) * fade;
      if (b > -30 && a < W + 30) { // only the part near the screen is drawn: some bars are many screens wide
        const x0 = Math.max(a, -30), x1 = Math.min(a + w, W + 30), rad = Math.min(bh / 2, 16), top = py - bh / 2; c.globalAlpha = (l.k === 'A' ? 0.9 : 1) * fade;
        // resting lives are a faint tint with a thin edge; living ones glow in full colour
        if (s.a < 0.99) { roundRect(c, x0, top, x1 - x0, bh, rad); c.globalAlpha = (1 - s.a) * fade * 0.9; c.fillStyle = s.c; c.save(); c.globalAlpha *= 0.14; c.fill(); c.restore(); c.lineWidth = 1.2; c.strokeStyle = s.c; c.globalAlpha = (1 - s.a) * fade * 0.42; c.stroke(); }
        if (s.a > 0.01) {
          const gr = l.taken ? c.createLinearGradient(a, 0, a + w, 0) : c.createLinearGradient(0, top, 0, top + bh); if (l.taken) { gr.addColorStop(0, s.c); gr.addColorStop(0.6, s.c); gr.addColorStop(1, s.c.replace(/, 1\)$/, ', 0)')); } else { gr.addColorStop(0, hue(l.ever ? 46 : hueOf(l), 1, P.dark ? 6 : -2)); gr.addColorStop(1, s.c); }
          c.globalAlpha = s.a * fade * (l.k === 'A' ? 0.92 : 1); c.fillStyle = gr; { c.save(); c.globalAlpha = s.a * fade * 0.16; c.fillStyle = s.c; roundRect(c, x0 - 3, top - 2, x1 - x0 + 6, bh + 6, rad + 3); c.fill(); c.restore(); } roundRect(c, x0, top, x1 - x0, bh, rad); c.fill(); // a cheap glow instead of a blur shadow: much lighter on a phone
          c.save(); roundRect(c, x0, top, x1 - x0, bh, rad); c.clip(); c.globalAlpha = s.a * fade * 0.22; c.fillStyle = '#fff'; c.fillRect(x0, top, x1 - x0, bh * 0.42); c.restore(); // soft sheen
        }
        if (l.k === 'W') { c.save(); roundRect(c, x0, top, x1 - x0, bh, rad); c.clip(); c.beginPath(); for (let q = a - bh + Math.floor((x0 - a) / 14) * 14; q < x1; q += 14) { c.moveTo(q, py + bh / 2); c.lineTo(q + bh * 0.47, py - bh / 2); } c.strokeStyle = P.bg; c.globalAlpha = 0.24 * fade; c.lineWidth = 6; c.stroke(); c.restore(); }
        if (n === press) { roundRect(c, x0, top, x1 - x0, bh, rad); c.globalAlpha = 0.22; c.fillStyle = P.ink; c.fill(); }
      }
      // the name rides inside its bar while there is room, and slides out beside it when there is not
      const va = Math.max(a, 0), vb = Math.min(b, W), inside = vb - va > s.nw + 22, xi = clamp(va + 12, a + 12, Math.max(a + 12, b - s.nw - 9)), xo = b + s.nw + 14 < W ? Math.max(b, 0) + 9 : Math.max(8, Math.min(a, W) - s.nw - 9);
      if (s.m == null) s.m = +inside; else if (Math.abs(inside - s.m) > 0.01) { s.m = lerp(s.m, +inside, ease); busy = true; } else s.m = +inside;
      const nx = lerp(xo, xi, s.m), inn = s.m > 0.5; c.globalAlpha = (inn ? lerp(0.8, 1, s.a) : lerp(0.6, 1, s.a)) * fade; c.fillStyle = inn ? (s.a < 0.5 ? P.ink : l.ever ? '#14120e' : dark) : P.ink; c.font = font(); if (!inn) { c.lineWidth = 4; c.strokeStyle = P.bg; c.strokeText(l.n, nx, py + 0.5); } c.fillText(l.n, nx, py + 0.5);
      if (s.y) { c.font = font(true); c.globalAlpha *= 0.8; if (!inn) c.strokeText(s.y, nx + s.w + 6, py + 0.5); c.fillText(s.y, nx + s.w + 6, py + 0.5); }
    });
    c.restore(); c.globalAlpha = 1; words(y, alive, foc); return busy;
  }
  const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function words(y, alive, foc) {
    const early = y < -1996; put(yEl, early ? `Year ${Math.round(fromAdam(y))}` : y < 0 ? `${Math.max(1, Math.round(-y))} BC` : `AD ${Math.max(1, Math.round(y))}`); put(sEl, early ? 'counting from Adam' : y < -1096 && y > -1425 ? 'c. · days of the judges' : 'circa'); put(nEl, String(alive.length));
    const k2 = alive.map((l) => l.i).join(); if (k2 !== aliveKey) { aliveKey = k2; const set = new Set(alive.map((l) => l.i)); chips.forEach((b, i) => { if (b.hidden === set.has(i)) b.hidden = !set.has(i); }); }
    let n = 0; [...jump.children].forEach((b, i) => { if (b._i <= foc) n = i; }); if (n !== cur) { cur = n; [...jump.children].forEach((b, i) => { b.classList.toggle('on', i === n); if (i === n) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }); }
  }
  // quiet lines behind the bars: the years, and the great moments as they pass by
  function ground(c, X, k, y, w, H) {
    const step = [10, 20, 50, 100, 200, 500].find((s) => s * k > 62) || 1000, half = w / 2 / k, base = y < -1996 ? FLOOD - 1656 : 0; c.font = `600 ${11 * P.ts}px ${P.ui}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (let q = Math.ceil((y - half - base) / step) * step + base; q < y + half; q += step) { const n = y < -1996 ? Math.round(q - base) : q < 0 ? -q : q; if (n < 0 || (y >= -1996 && q > 60)) continue; const x = X(q); c.fillStyle = P.line; c.fillRect(x - 0.5, 0, 1, H - 20); c.fillStyle = P.ink3; if (Math.abs(x - w / 2) > 4) c.fillText(n === 0 ? (y < -1996 ? '0' : '') : n, x, H - 6); }
    for (const [q, t] of MARKS) { const x = X(q); if (x < -60 || x > w + 60) continue; c.strokeStyle = P.accent; c.globalAlpha = 0.75; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x, 20); c.lineTo(x, H - 22); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = P.accent; c.font = `700 ${11.5 * P.ts}px ${P.ui}`; const tw = c.measureText(t).width / 2; c.fillText(t, clamp(x, tw + 6, w - tw - 6), 14); }
    c.fillStyle = P.ink; c.globalAlpha = 0.85; c.fillRect(w / 2 - 1, 22, 2, H - 44); c.globalAlpha = 1; c.beginPath(); c.arc(w / 2, LINE, 5, 0, 7); c.fill();
  }
  const off = onTick((dt) => { if (!dirty || !v.w || !key || !host.classList.contains('on') || !ctx.visible()) return false; dirty = false; dirty = draw(dt); return dirty; });
  return {
    show(opt) { v.size(); const k = P.bg + P.ink + P.ts + P.ui; if (k !== key) { key = k; build(); } dirty = true; const i = opt?.n ? ROWS.findIndex((r) => r.n === opt.n) : -1; if (i >= 0) to(i); else if (!host.dataset.in) { host.dataset.in = '1'; let sv = null; try { sv = JSON.parse(localStorage.getItem('storyLivesPos')); } catch {} if (sv && Date.now() - sv.t < 36e5 && sv.r > 0) { sc.scrollTop = clamp(sv.r * RH, 0, max()); dirty = true; } /* else: Year 0, with Adam */ } poke(); },
    hide() { halt(); if (host.dataset.in) localStorage.setItem('storyLivesPos', JSON.stringify({ r: +(sc.scrollTop / RH).toFixed(3), t: Date.now() })); }, theme() { if (key) { key = P.bg + P.ink + P.ts + P.ui; build(); poke(); } }, top: () => to(0), to, year: () => Y, rows: ROWS, pos: () => sc.scrollTop, destroy() { off(); v.off(); },
  };
}
