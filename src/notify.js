// Push notifications: a daily reading reminder and a streak-at-risk alert (iPhone: Home Screen app, iOS 16.4+).
// The phone registers a Web Push subscription with the Together Supabase project (supabase/push.sql); a scheduled
// function (supabase/functions/send-push) sends the notifications. The phone also tells the server the latest day
// it read and its streak, so a reminder is skipped once you have read. Day = the app's 3 AM day (src/plans.js).
import { TOGETHER } from './together-config.js';
import { computeStreak } from './streak.js';
import { todaysUnits, planStatus, plansList, runs, runLabel, unitDone, appDayOf } from './plans.js';
import { me, groupsList, friendsList, circlesList, onTogether } from './together.js';

let votdProvider = async () => ({});

// Public half of the VAPID key pair. The private half lives only in the Supabase function's secrets.
export const VAPID_PUBLIC_KEY = 'BPrdhP5bLeZUznsCcROFZT4CreYxR1jK8dd2H2L8LDdvj6a0GmOoHpYkVCPFroHdzuRgC0qOWV3wXFHT8Bgw-n4';
const KEY = 'push';
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(36).padStart(2, '0')).join('');
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// { on (master), remind: minutes after midnight | null, risk, votd, friends, id, secret }
export function pushPrefs() {
  let p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const q = { remind: null, risk: false, votd: false, friends: false, nudges: false, last: false, plan: null, days: null, ...(p || {}) };
  if (!p?.days && p?.remind != null) q.days = Array(7).fill(p.remind); // older single time -> every day
  return q;
}
const savePrefs = (p) => localStorage.setItem(KEY, JSON.stringify(p));

// 'ok' | 'ios-install' (needs adding to the Home Screen first) | 'unsupported'
export function pushSupport() {
  if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) return 'ok';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return ios && !navigator.standalone ? 'ios-install' : 'unsupported';
}
export const pushDenied = () => 'Notification' in window && Notification.permission === 'denied';

async function rpc(fn, args) {
  const url = TOGETHER.url.replace(/\/+$/, '');
  const headers = { apikey: TOGETHER.anonKey, 'Content-Type': 'application/json' };
  if (/^eyJ/.test(TOGETHER.anonKey)) headers.Authorization = `Bearer ${TOGETHER.anonKey}`;
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(args) });
  if (!r.ok) { let m = `Server error ${r.status}`; try { m = (await r.json()).message || m; } catch {} throw new Error(m); }
}


// { day: "John 3–4 · Gen 1" } for today (unread only, catch-up included) and the next 3 days
async function planTexts() {
  const out = {}, today = appDayOf();
  const label = (us) => runs(us).map(runLabel).join(' · ');
  const t = await todaysUnits().catch(() => []);
  const left = t.filter((x) => !x.done).map((x) => x.u);
  if (left.length) out[today] = label(left);
  for (const p of plansList()) {
    const st = await planStatus(p).catch(() => null);
    for (const x of st?.schedule || []) {
      if (x.date <= today || x.date > addDaysStr(today, 3) || !x.units.length) continue;
      const l = label(x.units.filter((u) => !unitDone(p, u)));
      if (l) out[x.date] = out[x.date] ? out[x.date] + ' · ' + l : l;
    }
  }
  return out;
}
const addDaysStr = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };

async function payload(p, j) {
  const st = await computeStreak().catch(() => null);
  const days = st?.doneDays || [];
  const codes = (l) => l.map((x) => x.code);
  return {
    p_id: p.id, p_secret: p.secret, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
    p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago',
    p_remind_min: null, p_remind_days: p.days || [], p_risk_on: !!p.risk, p_risk_min: p.riskMin ?? 1230,
    p_last_read: days.length ? days[days.length - 1] : null, p_streak: st?.count || 0,
    p_votd_on: !!p.votd, p_friends_on: !!p.friends, p_member_id: me()?.id || null,
    p_watch: p.friends || p.nudges || p.last ? { g: codes(groupsList()), f: codes(friendsList()), c: codes(circlesList()) } : {},
    p_votd: p.votd ? await votdProvider().catch(() => ({})) : {},
    p_plan_min: null, p_plan_text: (p.days || []).some((x) => x != null) ? await planTexts() : {}, p_nudges_on: !!p.nudges, p_last_on: !!p.last,
  };
}

// Tell the server my subscription, times, and latest reading. Quietly does nothing when notifications are off.
export async function syncPush() {
  const p = pushPrefs();
  if (!p.on || !p.id || !TOGETHER.url) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    const j = sub.toJSON();
    await rpc('push_save', await payload(p, j));
  } catch {}
}

// Turn on (asks permission; must be called from a tap) or update. Returns '' or a short message to show.
export async function enablePush(patch) {
  const p = { ...pushPrefs(), ...patch };
  if (!p.on) {
    if (Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') return 'Notifications are blocked. Allow them in iPhone Settings › Notifications › Bible.';
    p.on = true; p.id = p.id || rnd(10); p.secret = p.secret || rnd(16);
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64(VAPID_PUBLIC_KEY) });
    const j = sub.toJSON();
    await rpc('push_save', await payload(p, j));
  } catch (e) { return 'Couldn’t turn on notifications: ' + (e.message || 'try again online.'); }
  savePrefs(p);
  return '';
}

// Turn both off and forget this phone on the server.
export async function disablePush() {
  const p = pushPrefs();
  try { const reg = await navigator.serviceWorker.ready; (await reg.pushManager.getSubscription())?.unsubscribe(); } catch {}
  if (p.id) rpc('push_remove', { p_id: p.id, p_secret: p.secret }).catch(() => {});
  savePrefs({ risk: false, votd: false, friends: false, nudges: false, last: false, days: null });
}

let timer;
const later = () => { clearTimeout(timer); timer = setTimeout(syncPush, 2500); };
// getVotds(): async () => { 'YYYY-MM-DD': { r: 'John 3:16', t: 'verse text' } } for the next days
export function startPush(getVotds) {
  if (getVotds) votdProvider = getVotds;
  syncPush();
  onTogether(later);
  addEventListener('streak-changed', () => syncPush());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPush(); });
}

// Settings "Send a test notification": asks the server to push to this phone right now and returns a short message.
export async function testPush() {
  const p = pushPrefs();
  if (!p.on || !p.id) return 'Turn notifications on first.';
  await syncPush();
  try {
    const url = TOGETHER.url.replace(/\/+$/, '') + '/functions/v1/send-push';
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ test: { id: p.id, secret: p.secret } }) });
    if (r.status === 401 || r.status === 403) return 'The server refused the test (Verify JWT is still on for send-push). Turn it off in the function’s settings.';
    if (r.status === 404) return 'The send-push function wasn’t found. Check it is deployed with that exact name.';
    const j = await r.json().catch(() => null);
    if (!j) return `Unexpected server answer (${r.status}).`;
    if (j.ok) return 'Sent. It should arrive in a few seconds. If it doesn’t, check iPhone Settings › Notifications › Bible and Focus mode.';
    return `Failed at ${j.step || 'send'}${j.status ? ' (' + j.status + ')' : ''}: ${j.message || ''} ${j.body || ''}`.trim();
  } catch (e) { return 'Couldn’t reach the send-push function. Update it in Supabase (Edge Functions › send-push › Code) and make sure Verify JWT is off. (' + (e.message || e) + ')'; }
}
