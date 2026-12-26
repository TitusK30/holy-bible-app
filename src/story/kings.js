// Israel and Judah side by side, with the prophets between them. Scroll through the years; the bar on top says who was
// reigning. The strip on the right shows every king at once: drag it to move fast.
import { KINGS, PROPHETS } from './data.js';
import { KINGINFO } from './study.js';
import { P, $, h, esc, clamp, calm, ICON } from './fx.js';

const Y0 = -1050, Y1 = -580;
const VERDICT = { g: ['Did right', ICON.good], m: ['Mixed', ICON.mixed], e: ['Did evil', ICON.evil] };
export const kingInfo = (k) => KINGINFO[`${k.side}|${k.n}`] || {};
// Very short reigns get enough height to read: a shared, stretched scale keeps both kingdoms lined up year by year.
function scale(min, per) {
  const cuts = [...new Set([Y0, Y1, ...KINGS.flatMap((k) => [k.a, k.b])])].sort((a, b) => a - b), segs = cuts.slice(1).map((b, i) => ({ a: cuts[i], b, h: (b - cuts[i]) * per * (b <= -931 ? 0.62 : 1) }));
  for (let pass = 0; pass < 3; pass++) for (const k of KINGS) { const mine = segs.filter((s) => s.a >= k.a - 1e-6 && s.b <= k.b + 1e-6), sum = mine.reduce((t, s) => t + s.h, 0); if (sum < min && mine.length) { const add = (min - sum) / mine.length; mine.forEach((s) => { s.h += add; }); } }
  let y = 0; for (const s of segs) { s.y = y; y += s.h; }
  return { H: y, at: (yr) => { yr = clamp(yr, Y0, Y1); const s = segs.find((q) => yr <= q.b) || segs[segs.length - 1]; return s.y + (s.h * (yr - s.a)) / (s.b - s.a); }, inv: (px) => { px = clamp(px, 0, y); const s = segs.find((q) => px <= q.y + q.h) || segs[segs.length - 1]; return s.a + ((s.b - s.a) * (px - s.y)) / s.h; } };
}
export function kingsView(host, ctx) {
  host.innerHTML = `<div class="kv-now"><div class="kv-k i"><small>Israel</small><b></b></div><div class="kv-y"><b></b><small>BC</small></div><div class="kv-k j"><small>Judah</small><b></b></div></div>
    <div class="kv-keys">${Object.entries(VERDICT).map(([v, [t, ic]]) => `<button data-v="${v}" class="${v}">${ic}<span>${t}</span><b>${KINGS.filter((k) => k.v === v).length}</b></button>`).join('')}</div>
    <div class="kv-wrap"><div class="kv-scroll panel-body"><div class="kv-body"></div></div><div class="kv-strip" aria-hidden="true"><div></div><i></i></div></div>`;
  const sc = $('.kv-scroll', host), body = $('.kv-body', host), now = $('.kv-now', host), strip = $('.kv-strip', host), box = $('i', strip); let zoom = 1, S = null, els = [], sel = null, only = null, raf = 0;
  const TOP = 14, LINE = 60; // where on the screen "now" is
  function build() {
    const ts = P.ts; S = scale(46 * ts, 3.5 * zoom); body.replaceChildren(); els = []; body.style.height = `${S.H + Math.max(200, sc.clientHeight - 150)}px`;
    const el = (cls, a, b, html) => { const e = h('button', cls, html), y = S.at(a); e.style.top = `${y + 1.5}px`; e.style.height = `${Math.max(34, S.at(b) - y - 3)}px`; body.append(e); return e; };
    for (const k of KINGS) { const inf = kingInfo(k), e = el(`kv-king ${k.side} ${k.v}`, k.a, k.b, `<span><b>${esc(k.n)}</b><small>${esc(inf.len || k.d)}${k.side === 'U' ? '' : VERDICT[k.v][1]}</small></span>${k.side === 'U' ? `<i>${VERDICT[k.v][1]}</i>` : ''}`); e._k = k; e.setAttribute('aria-label', `${k.n}, ${inf.len}, ${VERDICT[k.v][0]}`); e.onclick = () => { pick(null); ctx.sheets.king(k); }; els.push(e); }
    // prophets: thin columns in the middle, side by side when their years overlap
    const ends = []; for (const q of PROPHETS) { const top = S.at(q.a), need = Math.max(S.at(q.b) - top, (q.n.length * 8.6 + (Math.abs(S.at(-931) - top) < 24 ? 36 : 20)) * ts); let c = 0; while ((ends[c] ?? -1) > top) c++; ends[c] = top + need + 3; q.col = c; q.top = top; q.ht = need; }
    for (const q of PROPHETS) { const mates = PROPHETS.filter((o) => o.top < q.top + q.ht && q.top < o.top + o.ht); const n = Math.max(...mates.map((o) => o.col)) + 1; const e = h('button', `kv-pro t${q.to}`, `<span>${esc(q.n)}</span>`); e.style.top = `${q.top}px`; e.style.height = `${q.ht - 3}px`; e.style.setProperty('--n', n); e.style.setProperty('--k', q.col); e._q = q; e.onclick = () => pick(q); if (Math.abs(S.at(-931) - q.top) < 24) e.style.paddingTop = '18px'; body.append(e); els.push(e); }
    const mark = (yr, cls, t) => { const m = h('div', `kv-mark ${cls}`, `<span>${t}</span>`); m.style.top = `${S.at(yr)}px`; body.append(m); };
    mark(-931, 'split', 'The kingdom splits'); mark(-722, 'fall-i', 'Israel falls to Assyria'); mark(-586, 'fall-j', 'Judah falls to Babylon');
    $('div', strip).innerHTML = KINGS.map((k) => `<b class="${k.side} ${k.v}" style="top:${(S.at(k.a) / S.H) * 100}%;height:calc(${((S.at(k.b) - S.at(k.a)) / S.H) * 100}% - 1.5px)"></b>`).join('');
    lit(); paint(); last = '';
  }
  // Tap a prophet: the kings of his days light up. Tap a verdict on top: only those kings stay bright.
  function lit() { body.classList.toggle('pick', !!sel || !!only); for (const x of els) { const k = x._k || x._q; x.classList.toggle('lit', sel ? (x._q ? x._q === sel : k.a < sel.b && k.b > sel.a) : !!only && !!x._k && k.v === only); } host.querySelectorAll('.kv-keys button').forEach((b) => { b.classList.toggle('on', b.dataset.v === only); b.setAttribute('aria-pressed', b.dataset.v === only); }); strip.dataset.only = only || ''; }
  function pick(q) {
    if (q && sel === q) { ctx.sheets.prophet(q); return; } if (!q && !sel) return;
    sel = q; if (q) only = null; lit(); host.querySelector('.kv-tip')?.remove();
    if (q) { const names = KINGS.filter((k) => k.a < q.b - 0.01 && k.b > q.a + 0.01); const t = h('button', 'kv-tip', `<span><b>${esc(q.n)}</b><small>${esc({ I: 'to Israel', J: 'to Judah', N: 'to Nineveh', B: 'to the captives' }[q.to])} · ${names.length} king${names.length === 1 ? '' : 's'}</small></span>${ICON.right}`); t.onclick = () => ctx.sheets.prophet(q); host.append(t); requestAnimationFrame(() => t.classList.add('on')); }
  }
  host.querySelectorAll('.kv-keys button').forEach((b) => { b.onclick = () => { pick(null); only = only === b.dataset.v ? null : b.dataset.v; lit(); }; });
  let last = '';
  function paint() {
    raf = 0; if (!S) return; const y = S.inv(sc.scrollTop + LINE - TOP), at = (side) => KINGS.find((k) => (k.side === side || k.side === 'U') && y >= k.a && y < k.b), i = at('I'), j = at('J');
    const sh = strip.clientHeight; box.style.height = `${clamp((sc.clientHeight / S.H) * sh, 24, sh)}px`; box.style.transform = `translateY(${clamp(sc.scrollTop / Math.max(1, body.offsetHeight + TOP - sc.clientHeight), 0, 1) * (sh - box.offsetHeight)}px)`;
    const pr = i?.side === 'U' ? PROPHETS.find((q) => y >= q.a && y < q.b) : null, key = `${i?.n}|${j?.n}|${i?.side}|${pr?.n}`; $('.kv-y b', now).textContent = Math.round(-y);
    if (key !== last) { last = key; const u = i?.side === 'U'; $('.i small', now).textContent = u ? 'All Israel' : 'Israel'; $('.j small', now).textContent = u ? 'Prophet' : 'Judah'; for (const [c, k, none] of [['.i', i, y > -722 ? 'in exile' : ''], ['.j', j, y > -586 ? 'in exile' : '']]) { const b = $(c + ' b', now); b.textContent = c === '.j' && u ? pr?.n || '–' : k ? k.n : none; b.className = c === '.j' && u ? '' : k ? k.v : 'none'; if (!calm()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); } for (const e of els) if (e._k) e.classList.toggle('now', e._k === i || e._k === j); }
  }
  sc.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true });
  $('.kv-now', host).onclick = (e) => { const c = e.target.closest('.kv-k'); if (!c) return; const y = S.inv(sc.scrollTop + LINE - TOP), side = c.classList.contains('i') ? 'I' : 'J', k = KINGS.find((q) => (q.side === side || q.side === 'U') && y >= q.a && y < q.b); if (k && !(k.side === 'U' && side === 'J')) ctx.sheets.king(k); };
  body.addEventListener('click', (e) => { if (!e.target.closest('button')) { pick(null); only = null; lit(); } });
  { let on = false; strip.style.touchAction = 'none'; const go = (e) => { const R = strip.getBoundingClientRect(); sc.scrollTop = clamp((e.clientY - R.top - box.offsetHeight / 2) / (R.height - box.offsetHeight), 0, 1) * (body.offsetHeight + TOP - sc.clientHeight); };
    strip.addEventListener('pointerdown', (e) => { on = true; try { strip.setPointerCapture(e.pointerId); } catch {} strip.classList.add('drag'); go(e); }); strip.addEventListener('pointermove', (e) => { if (on) go(e); }); for (const n of ['pointerup', 'pointercancel']) strip.addEventListener(n, () => { on = false; strip.classList.remove('drag'); }); }
  // pinch to stretch the years
  { let d0 = 0, z0 = 1, yr = 0, cy = 0, req = 0; const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    sc.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { d0 = dist(e.touches); z0 = zoom; cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - sc.getBoundingClientRect().top; yr = S.inv(sc.scrollTop + cy - TOP); } }, { passive: true });
    sc.addEventListener('touchmove', (e) => { if (e.touches.length !== 2 || !d0) return; e.preventDefault(); zoom = clamp((z0 * dist(e.touches)) / d0, 0.55, 3); req ||= requestAnimationFrame(() => { req = 0; build(); sc.scrollTop = S.at(yr) - cy + TOP; }); }, { passive: false }); sc.addEventListener('touchend', () => { d0 = 0; }); }
  return { show(opt) { if (!S || S.ts !== P.ts) { build(); S.ts = P.ts; } if (opt?.y) requestAnimationFrame(() => { sc.scrollTo({ top: S.at(opt.y) - LINE + TOP + 6, behavior: calm() ? 'auto' : 'smooth' }); }); requestAnimationFrame(paint); }, hide() { pick(null); }, theme() { if (S) { const t = sc.scrollTop; build(); S.ts = P.ts; sc.scrollTop = t; } }, destroy() {}, at: (y) => S.at(y), sc };
}
