// Israel on the left, Judah on the right, on one shared line of years. Each king's card also names the prophets of his days.
// The bar on top says who was reigning at the place you have scrolled to.
import { KINGS, PROPHETS } from './data.js';
import { KINGINFO } from './study.js';
import { P, $, h, esc, clamp, calm, ICON } from './fx.js';

const MODES = [['all', 'All kings'], ['I', 'Israel'], ['J', 'Judah'], ['side', 'Side by side']];
const ERA = ['Saul’s reign', 'David’s reign', 'Solomon’s reign', 'The kingdom splits', 'Elijah’s days', 'Israel falls to Assyria', 'Hezekiah’s days', 'Josiah’s days', 'Judah falls to Babylon'];
const SIDE = { I: 'Israel', J: 'Judah', U: 'All Israel' };
const Y0 = -1096, Y1 = -588;
const VERDICT = { g: ['Did right', ICON.good], m: ['Mixed', ICON.mixed], e: ['Did evil', ICON.evil] };
const JUMPS = [['Saul', -1096], ['David', -1056], ['Solomon', -1015], ['The split', -975], ['Elijah’s days', -918], ['Israel falls', -742], ['Hezekiah', -726], ['Josiah', -641], ['Judah falls', -610.2]];
export const kingInfo = (k) => KINGINFO[`${k.side}|${k.n}`] || {};
const prophetsOf = (k) => PROPHETS.filter((q) => (k.side === 'U' || (q.to === 'I' || q.n === 'Jonah' ? k.side === 'I' : k.side === 'J')) && k.a < q.b - 0.01 && k.b > q.a + 0.01);
// Every card is tall enough to read and to tap: a shared, stretched scale keeps both kingdoms lined up year by year.
function scale(per, min) {
  const cuts = [...new Set([Y0, Y1, ...KINGS.flatMap((k) => [k.a, k.b])])].sort((a, b) => a - b), segs = cuts.slice(1).map((b, i) => ({ a: cuts[i], b, h: (b - cuts[i]) * per }));
  for (let pass = 0; pass < 3; pass++) for (const k of KINGS) { const mine = segs.filter((s) => s.a >= k.a - 1e-6 && s.b <= k.b + 1e-6), sum = mine.reduce((t, s) => t + s.h, 0), need = min(k); if (sum < need && mine.length) { const add = (need - sum) / mine.length; mine.forEach((s) => { s.h += add; }); } }
  let y = 0; for (const s of segs) { s.y = y; y += s.h; }
  return { H: y, at: (yr) => { yr = clamp(yr, Y0, Y1); const s = segs.find((q) => yr <= q.b) || segs[segs.length - 1]; return s.y + (s.h * (yr - s.a)) / (s.b - s.a); }, inv: (px) => { px = clamp(px, 0, y); const s = segs.find((q) => px <= q.y + q.h) || segs[segs.length - 1]; return s.a + ((s.b - s.a) * (px - s.y)) / s.h; } };
}
export function kingsView(host, ctx) {
  host.innerHTML = `<div class="kv-now"><div class="kv-k i"><small></small><b></b></div><div class="kv-y"><b></b><small>BC</small></div><div class="kv-k j"><small></small><b></b></div></div>
    <div class="kv-keys">${Object.entries(VERDICT).map(([v, [t, ic]]) => `<button data-v="${v}" class="${v}">${ic}<span>${t}</span><b>${KINGS.filter((k) => k.v === v).length}</b></button>`).join('')}</div>
    <div class="kv-scroll panel-body"><div class="kv-body"></div></div><div class="kv-scroll kl-scroll panel-body"><div class="kl-body"></div></div><div class="lv-jump"></div>`;
  host.insertAdjacentHTML('afterbegin', `<div class="kv-modes">${MODES.map(([m, t]) => `<button data-m="${m}">${t}</button>`).join('')}</div>`);
  const sc = $('.kv-scroll', host), body = $('.kv-body', host), now = $('.kv-now', host), jump = $('.lv-jump', host); let S = null, els = [], only = null, raf = 0, last = '', cur = -1;
  const lsc = $('.kl-scroll', host), lbody = $('.kl-body', host), modes = host.querySelectorAll('.kv-modes button'); let mode = 'all', heads = [];
  const TOP = 14, LINE = 60; // where on the screen "now" is
  function build() {
    const ts = P.ts; last = ''; cur = -1;
    S = scale(1.6, (k) => { const n = prophetsOf(k).map((q) => q.n).join(' · ').length, room = k.side === 'U' ? 44 : 21; return (62 + Math.ceil(n / room) * 17 + (k.side === 'U' ? 12 : 0)) * ts; });
    body.replaceChildren(); els = []; body.style.height = `${S.H + 24}px`;
    for (const k of KINGS) {
      const inf = kingInfo(k), ps = prophetsOf(k), y = S.at(k.a), e = h('div', `kv-king ${k.side} ${k.v}`, `<span><b>${esc(k.n)}${VERDICT[k.v][1]}</b><small>${esc(inf.len || k.d)}</small>${ps.length ? `<em>${ps.map((q) => esc(q.n)).join(' · ')}</em>` : ''}</span>`);
      e.style.top = `${y + 2}px`; e.style.height = `${S.at(k.b) - y - 5}px`; e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', `${k.n}, ${inf.len}, ${VERDICT[k.v][0]}${ps.length ? `. Prophets: ${ps.map((q) => q.n).join(', ')}` : ''}`);
      e.onclick = () => ctx.sheets.king(k); e.onkeydown = (q) => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); ctx.sheets.king(k); } }; e._k = k; els.push(e); body.append(e);
    }
    const mark = (yr, cls, t) => { const m = h('div', `kv-mark ${cls}`, `<span>${t}</span>`); m.style.top = `${S.at(yr)}px`; body.append(m); };
    mark(-975, 'split', 'The kingdom splits'); mark(-721, 'fall-i', 'Israel falls to Assyria'); mark(-588, 'fall-j', 'Judah falls to Babylon');
    jump.replaceChildren(...JUMPS.map(([t, y]) => { const b = h('button', '', t); b.onclick = () => to(y); return b; }));
    lit(); setMode(mode);
  }

  const yr = (v) => Math.round(-v);
  function buildList() {
    lbody.replaceChildren(); heads = []; const ks = KINGS.filter((k) => mode === 'all' || k.side === 'U' || k.side === mode).sort((a, b) => a.a - b.a || (a.side < b.side ? 1 : -1));
    JUMPS.forEach(([t, y], q) => {
      const end = JUMPS[q + 1] ? JUMPS[q + 1][1] : Y1, mine = ks.filter((k) => k.a >= y - 0.01 && k.a < end - 0.01); if (!mine.length) return;
      const hd = h('div', 'kl-era', `<b>${esc(ERA[q])}</b><small>${yr(y)}${JUMPS[q + 1] ? `–${yr(end)}` : ''} BC</small>`); hd._y = y; heads.push(hd); lbody.append(hd);
      for (const k of mine) {
        const inf = kingInfo(k), ps = prophetsOf(k), e = h('button', `kl-row ${k.v}${k.side === 'U' ? ' U' : ''}`, `<i>${VERDICT[k.v][1]}</i><span><b>${esc(k.n)}${k.side !== 'U' && mode === 'all' ? `<em class="kl-side ${k.side}">${SIDE[k.side]}</em>` : ''}</b><small>${esc(inf.len || k.d)} · ${yr(k.a)}–${yr(k.b)} BC</small>${ps.length ? `<u>${ps.map((q) => esc(q.n)).join(' · ')}</u>` : ''}</span><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`);
        e.setAttribute('aria-label', `${k.n}, ${SIDE[k.side]}, ${inf.len}, ${VERDICT[k.v][0]}`); e.onclick = () => ctx.sheets.king(k); e._k = k; lbody.append(e);
      }
    });
    lbody.append(h('div', 'kl-end', 'Judah falls to Babylon · 588 BC')); lit(); listPaint();
  }
  function listPaint() { if (mode === 'side' || !heads.length) return; let n = 0; const st = lsc.scrollTop + 30; heads.forEach((hd) => { if (hd.offsetTop <= st) n = JUMPS.findIndex((j) => j[1] === hd._y); }); if (lsc.scrollTop + lsc.clientHeight > lsc.scrollHeight - 4) n = JUMPS.findIndex((j) => j[1] === heads[heads.length - 1]._y); if (n !== cur) { cur = n; [...jump.children].forEach((b, q) => { b.classList.toggle('on', q === n); if (q === n) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }); } }
  function setMode(m) {
    mode = m; cur = -1; const side = m === 'side'; sc.style.display = side ? '' : 'none'; lsc.style.display = side ? 'none' : ''; now.style.display = side ? '' : 'none';
    modes.forEach((b) => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m); });
    if (side) { last = ''; paint(); } else { buildList(); lsc.scrollTop = 0; }
  }
  modes.forEach((b) => { b.onclick = () => setMode(b.dataset.m); }); lsc.addEventListener('scroll', () => requestAnimationFrame(listPaint), { passive: true });
  const to = (y) => { if (mode !== 'side') { const hd = heads.find((x) => x._y >= y - 0.5) || heads[heads.length - 1]; if (hd) lsc.scrollTo({ top: hd.offsetTop - 2, behavior: calm() ? 'auto' : 'smooth' }); return; } sc.scrollTo({ top: S.at(y) - LINE + TOP + 6, behavior: calm() ? 'auto' : 'smooth' }); };
  // Tap a verdict on top: only those kings stay bright.
  function lit() { body.classList.toggle('pick', !!only); lbody.classList.toggle('pick', !!only); for (const x of [...els, ...lbody.querySelectorAll('.kl-row')]) x.classList.toggle('lit', !!only && x._k.v === only); host.querySelectorAll('.kv-keys button').forEach((b) => { b.classList.toggle('on', b.dataset.v === only); b.setAttribute('aria-pressed', b.dataset.v === only); }); }
  host.querySelectorAll('.kv-keys button').forEach((b) => { b.onclick = () => { only = only === b.dataset.v ? null : b.dataset.v; lit(); }; });
  const reign = (side, y) => KINGS.find((k) => (k.side === side || k.side === 'U') && y >= k.a && y < k.b), here = () => { // the reading line sits near the top, but slides to the very top / very bottom edge so the year reaches Saul's start and Judah's fall
    const st = sc.scrollTop, vh = sc.clientHeight, rem = Math.max(0, sc.scrollHeight - vh - st), D = Math.max(1, vh - (LINE - TOP)), end = clamp(1 - rem / D, 0, 1);
    return S.inv(st + Math.min(LINE - TOP, st) + (vh - (LINE - TOP)) * end);
  };
  function paint() {
    raf = 0; if (!S) return; const y = here(), i = reign('I', y), j = reign('J', y), u = i?.side === 'U', pr = u ? PROPHETS.find((q) => y >= q.a && y < q.b) : null, key = `${i?.n}|${j?.n}|${i?.side}|${pr?.n}`;
    const yr = String(Math.round(-y)), yb = $('.kv-y b', now); if (yb.textContent !== yr) yb.textContent = yr;
    if (key !== last) {
      last = key; $('.i small', now).textContent = u ? 'All Israel' : 'Israel'; $('.j small', now).textContent = u ? 'Prophet' : 'Judah';
      for (const [c, k, none] of [['.i', i, 'in exile'], ['.j', j, 'in exile']]) { const b = $(c + ' b', now), t = c === '.j' && u ? pr?.n || '–' : k ? k.n : none; b.className = c === '.j' && u ? '' : k ? k.v : 'none'; if (b.textContent === t) continue; b.textContent = t; if (!calm()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200 }); }
      for (const e of els) e.classList.toggle('now', e._k === i || e._k === j);
    }
    let n = 0; JUMPS.forEach(([, a], q) => { if (a <= y + 0.05) n = q; }); if (sc.scrollTop > 0 && sc.scrollTop + sc.clientHeight > sc.scrollHeight - 4) n = JUMPS.length - 1; if (n !== cur) { cur = n; [...jump.children].forEach((b, q) => { b.classList.toggle('on', q === n); if (q === n) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }); }
  }
  sc.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true });
  now.onclick = (e) => { const c = e.target.closest('.kv-k'); if (!c) return; const y = here(), k = reign(c.classList.contains('i') ? 'I' : 'J', y); if (!k) return; if (k.side === 'U' && c.classList.contains('j')) { const q = PROPHETS.find((x) => y >= x.a && y < x.b); if (q) ctx.sheets.prophet(q); } else ctx.sheets.king(k); };
  return { show(opt) { if (!S || S.ts !== P.ts) { build(); S.ts = P.ts; } if (opt?.y) requestAnimationFrame(() => to(opt.y)); requestAnimationFrame(paint); }, hide() {}, theme() { if (S) { const t = sc.scrollTop; build(); S.ts = P.ts; sc.scrollTop = t; } }, destroy() {}, at: (y) => S.at(y), sc };
}
