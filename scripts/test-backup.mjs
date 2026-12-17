// Backup round trip: fill every store, export, wipe storage, restore into a fresh page, deep-compare.
//   npx vite --port 5179 &   then   node scripts/test-backup.mjs [http://localhost:5179]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:5179';
const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto(base + '/?test=1');
const A = await page.evaluate(async () => {
  const U = await import('/src/user.js');
  const keys = ['hl','notes','read','lsread','topics','lshl','lswhl','prayers','plans','lsprog','streak','together','fnhl','xnotes','lsfix','vhl','bm','lsbm','songfav','chatfb','chats'];
  const fill = {
    hl: { 'Jhn.1.1': 'yellow' }, notes: { 'Jhn.1.2': { text: 'n', at: '2026-01-02T03:04:05Z' } },
    read: { 'Jhn.1': '2026-12-01T10:00:00.000Z', 'Gen.1': '2026-11-30T10:00:00.000Z' }, lsread: { 'gen.1': '2026-12-02T10:00:00.000Z' },
    topics: { t1: { id: 't1', name: 'Grace', items: [{ type: 'v', book: 'Jhn', ch: 1, v: 14 }] } },
    lshl: { a: 'pink' }, lswhl: { 'x.1': { a: 1 } }, prayers: { p1: { id: 'p1', text: 'Lord', at: '2026-12-03', praise: [1] } },
    plans: { p1: { id: 'p1', name: 'NT', start: '2026-12-01', pace: 'perWeek', perWeek: 5, streakPauses: [['2026-12-05', '2026-12-06']], group: 'ABCD2345' }, 'together-ZZZZ2345': { id: 'together-ZZZZ2345', name: 'G' } },
    lsprog: { 'x.1': [1, 2] }, streak: { pauses: [['2026-12-07', null]], ice: 1 },
    together: { me: { id: 'meid123', secret: 'SECRETSECRETSECRET', name: 'Titus', color: '#3f648f' }, groups: { ABCD2345: { code: 'ABCD2345', planId: 'p1', members: [{ id: 'meid123', name: 'Titus' }], marks: { meid123: ['a'] }, joinedAt: '2026-12-01' } }, friends: { FRND2345: { code: 'FRND2345', members: [{ id: 'f1', name: 'Pal' }] } }, leaving: ['OLD23456'], leavingFriends: [], seenNudges: { n: 1 } },
    fnhl: { 'Jhn.1.1a': 'blue' }, xnotes: { x1: { type: 'v', text: 'xn' } }, lsfix: { done: 1 }, vhl: { 'Jhn.1.4': { n: 9, w: { 0: 'green', 1: 'green' } } },
    chats: { s1: { id: 's1', t: '2026-12-16T10:00:00.000Z', at: '2026-12-16T10:05:00.000Z', title: 'What is grace?', msgs: [{ role: 'user', text: 'What is grace?' }] } }, chatfb: { c1: { q: 'What is grace?', a: 'Grace is...', v: -1, at: '2026-12-16T10:00:00.000Z' } }, bm: { 'Jhn.3.16': { at: '2026-12-04' } }, songfav: { 123: '2026-12-06T00:00:00.000Z' }, lsbm: { 'gen.1.0': { slug: 'gen', n: 1, a: 0, b: 3, quote: 'q', title: 't', at: '2026-12-05' } },
  };
  for (const k of keys) { const s = U.getStore(k); for (const x of Object.keys(s)) delete s[x]; Object.assign(s, fill[k]); U.saveStore(k); }
  localStorage.setItem('settings', JSON.stringify({ theme: 'bright-dark', fs: 24, font: 'garamond', voice: 'Samantha', rate: 1.25, source: 'rcv', fn: false }));
  localStorage.setItem('pos', JSON.stringify({ book: 'Rom', ch: 8, rv: 5, ro: -12 }));
  localStorage.setItem('songsUi', '{"chords":false,"fs":22}'); localStorage.setItem('chatCfg', '{"on":true,"provider":"openai"}'); localStorage.setItem('chatKey', '{"openai":"sk-ZQXKEYMARK"}'); localStorage.setItem('votdSeen', '2026-12-14'); localStorage.setItem('streak-seen', '{"day":"2026-12-14","s":"lit"}');
  const snap = {}; for (const k of keys) snap[k] = JSON.parse(localStorage.getItem('u.' + (({hl:'highlights'})[k] || k)));
  return { file: U.exportAll(), fill };
});
await ctx.close();
// brand-new browser profile = reinstalled app
const ctx2 = await browser.newContext();
const p2 = await ctx2.newPage();
await p2.goto(base + '/?test=1');
const R = await p2.evaluate(async (file) => {
  const U = await import('/src/user.js');
  const before = Object.keys(localStorage).filter((k) => k.startsWith('u.')).length;
  U.importAll(file);
  const out = {}; for (const k of ['hl','notes','read','lsread','topics','lshl','lswhl','prayers','plans','lsprog','streak','together','fnhl','xnotes','lsfix','vhl','bm','lsbm','songfav','chatfb','chats']) out[k] = JSON.parse(JSON.stringify(U.getStore(k)));
  // also what a cold start would read from disk
  const disk = {}; for (const k of ['settings','pos','votdSeen','streak-seen','songsUi','chatCfg']) disk[k] = localStorage.getItem(k);
  const diskStores = {}; for (const k of Object.keys(out)) diskStores[k] = JSON.parse(localStorage.getItem({ hl: 'u.highlights' }[k] || 'u.' + k));
  return { out, disk, diskStores, before };
}, A.file);
let bad = 0;
const eq = (n, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) { bad++; console.log('FAIL', n, JSON.stringify(a), JSON.stringify(b)); } else console.log('ok  ', n); };
for (const k of Object.keys(A.fill)) { eq('store ' + k, R.out[k], A.fill[k]); eq('disk  ' + k, R.diskStores[k], A.fill[k]); }
eq('settings', JSON.parse(R.disk.settings), { theme: 'bright-dark', fs: 24, font: 'garamond', voice: 'Samantha', rate: 1.25, source: 'rcv', fn: false });
eq('pos', JSON.parse(R.disk.pos), { book: 'Rom', ch: 8, rv: 5, ro: -12 });
eq('songsUi', R.disk.songsUi, '{"chords":false,"fs":22}');
eq('chatCfg', R.disk.chatCfg, '{"on":true,"provider":"openai"}');
eq('no key in backup', A.file.includes('ZQXKEYMARK'), false);
eq('votdSeen', R.disk.votdSeen, '2026-12-14');
eq('streak-seen', R.disk['streak-seen'], '{"day":"2026-12-14","s":"lit"}');
// old backup (no extra, version 1) still restores and leaves settings alone
const old = JSON.parse(A.file); delete old.extra; old.version = 1;
const R2 = await p2.evaluate(async (f) => { const U = await import('/src/user.js'); U.importAll(f); return [U.getStore('read'), localStorage.getItem('pos')]; }, JSON.stringify(old));
eq('old backup reads', R2[0], A.fill.read); eq('old backup keeps pos', JSON.parse(R2[1]), { book: 'Rom', ch: 8, rv: 5, ro: -12 });
// cold start after restore: app boots with restored settings & position
await p2.reload(); await p2.waitForTimeout(2500);
const boot = await p2.evaluate(() => ({ theme: document.documentElement.dataset.theme, shade: document.documentElement.dataset.shade, hash: location.hash, fs: document.documentElement.style.getPropertyValue('--fs') }));
console.log('boot', JSON.stringify(boot));
eq('boot theme', [boot.theme, boot.shade, boot.fs], ['bright', 'dark', '24px']);
await browser.close();
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
