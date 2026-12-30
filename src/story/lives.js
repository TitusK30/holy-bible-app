// Lives: one quiet list, grouped into eras. Each life is a row with a bar on its own era's line of years.
// Tap a life and everyone who overlapped with them stays bright, with a band through each row showing the years they shared.
// It is an ordinary scrolling page, so the phone's own smooth momentum does all the moving.
import { LIVES, AGES, fromAdam } from './data.js';
import { P, $, h, esc, hue, calm } from './fx.js';

export const lifeYears = (l) => (l.k === 'L' ? `${AGES[l.n] || (l.early || l.a % 1 === 0 ? l.b - l.a : Math.round(l.b - l.a))}` : '');
// where each era begins (by name), what it is called, and the short name for the chip below
const ERAS = [
  ['Adam', 'Adam to Noah', 'Adam'], ['Shem', 'After the flood', 'Flood'], ['Abraham', 'The fathers', 'Fathers'], ['Aaron', 'Egypt and the wilderness', 'Moses'],
  ['Othniel', 'The judges', 'Judges'], ['Saul', 'The kingdom', 'Kings'], ['Habakkuk', 'Judah’s last days', 'Exile'], ['Zerubbabel', 'The return', 'Return'], ['Herod the Great', 'The coming of Christ', 'Jesus'],
].map(([n, t, s]) => ({ n, t, s, list: [] }));
{ let e = -1; for (const l of LIVES) { if (l.n === ERAS[e + 1]?.n) e++; ERAS[e].list.push(l); } for (const e of ERAS) { e.a = Math.min(...e.list.map((l) => l.a)); e.b = Math.max(...e.list.map((l) => l.b)); } }
const hueOf = (l) => (l.ever ? 46 : (262 + l.i * 17) % 360);
const lit = (l) => hue(hueOf(l), 1, l.ever ? (P.dark ? 0 : 6) : P.dark ? -4 : hueOf(l) > 35 && hueOf(l) < 200 ? -17 : -4);

