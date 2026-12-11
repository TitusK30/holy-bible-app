// Offline: works out what is saved on this device, and quietly fills in the rest
// in the background so every part of the app opens without a connection.
//
// The fill starts a few seconds after the app opens, downloads two files at a time
// while the page is visible and online, pauses (and resumes later) when it isn't,
// retries failures with back-off, and re-downloads a file when a new build changed it.

export const BASE = import.meta.env.BASE_URL + 'data/';
export const GROUPS = [
  ['text', 'Bible text', 'Recovery Version and KJV', (f) => f === 'books.json' || f.startsWith('rv/') || f.startsWith('text/') || f.startsWith('outlines/')],
  ['notes', 'Footnotes & cross references', 'Every note for all 66 books', (f) => f.startsWith('notes/')],
  ['orig', 'Greek & Hebrew', 'Tap-a-word interlinear and lexicon', (f) => f.startsWith('orig/') || f.startsWith('lex/')],
  ['idx', 'Greek & Hebrew search', 'Search by original word', (f) => f.startsWith('idx/')],
  ['ls', 'Life-study', '1,984 messages', (f) => f === 'ls-map.json' || f === 'ls-sec.json' || f.startsWith('ls/')],
];
const cacheFor = (f) => (f.startsWith('ls') ? 'ls-v1' : 'bible-data-v1');
export const urlOf = (f) => new URL(BASE + f, location.href).href;
const pathOf = (f) => new URL(urlOf(f)).pathname;

let manifestP = null;
export const getManifest = () => (manifestP ||= fetch(BASE + 'manifest.json', { cache: 'no-store' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch(() => { manifestP = null; return null; }));

// Sizes of the files this device saved, so a changed file (new build) gets fetched again.
const SAVED_KEY = 'offSaved';
const savedSizes = () => { try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || {}; } catch { return {}; } };
let saved = null;
let saveTimer = 0;
const noteSaved = (f, size) => {
  (saved ||= savedSizes())[f] = size;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch {} }, 1500);
};

async function cachedSet() {
  const set = new Set();
  if (!('caches' in window)) return set;
  for (const name of await caches.keys()) {
    const c = await caches.open(name);
    for (const r of await c.keys()) set.add(new URL(r.url).pathname);
  }
  return set;
}

export async function appShell() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return { ok: false, why: 'This browser can’t keep the app offline.' };
  const names = await caches.keys();
  const pre = names.find((n) => n.includes('precache'));
  const n = pre ? (await (await caches.open(pre)).keys()).length : 0;
  const ctl = !!navigator.serviceWorker.controller;
  return { ok: ctl && n > 5, n, ctl };
}

// Per group: all files, the ones still missing (or out of date), and their sizes.
export async function checkAll() {
  const m = await getManifest();
  if (!m) return null;
  const have = await cachedSet();
  const known = (saved ||= savedSizes());
  // A file the reader cached on its own (before the fill got to it) has no saved size, so a
  // newer build of it would never be noticed. Measure the saved copy once and remember it.
  const unknown = m.files.filter(([f]) => known[f] == null && have.has(pathOf(f)));
  for (const [f] of unknown) {
    try {
      const r = await caches.match(urlOf(f));
      if (r) known[f] = (await r.blob()).size;
    } catch {}
  }
  if (unknown.length) { saved = known; try { localStorage.setItem(SAVED_KEY, JSON.stringify(known)); } catch {} }
  const out = {};
  for (const [k, , , test] of GROUPS) {
    const files = m.files.filter(([f]) => test(f));
    const missing = files.filter(([f, size]) => !have.has(pathOf(f)) || (known[f] != null && known[f] !== size));
    out[k] = { files, missing, bytes: files.reduce((a, [, b]) => a + b, 0), missingBytes: missing.reduce((a, [, b]) => a + b, 0) };
  }
  return out;
}

export const mb = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(b >= 1e7 ? 0 : 1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

// ---------------------------------------------------------------------------
// Background fill
// ---------------------------------------------------------------------------
// state.phase: idle | waiting | running | paused | done | error
export const sync = { phase: 'idle', why: '', group: null, done: 0, total: 0, bytes: 0, totalBytes: 0, failed: 0 };
const listeners = new Set();
export const onSync = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => { try { fn(sync); } catch {} });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 1500 }) : setTimeout(r, 60)));
const conn = () => navigator.connection || {};
let forced = false;   // the person tapped "Download now": ignore Data Saver
let loop = null;
let retryTimer = 0;
let updated = [], updTimer = 0;

