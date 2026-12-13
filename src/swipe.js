// Hold and drag a row to the left to show a Delete button inside it (only one open at a time).
// Works on rows and on whole cards (taps on things inside a card still work; onTap is optional).
// A tap on an open row closes it; a tap on a closed row opens the topic.
export function swipeToDelete(wrap, front, onTap) {
  const W = 92;
  let x0 = 0, y0 = 0, base = 0, x = 0, lock = null, id = null, moved = false;
  const set = (v, anim) => { x = v; front.style.transition = anim ? '' : 'none'; front.style.transform = v ? `translateX(${v}px)` : ''; wrap.classList.toggle('open', v < 0); };
  const closeOthers = () => document.querySelectorAll('.topic-sw.open').forEach((o) => { if (o !== wrap) o._close?.(); });
  wrap._close = () => set(0, true);
  front.addEventListener('pointerdown', (e) => { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; base = x; lock = null; moved = false; });
  front.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!lock && Math.hypot(dx, dy) > 8) {
      lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (lock === 'x') { try { front.setPointerCapture(id); } catch {} closeOthers(); }
    }
    if (lock !== 'x') return;
    moved = true;
    const v = Math.min(0, base + dx);
    set(v < -W ? -W - (-W - v) / 4 : v, false);
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (lock === 'x') set(x < -W / 2 ? -W : 0, true);
  };
  front.addEventListener('pointerup', end);
  front.addEventListener('pointercancel', end);
  front.addEventListener('click', (e) => {
    if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
    if (wrap.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); set(0, true); return; }
    if (document.querySelector('.topic-sw.open')) { e.preventDefault(); e.stopPropagation(); closeOthers(); return; }
    onTap?.();
  }, true);
}