export function livesView(host, ctx) {
  host.innerHTML = `<div class="lf-head"><div><b></b><small></small></div><button class="lf-clear" hidden>Clear</button></div><div class="lf-scroll panel-body"><div class="lf-body"></div></div><div class="lv-jump"></div>`;
  const sc = $('.lf-scroll', host), body = $('.lf-body', host), head = $('.lf-head', host), jump = $('.lv-jump', host), clear = $('.lf-clear', host);
  let key = '', rows = [], eras = [], sel = null, cur = -1, raf = 0;
  const pct = (e, y) => ((y - e.a) / (e.b - e.a)) * 100;
  const yrs = (l) => (l.early ? `Years ${fromAdam(l.a)}–${fromAdam(l.b)}` : l.ever ? 'c. 2 BC – AD 33' : ctx.span(l.a, l.b));
  function build() {
    body.replaceChildren(); rows = []; eras = []; cur = -1;
    ERAS.forEach((e, ei) => {
      const sec = h('section', 'lf-era'), top = h('div', 'lf-eh', `<b>${esc(e.t)}</b><small>${e.list.length} ${e.list.length === 1 ? 'life' : 'lives'}</small>`); sec.append(top);
      for (const l of e.list) {
        const y = lifeYears(l), left = pct(e, l.a), w = Math.max(5, pct(e, l.b) - left), r = h('div', `lf-row k${l.k}${l.taken ? ' taken' : ''}`), c = lit(l);
        r.style.setProperty('--c', c); r.style.setProperty('--l', `${Math.min(left, 100 - w)}%`); r.style.setProperty('--w', `${w}%`);
        r.innerHTML = `<div class="lf-t"><b>${esc(l.n)}</b>${y ? `<em>${y} years</em>` : ''}<small>${esc(yrs(l))}</small></div><div class="lf-track"><i class="lf-band"></i><i class="lf-bar"></i></div>${l.line ? `<p>${esc(l.line)}</p>` : ''}`;
        r.setAttribute('role', 'button'); r.tabIndex = 0; r._l = l; r._e = e; r.onclick = () => pick(l); r.onkeydown = (q) => { if (q.key === 'Enter' || q.key === ' ') { q.preventDefault(); pick(l); } };
        rows.push(r); sec.append(r);
      }
      body.append(sec); eras.push(sec);
    });
    jump.replaceChildren(...ERAS.map((e, i) => { const b = h('button', '', esc(e.s)); b.onclick = () => go(eras[i].offsetTop - 2); return b; }));
    paintSel(); measure();
  }
  const go = (top) => sc.scrollTo({ top, behavior: calm() ? 'auto' : 'smooth' });
  // first tap picks a life (and shows who lived with them); tapping the picked life again opens its page
  function pick(l) { if (sel === l) { ctx.sheets.life(l); return; } sel = l; paintSel(); }
  clear.onclick = () => { sel = null; paintSel(); };
  function paintSel() {
    body.classList.toggle('pick', !!sel); clear.hidden = !sel;
    const met = sel ? new Set(LIVES.filter((x) => x.a < sel.b && x.b > sel.a)) : null;
    for (const r of rows) {
      const l = r._l, on = !!sel && met.has(l), me = l === sel; r.classList.toggle('me', me); r.classList.toggle('with', on && !me);
      const band = r.firstElementChild.nextElementSibling.firstElementChild, e = r._e;
      if (on && !me) { const a = Math.max(sel.a, e.a), b = Math.min(sel.b, e.b), x = pct(e, a); band.style.left = `${x}%`; band.style.width = `${Math.max(1.5, pct(e, b) - x)}%`; band.style.display = 'block'; } else band.style.display = 'none';
      const p = r.lastElementChild; if (p.tagName === 'P') p.hidden = !me;
    }
    paintHead(true);
  }
  let tops = [];
  const measure = () => { tops = eras.map((s) => s.offsetTop); };
  function paintHead(force) {
    raf = 0; if (!tops.length) return; const y = sc.scrollTop + 24; let n = 0; tops.forEach((t, i) => { if (t <= y) n = i; });
    if (sc.scrollTop > 0 && sc.scrollTop + sc.clientHeight > sc.scrollHeight - 4) n = ERAS.length - 1;
    const k = `${n}|${sel?.n}`; if (!force && k === `${cur}|${head._s}`) return; head._s = sel?.n;
    const e = ERAS[n], t = $('b', head), s = $('small', head), tt = sel ? sel.n : 'Who lived when', ss = sel ? `${yrs(sel)} · ${LIVES.filter((x) => x !== sel && x.a < sel.b && x.b > sel.a).length} alive with them` : 'Tap a life to see who lived alongside';
    head.classList.toggle('pick', !!sel); if (t.textContent !== tt) { t.textContent = tt; if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); } if (s.textContent !== ss) s.textContent = ss;
    if (n !== cur) { cur = n; [...jump.children].forEach((b, q) => { b.classList.toggle('on', q === n); if (q === n) jump.scrollTo({ left: b.offsetLeft - (jump.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); }); }
  }
  sc.addEventListener('scroll', () => { raf ||= requestAnimationFrame(() => paintHead()); }, { passive: true });
  const ro = new ResizeObserver(() => { measure(); paintHead(); }); ro.observe(body);
  const to = (name) => { const r = rows.find((q) => q._l.n === name); if (!r) return; sel = r._l; paintSel(); requestAnimationFrame(() => go(Math.max(0, r.offsetTop - 120))); };
  return {
    show(opt) { const k = P.bg + P.ink + P.ts + P.ui; if (k !== key) { key = k; build(); } if (opt?.n) to(opt.n); requestAnimationFrame(() => { measure(); paintHead(true); }); },
    hide() {}, theme() { if (key) { key = ''; const t = sc.scrollTop; build(); sc.scrollTop = t; } }, top: () => go(0), to, destroy() { ro.disconnect(); },
  };
}
