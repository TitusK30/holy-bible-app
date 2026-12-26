// Israel and Judah side by side, with the prophets between them. Scroll through the years; the bar on top says who was reigning.
import { KINGS, PROPHETS } from './data.js';
import { P, $, h, esc, clamp, calm, ICON } from './fx.js';

const Y0 = -1050, Y1 = -560;
// Very short reigns get enough height to read: a shared, stretched scale keeps both kingdoms lined up year by year.
function scale(min, per) {
  const cuts = [...new Set([Y0, Y1, ...KINGS.flatMap((k) => [k.a, k.b])])].sort((a, b) => a - b), segs = cuts.slice(1).map((b, i) => ({ a: cuts[i], b, h: (b - cuts[i]) * per }));
  for (let pass = 0; pass < 3; pass++) for (const k of KINGS) { const mine = segs.filter((s) => s.a >= k.a - 1e-6 && s.b <= k.b + 1e-6), sum = mine.reduce((t, s) => t + s.h, 0); if (sum < min && mine.length) { const add = (min - sum) / mine.length; mine.forEach((s) => { s.h += add; }); } }
  let y = 0; for (const s of segs) { s.y = y; y += s.h; }
  return { H: y, at: (yr) => { yr = clamp(yr, Y0, Y1); const s = segs.find((q) => yr <= q.b) || segs[segs.length - 1]; return s.y + (s.h * (yr - s.a)) / (s.b - s.a); }, inv: (px) => { px = clamp(px, 0, y); const s = segs.find((q) => px <= q.y + q.h) || segs[segs.length - 1]; return s.a + ((s.b - s.a) * (px - s.y)) / s.h; } };
}
export function kingsView(host, ctx) {
  host.innerHTML = `<div class="kv-now"><div class="kv-k i"><small>Israel</small><b></b></div><div class="kv-y"><b></b><small>BC</small></div><div class="kv-k j"><small>Judah</small><b></b></div></div><div class="kv-scroll panel-body"><div class="kv-body"></div></div>`;
  const sc = $('.kv-scroll', host), body = $('.kv-body', host), now = $('.kv-now', host); let zoom = 1, S = null, els = [], sel = null, raf = 0;
  const TOP = 14, LINE = 74; // where on the screen "now" is
  function build() {
    const ts = P.ts; S = scale(40 * ts, 5.2 * zoom); body.replaceChildren(); els = []; body.style.height = `${S.H + 520}px`;
    const el = (cls, a, b, html) => { const e = h('button', cls, html), y = S.at(a); e.style.top = `${y + 1.5}px`; e.style.height = `${Math.max(34, S.at(b) - y - 3)}px`; body.append(e); return e; };
    for (const k of KINGS) { const e = el(`kv-king ${k.side} ${k.v}`, k.a, k.b, `<span><b>${esc(k.n)}</b><small>${esc(k.d.replace(/ BC$/, ''))}</small></span>`); e._k = k; e.onclick = () => { pick(null); ctx.sheets.king(k); }; els.push(e); }
    // prophets: thin columns in the middle, side by side when their years overlap
    const ends = []; for (const q of PROPHETS) { const top = S.at(q.a), need = Math.max(S.at(q.b) - top, (q.n.length * 8.6 + 20) * ts); let c = 0; while ((ends[c] ?? -1) > top) c++; ends[c] = top + need + 3; q.col = c; q.top = top; q.ht = need; }
    for (const q of PROPHETS) { const mates = PROPHETS.filter((o) => o.top < q.top + q.ht && q.top < o.top + o.ht); const n = Math.max(...mates.map((o) => o.col)) + 1; const e = h('button', `kv-pro t${q.to}`, `<span>${esc(q.n)}</span>`); e.style.top = `${q.top}px`; e.style.height = `${q.ht - 3}px`; e.style.setProperty('--n', n); e.style.setProperty('--k', q.col); e._q = q; e.onclick = () => pick(q, e); body.append(e); els.push(e); }
    const mark = (yr, cls, t) => { const m = h('div', `kv-mark ${cls}`, `<span>${t}</span>`); m.style.top = `${S.at(yr)}px`; body.append(m); };
    mark(-931, 'split', 'The kingdom splits'); mark(-722, 'fall-i', 'Israel falls to Assyria'); mark(-586, 'fall-j', 'Judah falls to Babylon');
    for (let y = -1040; y < -580; y += 20) { const t = h('i', 'kv-tick', String(-y)); t.style.top = `${S.at(y)}px`; body.append(t); }
    paint();
  }
  // Tap a prophet: the kings of his days light up
  function pick(q, e) {
    if (sel && sel === q) { ctx.sheets.prophet(q); return; }
    sel = q; body.classList.toggle('pick', !!q); for (const x of els) { const k = x._k || x._q; x.classList.toggle('lit', !!q && (x._q ? x._q === q : k.a < q.b && k.b > q.a && (q.to !== 'I' || k.side !== 'J' || true))); }
    if (q) { host.querySelector('.kv-tip')?.remove(); const names = KINGS.filter((k) => k.a < q.b - 0.01 && k.b > q.a + 0.01); const t = h('button', 'kv-tip', `<span><b>${esc(q.n)}</b><small>${esc({ I: 'to Israel', J: 'to Judah', N: 'to Nineveh', B: 'to the captives' }[q.to])} · ${names.length} king${names.length === 1 ? '' : 's'}</small></span>${ICON.right}`); t.onclick = () => ctx.sheets.prophet(q); host.append(t); requestAnimationFrame(() => t.classList.add('on')); } else host.querySelector('.kv-tip')?.remove();
  }
  let last = '';
  function paint() {
    raf = 0; if (!S) return; const y = S.inv(sc.scrollTop + LINE - TOP), at = (side) => KINGS.find((k) => (k.side === side || k.side === 'U') && y >= k.a && y < k.b), i = at('I'), j = at('J');
    const pr = i?.side === 'U' ? PROPHETS.find((q) => y >= q.a && y < q.b) : null, key = `${i?.n}|${j?.n}|${i?.side}|${pr?.n}`; $('.kv-y b', now).textContent = Math.round(-y);
    if (key !== last) { last = key; const u = i?.side === 'U'; now.classList.toggle('uni', u); $('.i small', now).textContent = u ? 'All Israel' : 'Israel'; $('.j small', now).textContent = u ? 'Prophet' : 'Judah'; for (const [c, k, none] of [['.i', i, y > -722 ? 'in exile' : ''], ['.j', j, y > -586 ? 'in exile' : '']]) { const b = $(c + ' b', now); b.textContent = c === '.j' && u ? pr?.n || '–' : k ? k.n : none; b.className = c === '.j' && u ? '' : k ? k.v : 'none'; if (!calm()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); } for (const e of els) if (e._k) e.classList.toggle('now', e._k === i || e._k === j); }
  }
  sc.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true });
  body.addEventListener('click', (e) => { if (!e.target.closest('button')) pick(null); });
  // pinch to stretch the years
  { let d0 = 0, z0 = 1, yr = 0, cy = 0, req = 0; const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    sc.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { d0 = dist(e.touches); z0 = zoom; cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - sc.getBoundingClientRect().top; yr = S.inv(sc.scrollTop + cy - TOP); } }, { passive: true });
    sc.addEventListener('touchmove', (e) => { if (e.touches.length !== 2 || !d0) return; e.preventDefault(); zoom = clamp((z0 * dist(e.touches)) / d0, 0.55, 3); req ||= requestAnimationFrame(() => { req = 0; build(); sc.scrollTop = S.at(yr) - cy + TOP; }); }, { passive: false }); sc.addEventListener('touchend', () => { d0 = 0; }); }
  return { show(opt) { if (!S || S.ts !== P.ts) { build(); S.ts = P.ts; } if (opt?.y) requestAnimationFrame(() => { sc.scrollTo({ top: S.at(opt.y) - LINE + TOP, behavior: calm() ? 'auto' : 'smooth' }); }); paint(); }, hide() { pick(null); }, theme() { if (S) { const t = sc.scrollTop; build(); sc.scrollTop = t; } }, destroy() {}, at: (y) => S.at(y), sc };
}
