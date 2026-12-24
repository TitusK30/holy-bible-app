// Push notifications: a daily reading reminder and a streak-at-risk alert (iPhone: Home Screen app, iOS 16.4+).
// The phone registers a Web Push subscription with the Together Supabase project (supabase/push.sql); a scheduled
// function (supabase/functions/send-push) sends the notifications. The phone also tells the server the latest day
// it read and its streak, so a reminder is skipped once you have read. Day = the app's 3 AM day (src/plans.js).
import { TOGETHER } from './together-config.js';
import { computeStreak } from './streak.js';

// Public half of the VAPID key pair. The private half lives only in the Supabase function's secrets.
export const VAPID_PUBLIC_KEY = 'BPrdhP5bLeZUznsCcROFZT4CreYxR1jK8dd2H2L8LDdvj6a0GmOoHpYkVCPFroHdzuRgC0qOWV3wXFHT8Bgw-n4';
const KEY = 'push';
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(36).padStart(2, '0')).join('');
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// { on, remind: minutes after midnight | null, risk: bool, id, secret }
export function pushPrefs() {
  let p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch {}
  return { remind: null, risk: false, ...(p || {}) };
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

// Tell the server my subscription, times, and latest reading. Quietly does nothing when notifications are off.
export async function syncPush() {
  const p = pushPrefs();
  if (!p.on || !p.id || !TOGETHER.url) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    const j = sub.toJSON();
    const st = await computeStreak().catch(() => null);
    const days = st?.doneDays || [];
    await rpc('push_save', {
      p_id: p.id, p_secret: p.secret, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
      p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago',
      p_remind_min: p.remind, p_risk_on: !!p.risk,
      p_last_read: days.length ? days[days.length - 1] : null, p_streak: st?.count || 0,
    });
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
    const st = await computeStreak().catch(() => null);
    const days = st?.doneDays || [];
    await rpc('push_save', {
      p_id: p.id, p_secret: p.secret, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
      p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago',
      p_remind_min: p.remind, p_risk_on: !!p.risk,
      p_last_read: days.length ? days[days.length - 1] : null, p_streak: st?.count || 0,
    });
  } catch (e) { return 'Couldn’t turn on notifications: ' + (e.message || 'try again online.'); }
  savePrefs(p);
  return '';
}

// Turn both off and forget this phone on the server.
export async function disablePush() {
  const p = pushPrefs();
  try { const reg = await navigator.serviceWorker.ready; (await reg.pushManager.getSubscription())?.unsubscribe(); } catch {}
  if (p.id) rpc('push_remove', { p_id: p.id, p_secret: p.secret }).catch(() => {});
  savePrefs({ remind: null, risk: false });
}

export function startPush() {
  syncPush();
  addEventListener('streak-changed', () => syncPush());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPush(); });
}
