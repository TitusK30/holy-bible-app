// The life of Christ in order: four coloured lines run down the page and light up where each Gospel tells the event.
import { HARMONY } from './data.js';
import { P, $, h, esc, hue, calm } from './fx.js';
export const GOSPELS = [['Mat', 'Matthew', 350], ['Mrk', 'Mark', 30], ['Luk', 'Luke', 150], ['Jhn', 'John', 215]];

export function gospelsView(host, ctx) {
  host.innerHTML = '<div class="gv-head"></div><div class="gv-scroll panel-body"><div class="gv-list"></div></div>';
  const head = $('.gv-head', host), list = $('.gv-list', host), sc = $('.gv-scroll', host); let only = null;
  const parts = HARMONY.filter((x) => x.part).map((x) => x.part);
  function build() {
    head.replaceChildren(); const lines = h('div', 'gv-keys');
    GOSPELS.forEach(([b, n, c], i) => { const k = h('button', 'gv-key', `<i></i><span>${n}</span>`); k.style.setProperty('--c', hue(c)); k.setAttribute('aria-pressed', only === i); k.onclick = () => { only = only === i ? null : i; filter(); }; lines.append(k); });
    const pp = h('div', 'gv-parts'); parts.forEach((x, i) => { const b = h('button', '', esc(x)); b.onclick = () => { const s = list.querySelectorAll('.gv-part')[i]; sc.scrollTo({ top: s.offsetTop - 6, behavior: calm() ? 'auto' : 'smooth' }); }; pp.append(b); }); head.append(lines, pp);
    list.replaceChildren(); let row = 0;
    for (const x of HARMONY) {
      if (x.part) { list.append(h('div', 'gv-part', `<span>${esc(x.part)}</span>`)); continue; }
      const cnt = x.g.filter(Boolean).length, e = h('button', `gv-row n${cnt}`, `<span class="gv-dots">${x.g.map((g, i) => `<i class="${g ? 'on' : ''}" style="--c:${hue(GOSPELS[i][2])}"></i>`).join('')}</span><span class="gv-t"><b>${esc(x.t)}</b><small>${x.pl ? esc(x.pl) : ''}</small></span>`);
      e._x = x; e.onclick = () => ctx.sheets.harmony(x); list.append(e); row++;
    }
    io?.disconnect(); io = new IntersectionObserver((es) => { for (const q of es) if (q.isIntersecting) { q.target.classList.add('in'); io.unobserve(q.target); } }, { root: sc, rootMargin: '0px 0px -30px 0px' }); list.querySelectorAll('.gv-row').forEach((e) => io.observe(e)); filter();
  }
  let io = null, spy = 0;
  function filter() { head.querySelectorAll('.gv-key').forEach((k, i) => { k.setAttribute('aria-pressed', only === i); k.classList.toggle('dim', only != null && only !== i); }); list.style.setProperty('--only', only ?? -1); list.querySelectorAll('.gv-row').forEach((e) => e.classList.toggle('off', only != null && !e._x.g[only])); list.className = 'gv-list' + (only != null ? ' only only' + only : ''); paintParts(); }
  function paintParts() { spy = 0; const s = [...list.querySelectorAll('.gv-part')]; let i = 0; s.forEach((e, k) => { if (e.offsetTop - 60 <= sc.scrollTop) i = k; }); head.querySelectorAll('.gv-parts button').forEach((b, k) => { const on = k === i; if (on && !b.classList.contains('on')) b.parentElement.scrollTo({ left: b.offsetLeft - 60, behavior: calm() ? 'auto' : 'smooth' }); b.classList.toggle('on', on); }); }
  sc.addEventListener('scroll', () => { spy ||= requestAnimationFrame(paintParts); }, { passive: true });
  let built = false;
  return { show() { if (!built) { built = true; build(); } }, hide() {}, theme() { if (built) { const t = sc.scrollTop; build(); sc.scrollTop = t; } }, destroy() { io?.disconnect(); } };
}
