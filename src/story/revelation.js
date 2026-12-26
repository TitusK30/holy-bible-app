// The end of the age, as the Life-study of Revelation and the footnotes lay it out: in order, as a chart of who is
// where, and as the three sevens (seals, trumpets, bowls), each opening out of the one before.
import { PHASES, END, LANES, CELLS, SEVENS, endOf } from './study.js';
import { P, $, h, esc, hue, clamp, calm, seg, swipe } from './fx.js';

const G = { // small line drawings
  throne: 'M7 20v-6h10v6M7 14V5h10v9M4.5 14h15', horse: 'M5 20c0-6 2-8 5-9l-1-4 3-3 1 2c4 1 6 4 6 8l-3-1c0 3-1 4-1 7', cry: 'M12 4v9M12 17.500v.5M5 20h14', scroll: 'M7 4h11v13a3 3 0 0 1-3 3H6M7 4a2 2 0 0 0-2 2v2h3M10 9h5M10 13h5', up: 'M12 20V5M6 11l6-6 6 6', wheat: 'M12 21V9M12 9c-3 0-4-2-4-4 3 0 4 2 4 4zM12 9c3 0 4-2 4-4-3 0-4 2-4 4zM12 15c-3 0-4-2-4-4 3 0 4 2 4 4zM12 15c3 0 4-2 4-4-3 0-4 2-4 4z', quake: 'M3 13h4l2-6 3 11 3-8 2 3h4', seal: 'M12 4l6 3v5c0 4-3 6.5-6 8-3-1.5-6-4-6-8V7zM9 12l2 2 4-4', horn: 'M4 10v4h3l8 5V5l-8 5zM18 9c1.5 2 1.5 4 0 6', fall: 'M12 4v15M6 13l6 6 6-6', abyss: 'M5 6h14M7 10h10M9 14h6M11 18h2', crown: 'M4 17.5 3 8l5 4 4-6 4 6 5-4-1 9.500z', mark: 'M9 5 7 19M17 5l-2 14M5 9.500h14M4.5 14.500h14', ruin: 'M4 20h16M6 20V9l3-2v13M14 20v-8l4 2v6M9 11l5-4', two: 'M8 4v16M16 4v16M5 20h6M13 20h6M6 7l2-3 2 3M14 7l2-3 2 3', wing: 'M4 16c8 0 14-4 16-11-6 0-9 1-11 4M9 9c-2 2-4 4-5 7', angel: 'M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 10c-2 3-3 6-3 10h6c0-4-1-7-3-10zM10 12C7 11 5 9 4 6M14 12c3-1 5-3 6-6', harp: 'M7 20V5c5 0 10 3 10 8 0 4-4 7-10 7M10 6.500v13M13 8v11', scale: 'M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z', bowl: 'M4 10h16c0 5-3.5 8-8 8s-8-3-8-8zM9 21h6', rings: 'M9 9a5.5 5.5 0 1 0 0 11A5.5 5.5 0 0 0 9 9zM15 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z', sword: 'M12 3v13M8 16h8M12 16v5M10 5l2-2 2 2', star: 'M12 4l7 12H5zM12 20 5 8h14z', chain: 'M9 12h6M10 8H8a4 4 0 0 0 0 8h2M14 8h2a4 4 0 0 1 0 8h-2', fire: 'M12 21c-4 0-6-2.5-6-6 0-4 4-5 4-10 4 2 8 6 8 10 0 3.5-2 6-6 6z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.400M5.6 18.4 7 17M17 7l1.4-1.4', city: 'M4 20V10h4V6h8v4h4v10zM10 20v-4a2 2 0 0 1 4 0v4', river: 'M4 8c3 0 3-2 6-2s3 2 6 2 3-2 4-2M4 13c3 0 3-2 6-2s3 2 6 2 3-2 4-2M4 18c3 0 3-2 6-2s3 2 6 2 3-2 4-2',
};
export const glyph = (k) => `<svg viewBox="0 0 24 24"><path d="${G[k] || G.scroll}"/></svg>`;
const col = (x) => `--c:${hue(x)};--t:${hue(x, 1, P.dark ? 8 : -9)};--s:${hue(x, P.dark ? 0.2 : 0.13)}`;

