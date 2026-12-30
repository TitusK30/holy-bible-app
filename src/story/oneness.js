// Churches > Oneness: a written summary of the oneness message. It lives inside the encrypted study themes, so it only
// shows on a phone where the themes are turned on; everyone else sees a quiet note and nothing else.
import { parseRefs } from './data.js';
import { h, esc, hue, calm } from './fx.js';
import { themeSummary } from '../themes.js';

export function onenessView(host, ctx) {
  host.innerHTML = '<div class="oe panel-body"><div class="oe-in"></div></div><div class="lv-jump"></div>';
  const sc = host.querySelector('.oe'), box = host.querySelector('.oe-in'), jump = host.querySelector('.lv-jump'); let key = '', secs = [], spy = 0;
  const soft = () => (calm() ? 'auto' : 'smooth');
  function build() {
    const s = themeSummary('oneness'); key = s ? JSON.stringify(s).length + ':on' : 'off'; box.replaceChildren(); jump.replaceChildren(); secs = [];
    if (!s) { box.append(h('div', 'oe-lock', '<b>Oneness</b><p>This page is private to your phone. It shows here once your study themes are turned on.</p>')); jump.hidden = true; return; }
    jump.hidden = false;
    box.append(h('div', 'oe-top', `<small>The church</small><b>${esc(s.title)}</b><p>${esc(s.lead)}</p>`));
    s.parts.forEach((x, i) => {
      const c = hue((200 + i * 31) % 360), e = h('section', 'oe-sec'); e.style.setProperty('--c', c);
      e.append(h('div', 'oe-h', `<em>${i + 1}</em><b>${esc(x.h)}</b>`));
      for (const t of x.p) e.append(h('p', '', esc(t)));
      const refs = parseRefs(x.r); if (refs.length) { const w = h('div', 'oe-refs'); for (const r of refs) { const b = h('button', '', esc(ctx.label(r))); b.onclick = () => ctx.peek([r]); w.append(b); } e.append(w); }
      secs.push(e); box.append(e);
      const b = h('button', '', `${i + 1}`); b.setAttribute('aria-label', x.h); b.onclick = () => sc.scrollTo({ top: e.offsetTop - 8, behavior: soft() }); jump.append(b);
    });
    box.append(h('div', 'oe-end', `<p>${esc(s.end)}</p>`)); sync();
  }
  function sync() { spy = 0; if (!secs.length) return; const y = sc.scrollTop + 60; let k = 0; secs.forEach((e, i) => { if (e.offsetTop <= y) k = i; }); [...jump.children].forEach((b, i) => b.classList.toggle('on', i === k)); }
  sc.addEventListener('scroll', () => { spy ||= requestAnimationFrame(sync); }, { passive: true });
  const again = () => { if (key) { const t = sc.scrollTop; build(); sc.scrollTop = t; } };
  window.addEventListener('themes-changed', again);
  return { show() { const s = themeSummary('oneness'); if (!key || key !== (s ? JSON.stringify(s).length + ':on' : 'off')) build(); }, hide() {}, theme() { again(); }, destroy() { window.removeEventListener('themes-changed', again); }, top: () => sc.scrollTo({ top: 0, behavior: soft() }) };
}
