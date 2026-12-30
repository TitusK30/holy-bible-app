// The life of Christ in order: four coloured lines run down the page and light up where each Gospel tells the event.
import { HARMONY } from './data.js';
import { $, h, esc, hue } from './fx.js';
export const GOSPELS = [['Mat', 'Matthew', 350], ['Mrk', 'Mark', 30], ['Luk', 'Luke', 150], ['Jhn', 'John', 215]];

export function gospelsView(host, ctx) {
  host.innerHTML = '<div class="sy-chipbar mpl-chips"></div><div class="mpl-list panel-body"></div>';
  const chips = $('.mpl-chips', host), box = $('.mpl-list', host); let only = null, built = false;
  function list() {
    chips.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', only === i); b.setAttribute('aria-pressed', only === i); }); box.scrollTop = 0; box.replaceChildren();
    let head = null, n = 0;
    const drop = () => { if (head && !n) head.remove(); };
    for (const x of HARMONY) {
      if (x.part) { drop(); head = h('h3', '', esc(x.part)); n = 0; box.append(head); continue; }
      if (only != null && !x.g[only]) continue; n++;
      const b = h('button', 'mpl-row', `<i></i><span><b>${esc(x.t)}</b><small>${x.pl ? esc(x.pl) : ''}</small></span><em aria-hidden="true">${GOSPELS.map((g, i) => `<u class="${x.g[i] ? 'on' : ''}" style="--g:${hue(g[2])}">${x.g[i] ? ['Mt', 'Mk', 'Lk', 'Jn'][i] : ''}</u>`).join('')}</em>`);
      b.style.setProperty('--c', 'var(--accent)'); b.setAttribute('aria-label', `${x.t}, told in ${GOSPELS.filter((_, i) => x.g[i]).map((g) => g[1]).join(', ')}`); b.onclick = () => ctx.sheets.harmony(x); box.append(b);
    }
    drop();
  }
  function build() {
    chips.replaceChildren(...GOSPELS.map(([b, n, c], i) => { const k = h('button', '', `<i style="background:${hue(c)}"></i>${esc(n)}`); k.onclick = () => { only = only === i ? null : i; list(); }; return k; })); list();
  }
  return { show() { if (!built) { built = true; build(); } }, hide() {}, theme() { if (built) { const t = box.scrollTop; build(); box.scrollTop = t; } }, destroy() {} };
}
