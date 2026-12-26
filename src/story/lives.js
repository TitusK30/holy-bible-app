// Adam to Joseph: every lifetime from Genesis 5 and 11 on one screen. Drag across to see who was alive together.
import { LIVES, FLOOD } from './data.js';
import { P, $, h, esc, hue, clamp, calm, tween, lerp, poke } from './fx.js';

const MAX = 2400;
export function livesView(host, ctx) {
  host.innerHTML = `<div class="lv-top"><div><b class="lv-y"></b><small>years from Adam</small></div><div class="lv-n"><b></b><small>alive together</small></div></div><div class="lv-stage"><div class="lv-rows"></div><div class="lv-flood"><span>The flood</span></div><div class="lv-line"><i></i></div></div>`;
  const stage = $('.lv-stage', host), rows = $('.lv-rows', host), line = $('.lv-line', host), flood = $('.lv-flood', host); let yr = 0, seen = false, held = null, stop = null;
  const PAD = 14, x = (y) => PAD + (y / MAX) * (stage.clientWidth - PAD * 2);
  function build() {
    rows.replaceChildren(); LIVES.forEach((l, i) => {
      const e = h('button', 'lv-row', `<span class="lv-bar"></span><span class="lv-name">${esc(l.n)}<small>${l.b - l.a}</small></span>`); e._l = l; e.style.setProperty('--c', hue((262 + i * 14) % 360)); e.style.setProperty('--i', i);
      e.onclick = () => { if (moved) return; ctx.sheets.life(l); }; rows.append(e);
    }); size();
  }
  function size() { if (!stage.clientWidth) return; const rh = clamp(stage.clientHeight / (LIVES.length + 1), 21, 34); stage.style.setProperty('--rh', `${rh}px`); rows.querySelectorAll('.lv-row').forEach((e) => { const l = e._l, a = x(l.a), w = x(l.b) - a, b = $('.lv-bar', e), n = $('.lv-name', e); b.style.left = `${a}px`; b.style.width = `${w}px`; b.classList.toggle('taken', l.taken); const nw = n.offsetWidth; const inside = w > nw + 14; n.classList.toggle('in', inside); n.style.left = `${inside ? a + 9 : l.a > MAX * 0.45 ? a - nw - 7 : a + w + 7}px`; }); flood.style.left = `${x(FLOOD)}px`; set(yr); }
  function set(y) {
    yr = clamp(y, 0, 2369); line.style.transform = `translateX(${x(yr)}px)`; let n = 0; rows.querySelectorAll('.lv-row').forEach((e) => { const on = yr >= e._l.a && yr <= e._l.b; if (on) n++; e.classList.toggle('alive', on); });
    $('.lv-y', host).textContent = Math.round(yr); $('.lv-n b', host).textContent = n; flood.classList.toggle('near', Math.abs(yr - FLOOD) < 25);
  }
  let moved = false, down = null; stage.style.touchAction = 'none';
  const go = (e) => { const r = stage.getBoundingClientRect(); let y = ((e.clientX - r.left - PAD) / (r.width - PAD * 2)) * MAX; if (Math.abs(y - FLOOD) < 14) y = FLOOD; set(y); };
  stage.addEventListener('pointerdown', (e) => { stop?.(); down = [e.clientX, e.clientY]; moved = false; });
  stage.addEventListener('pointermove', (e) => { if (!down) return; if (!moved && Math.abs(e.clientX - down[0]) > 5) { moved = true; stop?.(); try { stage.setPointerCapture(e.pointerId); } catch {} } if (moved) go(e); });
  stage.addEventListener('pointerup', (e) => { if (down && !moved && !e.target.closest('.lv-row .lv-bar, .lv-row .lv-name')) go(e); down = null; setTimeout(() => { moved = false; }, 30); }); stage.addEventListener('pointercancel', () => { down = null; });
  new ResizeObserver(size).observe(stage);
  return { show() { if (!seen) { seen = true; build(); if (!calm()) stop = tween(3400, (t) => set(lerp(0, 1800, t))); else set(1800); } else size(); }, hide() {}, theme() { if (seen) { build(); } }, set, destroy() {} };
}
