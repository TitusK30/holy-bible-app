// Promised, then fulfilled. Arcs on top run from each promise to Christ; the one you are reading lights up.
import { TOTAL, ERAS, toP, fmtYear } from './where.js';
import { PGROUPS, PROPHECIES } from './study.js';
import { P, $, h, esc, hue, clamp, fit, onTick, poke, calm, easeOut, roundRect, ICON } from './fx.js';

const END_AT = { come: -1.8, life: 31, death: 33.31, rises: 33.37, types: 33.33, ahead: 179 };
export const promised = (x) => (x.y == null ? '' : x.y < -1996 ? 'In the beginning' : fmtYear(x.y));
export function yearsBefore(x) { if (x.y == null || x.y < -1996 || x.g.id === 'ahead') return ''; const n = (x.g.id === 'come' ? -2 : 33) - x.y; return `About ${(Math.round(n / 50) * 50).toLocaleString('en-US')} years before`; }

export function prophecyView(host, ctx) {
  host.innerHTML = `<div class="pr-arcs"><canvas aria-label="Prophecies as arcs through time"></canvas></div><div class="sy-chipbar pr-chips"></div><div class="pr-list panel-body"></div>`;
  const cv = $('canvas', host), chips = $('.pr-chips', host), list = $('.pr-list', host); let cards = [], cur = null, t = 1, dirty = true, spy = 0, key = '';
  const v = fit(cv, () => { dirty = true; });
  const X = (p) => 16 + (p / TOTAL) * (v.w - 32), x0 = (x) => X(x.y == null ? toP(-700) : toP(x.y)), x1 = (x) => X(toP(END_AT[x.g.id]));
  function build() {
    chips.replaceChildren(...PGROUPS.map((g) => { const b = h('button', '', `<i style="background:${hue(g.hue)}"></i>${esc(g.name)}`); b._g = g; b.onclick = () => { const s = list.querySelector(`[data-g="${g.id}"]`); list.scrollTo({ top: s.offsetTop - 2, behavior: calm() ? 'auto' : 'smooth' }); }; return b; }));
    list.replaceChildren(); cards = [];
    for (const g of PGROUPS) {
      const sec = h('section', 'pr-sec'); sec.dataset.g = g.id; sec.style.setProperty('--c', hue(g.hue)); sec.style.setProperty('--t', hue(g.hue, 1, P.dark ? 8 : -8)); sec.append(h('h3', '', `${esc(g.name)}<small>${PROPHECIES.filter((q) => q.g === g).length}</small>`));
      for (const x of PROPHECIES.filter((q) => q.g === g)) {
        const c = h('div', 'pr-card', `<button class="pr-t"><b>${esc(x.t)}</b><small>${esc(promised(x))}</small></button><div class="pr-link"><button data-k="ot">${esc(ctx.label(x.ot[0]))}</button><i></i><button data-k="nt">${esc(ctx.label(x.nt[0]))}</button></div>`);
        $('.pr-t', c).onclick = () => ctx.sheets.prophecy(x); c.querySelectorAll('.pr-link button').forEach((b) => { b.onclick = () => ctx.peek(x[b.dataset.k]); }); $('.pr-link i', c).onclick = () => ctx.sheets.prophecy(x);
        c._x = x; cards.push(c); sec.append(c);
      }
      list.append(sec);
    }
    io?.disconnect(); io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: list, rootMargin: '0px 0px -40px 0px' }); cards.forEach((c) => io.observe(c));
  }
  let io = null;
  function sync() {
    spy = 0; if (!cards.length) return; const max = list.scrollHeight - list.clientHeight, y = list.scrollTop + clamp(list.scrollTop / Math.max(1, max), 0, 1) * (list.clientHeight - 90) + 45; let c = cards[0]; for (const q of cards) { if (q.offsetTop <= y) c = q; else break; }
    if (c._x !== cur) { cur = c._x; t = 0; cards.forEach((q) => q.classList.toggle('now', q === c)); chips.querySelectorAll('button').forEach((b) => { const on = b._g === cur.g; if (on && !b.classList.contains('on')) chips.scrollTo({ left: b.offsetLeft - (chips.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); b.classList.toggle('on', on); }); dirty = true; poke(); }
  }
  list.addEventListener('scroll', () => { spy ||= requestAnimationFrame(sync); }, { passive: true });
  // slide along the arcs to choose one
  { let on = false; cv.style.touchAction = 'none'; const go = (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left; let b = null, bd = 1e9; for (const q of PROPHECIES) { const d = Math.abs(x0(q) - x) + (q.g === cur?.g ? 0 : 3); if (d < bd) { bd = d; b = q; } } const c = cards.find((q) => q._x === b); if (c && b !== cur) { const max = list.scrollHeight - list.clientHeight, H = list.clientHeight - 90; list.scrollTop = clamp((c.offsetTop - 45 + 6) / (1 + H / Math.max(1, max)), 0, max); } };
    cv.addEventListener('pointerdown', (e) => { on = true; try { cv.setPointerCapture(e.pointerId); } catch {} go(e); }); cv.addEventListener('pointermove', (e) => { if (on) go(e); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { on = false; }); }
  function draw() {
    const c = v.ctx, { w, h: H } = v; if (!w) return; c.clearRect(0, 0, w, H); const base = H - 20, top = 18;
    const arc = (x) => { const a = x0(x), b = x1(x), up = clamp((b - a) / (w - 32), 0.12, 1) * (base - top); return [a, b, (a + b) / 2, base - up * 2]; };
    c.lineCap = 'round'; for (const x of PROPHECIES) { if (x === cur) continue; const [a, b, m, u] = arc(x); c.beginPath(); c.moveTo(a, base); c.quadraticCurveTo(m, u, b, base); c.strokeStyle = hue(x.g.hue, x.g === cur?.g ? 0.42 : 0.13); c.lineWidth = 1.4; if (x.y == null) c.setLineDash([3, 5]); c.stroke(); c.setLineDash([]); }
    for (const e of ERAS) { roundRect(c, X(e.p0) + 0.7, base - 2.5, X(e.p1) - X(e.p0) - 1.4, 5, 2); c.fillStyle = hue(e.hue, 0.6); c.fill(); }
    if (cur) {
      const [a, b, m, u] = arc(cur), k = easeOut(t), n = 40, at = (q) => { const s = 1 - q; return [s * s * a + 2 * s * q * m + q * q * b, s * s * base + 2 * s * q * u + q * q * base]; };
      c.beginPath(); c.moveTo(a, base); for (let i = 1; i <= n; i++) c.lineTo(...at((i / n) * k)); c.strokeStyle = hue(cur.g.hue); c.lineWidth = 3; c.stroke();
      const dot = (x, y, r) => { c.beginPath(); c.arc(x, y, r + 2.5, 0, 7); c.fillStyle = P.card; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = hue(cur.g.hue); c.fill(); }; dot(a, base, 4.5); dot(...at(k), 5.5);
    }
    c.font = `600 ${11 * Math.min(P.ts, 1.15)}px ${P.ui}`; c.fillStyle = P.ink3; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText('Creation', 14, H - 3); c.textAlign = 'right'; c.fillText('Christ', X(toP(29)) + 5, H - 3); c.textAlign = 'right'; c.fillText('New earth', w - 12, H - 3);
  }
  const off = onTick((dt) => { if (!host.classList.contains('on') || !ctx.visible()) return false; if (t < 1) { t = calm() ? 1 : Math.min(1, t + dt / 650); dirty = true; } if (dirty) { dirty = false; draw(); } return t < 1; });
  return { show(opt) { const k = P.bg + P.ink; if (k !== key) { key = k; build(); } v.size(); requestAnimationFrame(sync); if (opt?.i != null) requestAnimationFrame(() => { const c = cards.find((q) => q._x.i === opt.i); list.scrollTop = c.offsetTop - 60; }); }, hide() {}, theme() { const s = list.scrollTop; key = P.bg + P.ink; if (cards.length) { build(); list.scrollTop = s; cur = null; sync(); } dirty = true; poke(); }, destroy() { off(); v.off(); io?.disconnect(); } };
}
