// Trial: iOS-style "tap the top edge to scroll to top" (PWAs don't get it natively).
// A thin invisible strip over the status-bar area; scrolls whichever scroller is under the page.
const z = document.createElement('div');
z.id = 'tap-top';
document.body.appendChild(z);
z.addEventListener('click', (e) => {
  e.preventDefault();
  const x = innerWidth / 2;
  for (const y of [130, 200, 320]) {
    for (let el = document.elementsFromPoint(x, y).find((n) => n !== z); el && el !== document.body; el = el.parentElement) {
      if (el.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
        el.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
  }
});
