// Adam to Jesus, one life under another. Scroll: time runs with you, and everyone alive at that moment lights up.
// The scale opens up along the way (nine-hundred-year lives first, short ones later), so every bar stays readable.
import { LIVES, FLOOD, fromAdam } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, fit, calm, tween, poke } from './fx.js';

const GAP = { gap: true, y: -210 }; // the quiet years between Malachi and Christ
const ROWS = LIVES.flatMap((l) => (l.n === 'Herod the Great' ? [GAP, l] : [l]));
{ let y = -1e9; for (const r of ROWS) { if (!r.gap) r.y = r.ever ? 29.6 : Math.min(r.b - 0.02 * (r.b - r.a), r.a + (r.b - r.a) * 0.3); r.y = y = Math.max(y + 0.01, r.y); } }
const SPANS = [[-4174, 1650], [-2700, 1500], [-2200, 900], [-2000, 460], [-1500, 330], [-1000, 230], [-600, 200], [-430, 190], [-210, 420], [-30, 120], [30, 100]]; // years across the screen, at a year
const spanAt = (y) => { let i = 1; while (i < SPANS.length - 1 && y > SPANS[i][0]) i++; const [a, p] = SPANS[i - 1], [b, q] = SPANS[i], t = clamp((y - a) / (b - a), 0, 1); return Math.exp(lerp(Math.log(p), Math.log(q), t)); };
const JUMPS = ['Adam', 'Noah', 'Abraham', 'Moses', 'Ruth', 'David', 'Elijah', 'Isaiah', 'Daniel', 'Ezra', 'Jesus'];
const MARKS = [[FLOOD, 'The flood'], [-1446, 'The Exodus'], [-931, 'The kingdom splits'], [-722, 'Israel falls'], [-586, 'Jerusalem falls'], [-538, 'The return'], [30.3, 'The cross']];
export const lifeYears = (l) => (l.k === 'L' ? `${l.early || l.a % 1 === 0 ? l.b - l.a : Math.round(l.b - l.a)}` : '');
const hueOf = (l) => (l.ever ? 46 : (262 + l.i * 17) % 360);

