// Trial: on the Bible tab the WHOLE PAGE scrolls (not an inner box), so iOS's native
// "tap the status bar to scroll to top" works. Everything else keeps the old inner-scroll layout.
export function initDocScroll(panel, list, isBibleTab) {
  let on = false, timer = 0;
  const want = () => panel.classList.contains('on') && isBibleTab();
  const enable = () => {
    if (on || !want()) return;
    const t = list.scrollTop;
    on = true;
    document.documentElement.classList.add('doc-scroll');
    list.scrollTop = 0;
    window.scrollTo(0, t);
  };
  const disable = () => {
    if (!on) return;
    const y = window.scrollY;
    on = false;
    document.documentElement.classList.remove('doc-scroll');
    window.scrollTo(0, 0);
    list.scrollTop = y;
  };
  const sync = () => {
    clearTimeout(timer);
    if (!want()) disable();
    else if (!on) timer = setTimeout(enable, 480); // let the slide-in finish first
  };
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
  return { sync, isOn: () => on, toTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }) };
}
