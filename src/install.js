// "Put it on your Home Screen" page. Shown only when the app is opened in regular iPhone/iPad Safari
// (not installed). Installed launches (standalone) and desktop browsers never see it. "Use it in
// Safari instead" remembers the choice. While the page is showing, the rest of the app is held back.
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-500.css';

const KEY = 'installDismissed';

function needsInstall() {
  try {
    if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) return false;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return false;
    return localStorage.getItem(KEY) !== '1';
  } catch (e) { return false; }
}

const STEPS = [
  ['Tap Share in Safari', '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 7.5 12 3.5l4 4M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 18 10.5h-1"/></svg>'],
  ['Tap Add to Home Screen', '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>'],
  ['Open the Bible app from your Home Screen', '<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.6 4.5 5.2v12c2.5-.6 5.5-.2 7.5 1.3 2-1.5 5-1.9 7.5-1.3v-12C17 4.6 14 5 12 6.5zM12 6.5v12"/></svg>'],
];

function show() {
  const css = `
  #install{position:fixed;inset:0;z-index:99999;background:#15130f;color:#e6dfd2;display:flex;flex-direction:column;align-items:center;
    padding:calc(env(safe-area-inset-top) + 48px) 28px calc(env(safe-area-inset-bottom) + 28px);overflow:auto;-webkit-overflow-scrolling:touch;
    font-family:'EB Garamond','New York',ui-serif,Georgia,serif;text-align:center}
  #install .ic{width:84px;height:84px;border-radius:19px;box-shadow:0 8px 30px rgba(0,0,0,.5);margin-bottom:26px}
  #install h1{font-weight:500;font-size:36px;line-height:1.12;margin:0 0 10px;letter-spacing:.2px}
  #install p.sub{margin:0 0 34px;font-size:18px;color:#a79f92;line-height:1.4}
  #install ol{list-style:none;margin:0;padding:0;width:100%;max-width:380px;display:flex;flex-direction:column;gap:12px}
  #install li{display:flex;align-items:center;gap:16px;text-align:left;background:#221f19;border:1px solid rgba(255,240,220,.08);border-radius:18px;padding:16px 18px}
  #install .n{flex:none;width:38px;height:38px;border-radius:50%;background:rgba(211,154,131,.12);display:grid;place-items:center}
  #install .n svg{width:22px;height:22px;fill:none;stroke:#d39a83;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #install .t{font-size:20px;line-height:1.25}
  #install .t b{font-weight:500;color:#d39a83;margin-right:6px}
  #install .sp{flex:1;min-height:24px}
  #install button{margin-top:28px;background:none;border:0;color:#a79f92;font:inherit;font-size:17px;text-decoration:underline;text-underline-offset:4px;padding:10px 14px;cursor:pointer}`;
  const el = document.createElement('div');
  el.id = 'install';
  el.innerHTML = `<style>${css}</style>
    <img class="ic" src="icons/icon-192.png" alt="">
    <h1>Put it on your<br>Home Screen</h1>
    <p class="sub">Open the Bible like any other app.</p>
    <ol>${STEPS.map((s, i) => `<li><span class="n">${s[1]}</span><span class="t"><b>${i + 1}.</b>${s[0]}</span></li>`).join('')}</ol>
    <div class="sp"></div>
    <button type="button">Use it in Safari instead</button>`;
  document.body.appendChild(el);
  document.documentElement.style.background = '#15130f';
  el.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    location.reload();
  });
}

if (needsInstall()) {
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  await new Promise(() => {}); // hold the app back while the page is showing
}