export function livesView(host, ctx) {
  host.innerHTML = `<div class="lv-top"><div><b class="lv-y"></b><small></small></div><div class="lv-n"><b></b><small>alive together</small></div></div><div class="lv-with"></div>
    <div class="lv-stage"><canvas class="lv-bg"></canvas><div class="lv-scroll panel-body"><div class="lv-rows"></div></div></div><div class="lv-jump"></div>`;
  const stage = $('.lv-stage', host), sc = $('.lv-scroll', host), rows = $('.lv-rows', host), withEl = $('.lv-with', host), jump = $('.lv-jump', host);
  let RH = 36, LINE = 0, els = [], key = '', seen = false, raf = 0, stop = null, lastN = null, Y = 0;
  const v = fit($('.lv-bg', host), () => { if (seen) { size(); paint(); } });
  function build() {
    rows.replaceChildren(); els = ROWS.map((l, i) => {
      if (l.gap) { const e = h('div', 'lv-gap', '<span>About 400 years without a prophet’s book</span>'); rows.append(e); return { l, e }; }
      const yrs = lifeYears(l), e = h('button', `lv-row k${l.k}`, `<span class="lv-bar"></span><span class="lv-name">${esc(l.n)}${yrs ? `<small>${yrs}</small>` : ''}</span>`); e.style.setProperty('--c', hue(hueOf(l), 1, l.ever ? (P.dark ? 0 : 6) : P.dark ? -4 : ((q) => (q > 35 && q < 200 ? -17 : -4))(hueOf(l)))); if (l.taken) e.classList.add('taken'); if (l.ever) e.classList.add('ever');
      e.onclick = () => { stop?.(); ctx.sheets.life(l); }; rows.append(e); return { l, e, bar: $('.lv-bar', e), name: $('.lv-name', e), nw: 0 };
    });
    jump.replaceChildren(...JUMPS.map((n) => { const b = h('button', '', n); b._i = ROWS.findIndex((r) => r.n === n); b.onclick = () => to(b._i); return b; }));
    size();
  }
  function size() {
    if (!stage.clientHeight) return; RH = Math.round(36 * Math.min(P.ts, 1.25)); LINE = Math.round(stage.clientHeight * 0.4); stage.style.setProperty('--rh', `${RH}px`);
    rows.style.paddingTop = `${LINE - RH / 2}px`; rows.style.height = `${ROWS.length * RH + stage.clientHeight - RH}px`; els.forEach((o) => { if (o.name) o.nw = o.name.offsetWidth; });
  }
  const to = (i, ms = 900) => { stop?.(); const a = sc.scrollTop, b = i * RH; if (calm()) { sc.scrollTop = b; return; } stop = tween(clamp(Math.abs(b - a) * 1.1, 400, ms * 1.6), (t) => { sc.scrollTop = lerp(a, b, t); }, () => { stop = null; }); };
  function paint() {
    raf = 0; if (!els.length || !v.w) return; const W = v.w, f = clamp(sc.scrollTop / RH, 0, ROWS.length - 1), i = Math.min(ROWS.length - 2, Math.floor(f)), y = (Y = lerp(ROWS[i].y, ROWS[i + 1].y, f - i)), k = W / spanAt(y), cx = W * 0.5, X = (q) => cx + (q - y) * k;
    const top = Math.floor((sc.scrollTop - LINE) / RH) - 1, bot = top + Math.ceil(stage.clientHeight / RH) + 3, foc = Math.round(f), alive = [];
    els.forEach(({ l, e, bar, name, nw }, n) => {
      if (l.gap) return; const on = y >= l.a - 1e-6 && (y <= l.b || l.ever); if (on) alive.push(l); if (n < top || n > bot) return;
      const a = X(l.a), b = l.ever ? W + 30 : X(l.b), w = Math.max(5, b - a); bar.style.transform = `translateX(${a}px)`; bar.style.width = `${w}px`;
      const va = Math.max(a, 0), vb = Math.min(b, W), inside = vb - va > nw + 20; name.classList.toggle('in', inside); name.style.transform = `translateX(${inside ? clamp(va + 11, a + 11, Math.max(a + 11, b - nw - 8)) : b + nw + 14 < W ? Math.max(b, 0) + 8 : Math.max(6, Math.min(a, W) - nw - 8)}px)`;
      e.classList.toggle('alive', on); e.classList.toggle('foc', n === foc);
    });
    const early = y < -2166; $('.lv-y', host).textContent = early ? `Year ${Math.round(fromAdam(y))}` : y < 0 ? `${Math.max(1, Math.round(-y))} BC` : `AD ${Math.max(1, Math.round(y))}`; $('.lv-top small', host).textContent = early ? 'counting from Adam' : y < -1050 && y > -1375 ? 'c. · days of the judges' : 'circa'; $('.lv-n b', host).textContent = alive.length;
    const key2 = alive.map((l) => l.i).join(); if (key2 !== lastN) { lastN = key2; withEl.innerHTML = alive.map((l) => `<button data-i="${l.i}" style="--c:${hue(hueOf(l))}"><i></i>${esc(l.n)}</button>`).join('') || '<span>&nbsp;</span>'; withEl.scrollLeft = 1e5; }
    let cur = 0; [...jump.children].forEach((b, n) => { if (b._i <= foc) cur = n; }); [...jump.children].forEach((b, n) => { const on = n === cur; if (on && !b.classList.contains('on')) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); b.classList.toggle('on', on); });
    ground(X, k, y);
  }
  // quiet lines behind the bars: the years, and the great moments as they pass by
  function ground(X, k, y) {
    const c = v.ctx, { w, h: H } = v; c.clearRect(0, 0, w, H); const step = [10, 20, 50, 100, 200, 500].find((s) => s * k > 62) || 1000, half = w / 2 / k, base = y < -2166 ? FLOOD - 1656 : 0; c.font = `600 ${11 * P.ts}px ${P.ui}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (let q = Math.ceil((y - half - base) / step) * step + base; q < y + half; q += step) { const x = X(q); c.fillStyle = P.line; c.fillRect(x - 0.5, 0, 1, H - 20); c.fillStyle = P.ink3; const n = y < -2166 ? Math.round(q - base) : q < 0 ? -q : q; if (Math.abs(x - w / 2) > 4) c.fillText(n === 0 ? (y < -2166 ? '0' : '') : n, x, H - 6); }
    for (const [q, t] of MARKS) { const x = X(q); if (x < -60 || x > w + 60) continue; c.strokeStyle = P.accent; c.globalAlpha = 0.75; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x, 20); c.lineTo(x, H - 22); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = P.accent; c.font = `700 ${11.5 * P.ts}px ${P.ui}`; const tw = c.measureText(t).width / 2; c.fillText(t, clamp(x, tw + 6, w - tw - 6), 14); }
    c.fillStyle = P.ink; c.globalAlpha = 0.85; c.fillRect(w / 2 - 1, 22, 2, H - 44); c.globalAlpha = 1; c.beginPath(); c.arc(w / 2, LINE, 5, 0, 7); c.fill();
  }
  sc.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true }); sc.addEventListener('pointerdown', () => { stop?.(); stop = null; }, { passive: true });
  withEl.onclick = (e) => { const b = e.target.closest('button'); if (b) { stop?.(); ctx.sheets.life(LIVES[+b.dataset.i]); } };
  // drag sideways: the same journey, by hand
  { let x0 = null, s0 = 0, on = false; sc.style.touchAction = 'pan-y'; sc.addEventListener('pointerdown', (e) => { x0 = [e.clientX, e.clientY]; s0 = sc.scrollTop; on = false; }); sc.addEventListener('pointermove', (e) => { if (!x0) return; const dx = e.clientX - x0[0]; if (!on && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - x0[1])) { on = true; try { sc.setPointerCapture(e.pointerId); } catch {} } if (on) sc.scrollTop = s0 - dx * 1.6; }); for (const n of ['pointerup', 'pointercancel']) sc.addEventListener(n, () => { x0 = null; }); sc.addEventListener('click', (e) => { if (on) { e.stopPropagation(); on = false; } }, true); }
  return {
    show(opt) { v.size(); const k = P.bg + P.ink + P.ts + P.ui; if (k !== key) { key = k; build(); } else size(); seen = true; paint(); const i = opt?.n ? ROWS.findIndex((r) => r.n === opt.n) : -1; if (i >= 0) requestAnimationFrame(() => to(i)); else if (!host.dataset.in) { host.dataset.in = '1'; if (!calm()) setTimeout(() => to(9, 1500), 250); } poke(); },
    hide() { stop?.(); stop = null; }, theme() { if (seen) { key = P.bg + P.ink + P.ts + P.ui; lastN = null; const t = sc.scrollTop; build(); sc.scrollTop = t; paint(); } }, to, year: () => Y, rows: ROWS, destroy() { v.off(); },
  };
}
