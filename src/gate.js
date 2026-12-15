// Launch gate: runs before the rest of the app starts (main.js imports it first, and its top-level
// await holds back every later module). On a cold open it asks the server for version.json; if the
// server has a newer build it lets the new service worker install, then reloads ONCE, before any
// content is drawn, so the first open already shows the newest build. Offline, slow or failing
// network: gives up after a short wait and starts the installed version right away. Never reloads
// after the app has started, so reading/listening is never interrupted.
/* global __BUILD__ */
const WAIT_CHECK = 1500;   // max wait for the version check
const WAIT_INSTALL = 5000; // max wait for the new build to install

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gate() {
  if (!('serviceWorker' in navigator) || typeof __BUILD__ === 'undefined' || !navigator.onLine) return;
  const ctl = new AbortController();
  let remote;
  try {
    const t = setTimeout(() => ctl.abort(), WAIT_CHECK);
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store', signal: ctl.signal });
    clearTimeout(t);
    remote = (await r.json()).build;
  } catch (e) { return; }
  if (!remote || remote === __BUILD__) { try { sessionStorage.removeItem('gateTry'); } catch (e) {} return; }
  // Only one attempt per target build, so a stuck install can never cause a reload loop.
  try { if (sessionStorage.getItem('gateTry') === remote) return; sessionStorage.setItem('gateTry', remote); } catch (e) { return; }
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return;
  const done = new Promise((resolve) => {
    // With skipWaiting + clientsClaim the new worker takes control as soon as it has installed.
    navigator.serviceWorker.addEventListener('controllerchange', () => resolve(true), { once: true });
  });
  reg.update().catch(() => {});
  if (await Promise.race([done, sleep(WAIT_INSTALL).then(() => false)])) {
    location.reload();
    await new Promise(() => {}); // hold the app back until the reload replaces this page
  }
}

await gate();