function blocker() {
  if (!navigator.onLine) return 'Waiting for a connection';
  if (document.hidden) return 'Paused while the app is in the background';
  if (!forced && conn().saveData) return 'Paused because Data Saver is on';
  return '';
}
// Resolves once nothing is blocking the download.
function whenClear() {
  return new Promise((resolve) => {
    const check = () => {
      const why = blocker();
      if (!why) { removeEventListener('online', check); document.removeEventListener('visibilitychange', check); resolve(); return; }
      if (sync.phase !== 'paused' || sync.why !== why) { sync.phase = 'paused'; sync.why = why; emit(); }
    };
    addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
    check();
  });
}

async function fetchOne(f, size) {
  const url = urlOf(f);
  for (let attempt = 0; ; attempt++) {
    await whenClear();
    if (sync.phase !== 'running') { sync.phase = 'running'; sync.why = ''; emit(); }
    try {
      const r = await fetch(url, { cache: 'no-cache', headers: { 'x-fill': '1' } }); // straight to the network, past the service worker's cache
      if (!r.ok) throw new Error(r.status);
      const c = await caches.open(cacheFor(f));
      const isUpdate = !!(await c.match(url)); // a newer build of a file this phone already had
      await c.put(url, r);
      if (isUpdate) {
        updated.push(f);
        // let the reader drop what it already loaded, so the new file shows without a restart
        clearTimeout(updTimer);
        updTimer = setTimeout(() => dispatchEvent(new CustomEvent('data-updated', { detail: updated.slice() })), 800);
      }
      noteSaved(f, size);
      return true;
    } catch {
      if (attempt >= 3) return false;
      await sleep([2000, 8000, 30000][attempt]);
    }
  }
}

async function runFill() {
  const st = await checkAll();
  if (!st) { sync.phase = 'error'; sync.why = 'Couldn’t reach the server to check'; emit(); return false; }
  const order = GROUPS.map(([k]) => k);
  const all = order.flatMap((k) => st[k].missing.map((x) => [...x, k]));
  sync.total = all.length; sync.done = 0; sync.failed = 0;
  sync.totalBytes = all.reduce((a, [, b]) => a + b, 0); sync.bytes = 0;
  if (!all.length) { sync.phase = 'done'; sync.why = ''; sync.group = null; emit(); return true; }
  navigator.storage?.persist?.().catch(() => {});
  sync.phase = 'running'; sync.why = ''; emit();
  const queue = all.slice();
  const worker = async () => {
    while (queue.length) {
      const [f, size, k] = queue.shift();
      sync.group = k;
      await idle();
      const ok = await fetchOne(f, size);
      if (!ok) sync.failed++;
      sync.done++; sync.bytes += size;
      emit();
    }
  };
  updated = [];
  await Promise.all([worker(), worker()]);
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch {}

  sync.group = null;
  if (sync.failed) { sync.phase = 'error'; sync.why = `${sync.failed} files couldn’t be saved yet. Trying again soon.`; emit(); return false; }
  sync.phase = 'done'; sync.why = ''; emit();
  return true;
}

// Start (or join) a background fill. Safe to call many times.
export function startSync({ force = false } = {}) {
  if (force) forced = true;
  if (!('caches' in window) || !('fetch' in window)) return Promise.resolve(false);
  if (loop) { if (force) emit(); return loop; }
  clearTimeout(retryTimer);
  loop = runFill().catch(() => false).then((ok) => {
    loop = null;
    // Anything that failed gets another try in a few minutes (or when back online).
    if (!ok) retryTimer = setTimeout(() => startSync(), 5 * 60 * 1000);
    return ok;
  });
  return loop;
}

// Called once when the app boots: wait for the first chapter to settle, then fill quietly.
export function autoSync() {
  sync.phase = 'waiting'; emit();
  const go = () => setTimeout(() => startSync(), 4000);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  addEventListener('online', () => { if (!loop && sync.phase !== 'done') startSync(); });
}