export function revelationView(host, ctx) {
  host.innerHTML = `<div class="re-bar"></div><div class="re-order"><div class="re-steps"></div><div class="re-list panel-body"></div></div><div class="re-chart panel-body" hidden></div><div class="re-sev panel-body" hidden></div>`;
  const order = $('.re-order', host), steps = $('.re-steps', host), list = $('.re-list', host), chart = $('.re-chart', host), sev = $('.re-sev', host); let key = '', spy = 0, pick = [0, 0];
  const views = ['order', 'chart', 'sevens'], saved = localStorage.getItem('storyRev');
  const view = seg([['order', 'In order'], ['chart', 'Chart'], ['sevens', 'The sevens']], views.includes(saved) ? saved : 'order', (v) => { localStorage.setItem('storyRev', v); mode(); }, 'View'); $('.re-bar', host).append(view.el);
  function build() { buildOrder(); buildChart(); buildSevens(); }
  // ---------- in order ----------
  function buildOrder() {
    steps.innerHTML = PHASES.map((p) => `<button style="${col(p.hue)};flex:${END.filter((e) => e.ph === p).length + 1}" aria-label="${esc(p.name)}"></button>`).join(''); steps.querySelectorAll('button').forEach((b, i) => { b.onclick = () => list.scrollTo({ top: list.children[i].offsetTop, behavior: calm() ? 'auto' : 'smooth' }); });
    list.replaceChildren(...PHASES.map((p) => {
      const s = h('section', 're-ph', `<header><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></header>`); s.style.cssText = col(p.hue);
      for (const e of END.filter((x) => x.ph === p)) { const b = h('button', `re-it s${e.s}`, `<i>${glyph(e.ic)}</i><span><b>${esc(e.t)}</b><small>${esc(e.line)}</small></span>`); b.onclick = () => ctx.sheets.end(e); b.dataset.id = e.id; s.append(b); }
      return s;
    }), h('p', 're-end', 'The order follows the Life-study of Revelation and the footnotes. No dates are given, because no one knows the day or the hour (Matt. 24:36).'));
    sync();
  }
  function sync() { spy = 0; const y = list.scrollTop + 60; let c = 0; for (let i = 0; i < PHASES.length; i++) if (list.children[i]?.offsetTop <= y) c = i; [...steps.children].forEach((b, i) => { b.classList.toggle('on', i === c); b.classList.toggle('done', i < c); }); }
  list.addEventListener('scroll', () => { spy ||= requestAnimationFrame(sync); }, { passive: true });
  // ---------- the chart ----------
  function buildChart() {
    const g = h('div', 're-grid'); g.append(h('div', 'rc-0'));
    PHASES.forEach((p, i) => { const e = h('button', 'rc-h', `<b>${esc(p.short)}</b>`); e.style.cssText = `${col(p.hue)};grid-column:${i + 2}`; e.onclick = () => { view.set('order'); localStorage.setItem('storyRev', 'order'); mode(); list.scrollTop = list.children[i].offsetTop; }; g.append(e); });
    LANES.forEach((l, i) => { const e = h('div', 'rc-l', esc(l.n)); e.style.cssText = `${col(l.hue)};grid-row:${i + 2}`; g.append(e); });
    CELLS.forEach((c) => { const e = h('button', 'rc-c', `<span>${esc(c.t)}</span>`); e.style.cssText = `${col(LANES[c.l].hue)};grid-row:${c.l + 2};grid-column:${c.a + 2}/${c.b + 3}`; e.onclick = () => ctx.sheets.end(endOf(c.id)); g.append(e); });
    const w = h('i', 'rc-day'); w.style.cssText = `${col(PHASES[3].hue)};grid-column:5;grid-row:2/9`; g.append(w); chart.replaceChildren(g);
  }
  // ---------- the sevens ----------
  function buildSevens() {
    const w = h('div', 'sv'); SEVENS.forEach((s, r) => {
      if (r) w.append(h('div', 'sv-f', `<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M88 0H98C98 16 100 14 100 30H0C0 12 88 18 88 0z"/></svg><span>The seventh ${SEVENS[r - 1].one.toLowerCase()} opens the seven ${s.name.toLowerCase()}</span>`)); w.lastChild?.style?.setProperty('--c', hue(s.hue, P.dark ? 0.26 : 0.18));
      const row = h('div', 'sv-row', `<div class="sv-n"><b>${s.name}</b><small>${esc(s.when)}</small></div>`), g = h('div', 'sv-g'); row.style.cssText = col(s.hue);
      s.list.forEach((x, i) => { const b = h('button', x.col ? 'hc' : '', `${i + 1}`); b.setAttribute('aria-label', `${s.one} ${i + 1}: ${x.t}`); if (x.col) { b.style.setProperty('--h', x.col); b.style.setProperty('--hi', /f2|a9/.test(x.col) ? '#2b2722' : '#fff'); } b.onclick = () => { if (pick[0] === r && pick[1] === i) ctx.sheets.seven(SEVENS[r], i); else choose(r, i); }; g.append(b); }); row.append(g); w.append(row);
    });
    const card = h('button', 'sv-card', '<small></small><b></b><span></span>'); card.onclick = () => ctx.sheets.seven(SEVENS[pick[0]], pick[1]);
    const go = (d) => { const n = clamp(pick[0] * 7 + pick[1] + d, 0, 20); choose(Math.floor(n / 7), n % 7); }; swipe(card, go);
    sev.replaceChildren(w, h('div', 'sv-cw')); $('.sv-cw', sev).append(card); choose(...pick, true);
  }
  function choose(r, i, quiet) { pick = [r, i]; const s = SEVENS[r], x = s.list[i], c = $('.sv-card', sev); [...sev.querySelectorAll('.sv-g')].forEach((g, k) => [...g.children].forEach((b, n) => { b.classList.toggle('on', k === r && n === i); b.classList.toggle('done', k * 7 + n < r * 7 + i); })); c.parentElement.style.cssText = col(s.hue); $('small', c).textContent = `${s.one} ${i + 1}`; $('b', c).textContent = x.t; $('span', c).textContent = x.line; if (!quiet && !calm()) c.animate([{ opacity: 0.2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 230, easing: 'ease-out' }); }
  function mode() { const v = view.value; order.hidden = v !== 'order'; chart.hidden = v !== 'chart'; sev.hidden = v !== 'sevens'; if (v === 'order') sync(); }
  return { show(opt) { const k = P.bg + P.ink; if (k !== key) { key = k; build(); } if (opt?.id) { view.set('order'); mode(); requestAnimationFrame(() => { const e = $(`[data-id="${opt.id}"]`, list); if (e) { list.scrollTop = e.offsetTop - 90; e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1600); } }); } else mode(); requestAnimationFrame(() => view.set(view.value)); }, hide() {}, theme() { key = P.bg + P.ink; const t = list.scrollTop; build(); list.scrollTop = t; }, destroy() {}, choose };
}
