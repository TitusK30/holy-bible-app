// The seven churches of Revelation 2 and 3, on a ribbon of church history, one card at a time or side by side.
import { CHURCHES, CHURCH_ROWS } from './study.js';
import { P, $, h, esc, hue, clamp, calm, seg, ICON } from './fx.js';

const AXIS = [[1, 0], [4, 26], [6.8, 38], [16, 56], [19, 68], [19.7, 76], [20.8, 90]]; // busy centuries get more room
const at = (c) => { let i = 1; while (i < AXIS.length - 1 && c > AXIS[i][0]) i++; const [a, x] = AXIS[i - 1], [b, y] = AXIS[i]; return x + ((y - x) * (c - a)) / (b - a); };
export function churchView(host, ctx) {
  host.innerHTML = `<div class="ch-rib"></div><div class="ch-bar"></div><div class="ch-cards"></div><div class="ch-cmp" hidden><div class="sy-chipbar"></div><div class="ch-rows panel-body"></div></div>`;
  const rib = $('.ch-rib', host), cards = $('.ch-cards', host), cmp = $('.ch-cmp', host), rowsEl = $('.ch-rows', host), chips = $('.sy-chipbar', cmp); let cur = 0, row = 'him', lock = 0, built = false;
  const view = seg([['one', 'One by one'], ['all', 'Side by side']], localStorage.getItem('storyCh') === 'all' ? 'all' : 'one', (v) => { localStorage.setItem('storyCh', v); mode(); }, 'View'); $('.ch-bar', host).append(view.el);
  const col = (c) => `--c:${hue(c.hue)};--t:${hue(c.hue, 1, P.dark ? 8 : -9)}`;
  function build() {
    built = true;
    rib.innerHTML = `${CHURCHES.map((c, i) => { const a = at(c.from), b = c.to ? at(c.to) : 100; return `<button data-i="${i}" style="${col(c)}" aria-label="${c.n}, ${esc(c.when)}"><span class="ch-b${c.to ? '' : ' on-on'}" style="left:${a}%;width:${b - a}%"></span><b style="${a > 45 ? `right:${100 - a + 1.5}%` : `left:${b > 99 ? a + 2 : b + 1.5}%`}" class="${a <= 45 && b > 99 ? 'in' : ''}">${c.n}</b></button>`; }).join('')}<div class="ch-ax">${[[1.95, 'AD 100'], [4.1, '300s'], [6.8, '500s'], [16.1, '1500s'], [19.1, '1800s']].map(([c, t]) => `<i style="left:${at(c)}%">${t}</i>`).join('')}<i class="end">He comes</i></div>`;
    rib.querySelectorAll('button').forEach((b) => { b.onclick = () => { go(+b.dataset.i); if (view.value === 'all') ctx.sheets.church(CHURCHES[+b.dataset.i]); }; });
    cards.replaceChildren(...CHURCHES.map((c, i) => { const e = h('article', 'ch-card'); e.style.cssText = col(c); e.append(face(c, i)); return e; }));
    chips.replaceChildren(...CHURCH_ROWS.map(([k, t]) => { const b = h('button', '', esc(t)); b.onclick = () => { row = k; rows(); }; b.dataset.k = k; return b; }));
    rows(); mark();
  }
  function face(c, i) {
    const f = document.createDocumentFragment(); f.append(h('div', 'ch-h', `<em>${i + 1}</em><div><b>${c.n}</b><small>${esc(c.kind)}</small></div>`), h('div', 'ch-when', `${esc(c.when)}<br><span>The name means: ${esc(c.means.charAt(0).toLowerCase() + c.means.slice(1))}</span>`));
    for (const [k, t] of CHURCH_ROWS) { const x = c[k], b = h('button', `ch-r ${k}`, `<small>${t}</small><span>${x ? esc(x.t) : k === 'bad' ? 'Nothing at all' : 'Nothing named'}</span>${x ? `<em>${esc(ctx.label(x.r[0]).replace(/^\D+ /, ''))}</em>` : ''}`); if (x) b.onclick = () => ctx.peek(x.r); else b.disabled = true; f.append(b); }
    const d = ctx.sheets.deep(c.notes, c.ls); const m = h('button', '', `${ICON.fit}Map`); m.onclick = () => ctx.openStory('map', { id: 'seven', u: (i + 1) / 7.6, still: true, stop: c.n }); d.append(m); f.append(h('p', 'ch-about', esc(c.about)), d); return f;
  }
  function rows() { chips.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === row)); rowsEl.replaceChildren(...CHURCHES.map((c, i) => { const x = c[row], b = h('button', 'ch-line' + (x ? '' : ' none'), `<b>${c.n}</b><span>${x ? esc(x.t) : row === 'bad' ? 'Nothing at all' : 'Nothing named'}</span>`); b.style.cssText = `${col(c)};--i:${i}`; b.onclick = () => (x ? ctx.peek(x.r) : ctx.sheets.church(c)); return b; })); }
  function mark() { rib.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === cur && view.value === 'one')); rib.classList.toggle('pick', view.value === 'one'); }
  const X = (i) => cards.children[i].offsetLeft - (cards.clientWidth - cards.children[i].offsetWidth) / 2;
  function go(i, quick) { cur = clamp(i, 0, 6); lock = Date.now(); mark(); if (view.value === 'one') cards.scrollTo({ left: X(cur), behavior: quick || calm() ? 'auto' : 'smooth' }); }
  cards.addEventListener('scroll', () => { if (Date.now() - lock < 550) return; let b = 0; for (let i = 0; i < 7; i++) if (Math.abs(X(i) - cards.scrollLeft) < Math.abs(X(b) - cards.scrollLeft)) b = i; if (b !== cur) { cur = b; mark(); } }, { passive: true });
  function mode() { const one = view.value === 'one'; cards.hidden = !one; cmp.hidden = one; mark(); if (one) go(cur, true); }
  return { show(opt) { if (!built) build(); if (opt?.n != null) { cur = opt.n; view.set('one'); } mode(); requestAnimationFrame(() => { view.set(view.value); if (view.value === 'one') go(cur, true); }); }, hide() {}, theme() { if (built) { build(); mode(); } }, destroy() {}, go, top: () => { if (view.value === 'one') { host.querySelectorAll('.ch-card').forEach((c) => { c.scrollTop = 0; }); go(0); } else rowsEl.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); } };
}
