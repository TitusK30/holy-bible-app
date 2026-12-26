// The seven churches of Revelation 2 and 3: one card at a time, or side by side, one question at a time.
import { CHURCHES, CHURCH_ROWS } from './study.js';
import { P, $, h, esc, hue, clamp, calm, seg, ICON } from './fx.js';

const AXIS = [[1, 0], [4, 26], [6.8, 38], [16, 56], [19, 68], [19.7, 76], [20.8, 90]]; // busy centuries get more room
const at = (c) => { let i = 1; while (i < AXIS.length - 1 && c > AXIS[i][0]) i++; const [a, x] = AXIS[i - 1], [b, y] = AXIS[i]; return x + ((y - x) * (c - a)) / (b - a); };
const ASKS = [['when', 'When'], ...CHURCH_ROWS];
export function churchView(host, ctx) {
  host.innerHTML = `<div class="ch-bar"></div><div class="ch-one"><div class="ch-cards"></div><div class="lv-jump"></div></div><div class="ch-cmp" hidden><div class="ch-rows panel-body"></div><div class="lv-jump"></div></div>`;
  const one = $('.ch-one', host), cards = $('.ch-cards', host), names = $('.lv-jump', one), cmp = $('.ch-cmp', host), rowsEl = $('.ch-rows', host), asks = $('.lv-jump', cmp); let cur = 0, row = 'when', own = 0, spy = 0, built = false;
  const view = seg([['one', 'One by one'], ['all', 'Side by side']], localStorage.getItem('storyCh') === 'all' ? 'all' : 'one', (v) => { localStorage.setItem('storyCh', v); mode(); }, 'View'); $('.ch-bar', host).append(view.el);
  const col = (c) => `--c:${hue(c.hue)};--t:${hue(c.hue, 1, P.dark ? 8 : -9)}`, soft = () => (calm() ? 'auto' : 'smooth');
  const light = (el, n) => [...el.children].forEach((b, i) => { b.classList.toggle('on', i === n); if (i === n) el.scrollTo({ left: b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2, behavior: soft() }); });
  function build() {
    built = true;
    cards.replaceChildren(...CHURCHES.map((c, i) => { const e = h('article', 'ch-card'); e.style.cssText = col(c); e.append(face(c, i)); return e; }));
    names.replaceChildren(...CHURCHES.map((c, i) => { const b = h('button', '', c.n); b.onclick = () => go(i); return b; }));
    asks.replaceChildren(...ASKS.map(([k, t]) => { const b = h('button', '', esc(t)); b.onclick = () => { row = k; rows(); }; return b; }));
    rows(); light(names, cur);
  }
  function face(c, i) {
    const f = document.createDocumentFragment(); f.append(h('div', 'ch-h', `<em>${i + 1}</em><div><b>${c.n}</b><small>${esc(c.kind)}</small></div>`), h('div', 'ch-when', `${esc(c.when)}<br><span>The name means: ${esc(c.means.charAt(0).toLowerCase() + c.means.slice(1))}</span>`));
    for (const [k, t] of CHURCH_ROWS) { const x = c[k], b = h('button', `ch-r ${k}`, `<small>${t}</small><span>${x ? esc(x.t) : k === 'bad' ? 'Nothing at all' : 'Nothing named'}</span>${x ? `<em>${esc(ctx.label(x.r[0]).replace(/^\D+ /, ''))}</em>` : ''}`); if (x) b.onclick = () => ctx.peek(x.r); else b.disabled = true; f.append(b); }
    const d = ctx.sheets.deep(c.notes, c.ls); const m = h('button', '', `${ICON.fit}Map`); m.onclick = () => ctx.openStory('map', { id: 'seven', u: (i + 1) / 7.6, still: true, stop: c.n }); d.append(m); f.append(h('p', 'ch-about', esc(c.about)), d); return f;
  }
  // Side by side: one question at a time, all seven answers under each other. "When" is the ribbon of church history.
  function rows() {
    light(asks, ASKS.findIndex(([k]) => k === row)); rowsEl.scrollTop = 0;
    if (row === 'when') { rowsEl.replaceChildren(ribbon()); return; }
    rowsEl.replaceChildren(...CHURCHES.map((c, i) => { const x = c[row], b = h('button', 'ch-line' + (x ? '' : ' none'), `<em>${i + 1}</em><span><b>${c.n}</b><i>${x ? esc(x.t) : row === 'bad' ? 'Nothing at all' : 'Nothing named'}</i></span>`); b.style.cssText = `${col(c)};--i:${i}`; b.onclick = () => (x ? ctx.peek(x.r) : open(i)); return b; }));
  }
  function ribbon() {
    const r = h('div', 'ch-rib', `${CHURCHES.map((c) => { const a = at(c.from), b = c.to ? at(c.to) : 100; return `<button style="${col(c)}"><b>${c.n}</b><small>${esc(c.when)}</small><span><i class="${c.to ? '' : 'on-on'}" style="left:${a}%;width:${b - a}%"></i></span></button>`; }).join('')}<div class="ch-ax">${[[1.95, 'AD 100'], [4.1, '300s'], [6.8, '500s'], [16.1, '1500s'], [19.1, '1800s']].map(([c, t]) => `<i style="left:${at(c)}%">${t}</i>`).join('')}<i class="end">He comes</i></div>`);
    r.querySelectorAll('button').forEach((b, i) => { b.onclick = () => open(i); }); return r;
  }
  const open = (i) => { cur = i; view.set('one'); localStorage.setItem('storyCh', 'one'); mode(); };
  const X = (i) => cards.children[i].offsetLeft - (cards.clientWidth - cards.children[i].offsetWidth) / 2;
  function go(i, quick) { cur = clamp(i, 0, 6); own = Date.now(); light(names, cur); cards.scrollTo({ left: X(cur), behavior: quick ? 'auto' : soft() }); }
  cards.addEventListener('scroll', () => { spy ||= requestAnimationFrame(() => { spy = 0; if (Date.now() - own < 600) return; let b = 0; for (let i = 0; i < 7; i++) if (Math.abs(X(i) - cards.scrollLeft) < Math.abs(X(b) - cards.scrollLeft)) b = i; if (b !== cur) { cur = b; light(names, cur); } }); }, { passive: true });
  cards.addEventListener('pointerdown', () => { own = 0; });
  function mode() { const o = view.value === 'one'; one.hidden = !o; cmp.hidden = o; if (o) go(cur, true); else light(asks, ASKS.findIndex(([k]) => k === row)); }
  return { show(opt) { if (!built) build(); if (opt?.n != null) { cur = opt.n; view.set('one'); } mode(); requestAnimationFrame(() => { view.set(view.value); if (view.value === 'one') go(cur, true); }); }, hide() {}, theme() { if (built) { build(); mode(); } }, destroy() {}, go, top: () => { if (view.value === 'one') { host.querySelectorAll('.ch-card').forEach((c) => { c.scrollTop = 0; }); go(0); } else rowsEl.scrollTo({ top: 0, behavior: soft() }); } };
}
