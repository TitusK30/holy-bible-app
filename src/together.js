// "Together": small reading groups that follow one shared plan.
// Local-first: everything is kept on the phone (store 'together') and the app works offline; changes go
// up when there is a connection. What leaves the phone is only: your display name and color, your streak
// number, and for the group's plan which readings you've done and on what day. Never notes, highlights,
// prayers, or any Bible or Life-study text.
//
// The server is reached through a small adapter:
//   create({ code, name, plan, member })  -> group state      (fails with err.taken when the code exists)
//   get(code)                             -> group state | null
//   join(code, member)                    -> group state | null (also updates name, color, streak)
//   mark(code, member, set, unset)        -> void   set = { itemKey: 'YYYY-MM-DD' }, unset = [itemKey]
//   leave(code, member) · nudge(code, member, toId, day)
//   listen(code, onChange) -> stop()      live "something changed" pings
//   ping(code)                            tell the others something changed
// group state = { group: { code, name, plan, created }, members: [{ id, name, color, streak, streakDay, joined, seen }],
//                 marks: { memberId: { itemKey: day } }, nudges: [{ from, to, day }] }
// Network failures throw an error with .offline = true.
import { TOGETHER } from './together-config.js';
import { getStore, saveStore, onReadChange } from './user.js';
import { getPlan, savePlan, plansList, planLayout, unitDay, ymd } from './plans.js';
import { computeStreak, streakToday } from './streak.js';

// ---------- Codes and ids ----------
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0, 1
const rand = (n, abc) => { const a = crypto.getRandomValues(new Uint8Array(n)); return [...a].map((x) => abc[x % abc.length]).join(''); };
export const newCode = () => rand(8, ABC);
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const validCode = (c) => /^[A-HJ-NP-Z2-9]{8}$/.test(c);
export const fmtCode = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;
export const COLORS = ['#8b3a32', '#b06a2c', '#a8843f', '#5d7f4f', '#3f7a78', '#3f648f', '#6b5a9a', '#a5576f'];
const offlineErr = (m = 'offline') => Object.assign(new Error(m), { offline: true });

// ---------- Mock server (works fully in the app and in tests; nothing leaves this browser) ----------
// Turn on with ?together=mock (stays on) and off with ?together=off. window.__together has helpers that
// pretend to be other members, so the group screens can be tried and tested without a server.
const MOCK_KEY = 'together.mockdb';
function mockAdapter() {
  const db = () => { try { return JSON.parse(localStorage.getItem(MOCK_KEY) || '{}'); } catch { return {}; } };
  const put = (d) => localStorage.setItem(MOCK_KEY, JSON.stringify(d));
  const bus = 'BroadcastChannel' in window ? new BroadcastChannel('together-mock') : null;
  const local = new EventTarget();
  const down = () => localStorage.getItem('together.mockOffline') === '1' || navigator.onLine === false;
  const guard = () => { if (down()) throw offlineErr(); };
  const state = (g) => g && ({
    group: { code: g.code, name: g.name, plan: g.plan, created: g.created },
    members: Object.values(g.members).sort((a, b) => a.joined.localeCompare(b.joined)).map(({ secret, ...m }) => m),
    marks: structuredClone(g.marks || {}), nudges: (g.nudges || []).slice(-200),
  });
  const auth = (g, m) => { const x = g?.members[m.id]; if (!x || x.secret !== m.secret) throw new Error('not a member'); return x; };
  const changed = (code) => { bus?.postMessage(code); local.dispatchEvent(new CustomEvent('c', { detail: code })); };
  const upMember = (g, m) => {
    const now = new Date().toISOString();
    const x = g.members[m.id];
    if (x && x.secret !== m.secret) throw new Error('not a member');
    if (!x && Object.keys(g.members).length >= 50) throw new Error('This group is full.');
    g.members[m.id] = { ...(x || { joined: now }), id: m.id, secret: m.secret, name: m.name, color: m.color, streak: m.streak || 0, streakDay: m.streakDay || null, seen: now };
  };
  const api = {
    kind: 'mock',
    async create({ code, name, plan, member }) {
      guard();
      const d = db();
      if (d[code]) throw Object.assign(new Error('taken'), { taken: true });
      d[code] = { code, name, plan, created: new Date().toISOString(), members: {}, marks: {}, nudges: [] };
      upMember(d[code], member);
      put(d); changed(code);
      return state(d[code]);
    },
    async updatePlan(code, member, plan, name) {
      guard();
      const d = db(); const g = d[code];
      if (!g) return null;
      auth(g, member);
      g.plan = plan; if (name) g.name = name;
      put(d); changed(code);
      return state(g);
    },
    async get(code) { guard(); return state(db()[code]) || null; },
    async join(code, member) {
      guard();
      const d = db(); const g = d[code];
      if (!g) return null;
      upMember(g, member); put(d); changed(code);
      return state(g);
    },
    async mark(code, member, set, unset) {
      guard();
      const d = db(); const g = d[code]; auth(g, member);
      const mine = (g.marks[member.id] ||= {});
      Object.assign(mine, set);
      for (const k of unset) delete mine[k];
      g.members[member.id].seen = new Date().toISOString();
      put(d); changed(code);
    },
    async leave(code, member) {
      guard();
      const d = db(); const g = d[code]; if (!g) return;
      auth(g, member);
      delete g.members[member.id]; delete g.marks[member.id];
      g.nudges = g.nudges.filter((n) => n.from !== member.id && n.to !== member.id);
      if (!Object.keys(g.members).length) delete d[code];
      put(d); changed(code);
    },
    async nudge(code, member, to, day) {
      guard();
      const d = db(); const g = d[code]; auth(g, member);
      if (!g.members[to]) throw new Error('not a member');
      if (!g.nudges.some((n) => n.from === member.id && n.to === to && n.day === day)) g.nudges.push({ from: member.id, to, day });
      put(d); changed(code);
    },
    listen(code, cb) {
      const f = (c) => { if (c === code) cb(); };
      const onBus = (e) => f(e.data), onLocal = (e) => f(e.detail);
      bus?.addEventListener('message', onBus); local.addEventListener('c', onLocal);
      return () => { bus?.removeEventListener('message', onBus); local.removeEventListener('c', onLocal); };
    },
    ping() {},
  };
  // pretend to be someone else in a group (for trying the screens and for tests)
  window.__together = {
    db, put,
    offline(on) { localStorage.setItem('together.mockOffline', on ? '1' : '0'); if (!on) dispatchEvent(new Event('online')); },
    async fakeJoin(code, name, color = COLORS[5]) {
      const m = { id: 'f' + rand(10, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: rand(24, ABC), name, color, streak: 0 };
      await api.join(code, m); return m;
    },
    async fakeMark(code, m, items, day = ymd()) { await api.mark(code, m, Object.fromEntries(items.map((k) => [k, day])), []); },
    async fakeStreak(code, m, streak) { await api.join(code, { ...m, streak, streakDay: ymd() }); },
    async fakeNudge(code, m, to) { await api.nudge(code, m, to, ymd()); },
  };
  return api;
}

// ---------- Supabase (free tier): only the public anon key, plain fetch + WebSocket ----------
function supabaseAdapter(url, key) {
  url = url.replace(/\/+$/, '');
  // Newer projects give a "publishable" key (sb_publishable_…), which goes only in the apikey header;
  // older anon keys are JWTs and also go in Authorization.
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (/^eyJ/.test(key)) headers.Authorization = `Bearer ${key}`;
  async function rpc(fn, args) {
    let r;
    try { r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(args), cache: 'no-store' }); }
    catch { throw offlineErr(); }
    if (!r.ok) {
      let msg = `Server error ${r.status}`, code = '';
      try { const j = await r.json(); msg = j.message || msg; code = j.code || ''; } catch {}
      const e = new Error(msg);
      e.status = r.status;
      if (code === '23505') e.taken = true;
      if (r.status >= 500 || r.status === 429) e.offline = true;
      throw e;
    }
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const mem = (m) => ({ p_member: m.id, p_secret: m.secret });
  const topics = new Map();
  async function topicOf(code) {
    if (!topics.has(code)) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('together:' + code));
      topics.set(code, 'together-' + [...new Uint8Array(buf)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join(''));
    }
    return topics.get(code);
  }
  return {
    kind: 'supabase',
    create: ({ code, name, plan, member }) => rpc('together_create', { p_code: code, p_name: name, p_plan: plan, ...mem(member), p_member_name: member.name, p_color: member.color }),
    get: (code) => rpc('together_get', { p_code: code }),
    updatePlan: (code, m, plan, name) => rpc('together_update_plan', { p_code: code, ...mem(m), p_plan: plan, p_name: name }),
    join: (code, m) => rpc('together_join', { p_code: code, ...mem(m), p_name: m.name, p_color: m.color, p_streak: m.streak || 0, p_streak_day: m.streakDay || null }),
    mark: (code, m, set, unset) => rpc('together_mark', { p_code: code, ...mem(m), p_set: set, p_unset: unset }),
    leave: (code, m) => rpc('together_leave', { p_code: code, ...mem(m) }),
    nudge: (code, m, to, day) => rpc('together_nudge', { p_code: code, ...mem(m), p_to: to, p_day: day }),
    // Live updates use Supabase Realtime "broadcast" on a channel named from a hash of the code.
    // The pings carry no data; on a ping the app fetches the group again through together_get.
    listen(code, cb) {
      let ws = null, beat = null, stopped = false, tries = 0, ref = 0;
      const open = async () => {
        if (stopped) return;
        const topic = 'realtime:' + await topicOf(code);
        try { ws = new WebSocket(`${url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(key)}&vsn=1.0.0`); } catch { return retry(); }
        ws.onopen = () => {
          tries = 0;
          ws.send(JSON.stringify({ topic, event: 'phx_join', payload: { config: { broadcast: { self: false }, presence: { key: '' }, private: false } }, ref: String(++ref) }));
          beat = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); } catch {} }, 25000);
        };
        ws.onmessage = (e) => { try { const m = JSON.parse(e.data); if (m.event === 'broadcast') cb(); } catch {} };
        ws.onclose = () => { clearInterval(beat); retry(); };
        ws.onerror = () => { try { ws.close(); } catch {} };
      };
      const retry = () => { if (!stopped) setTimeout(open, Math.min(60000, 2000 * 2 ** tries++)); };
      open();
      return () => { stopped = true; clearInterval(beat); try { ws?.close(); } catch {} };
    },
    async ping(code) {
      try {
        await fetch(`${url}/realtime/v1/api/broadcast`, { method: 'POST', headers, body: JSON.stringify({ messages: [{ topic: await topicOf(code), event: 'changed', payload: {} }] }) });
      } catch {}
    },
  };
}

// ---------- Which server ----------
{
  const q = new URLSearchParams(location.search).get('together');
  if (q === 'mock') localStorage.setItem('together.backend', 'mock');
  if (q === 'off') localStorage.removeItem('together.backend');
}
let adapter = null;
export function server() {
  if (adapter) return adapter;
  if (localStorage.getItem('together.backend') === 'mock') adapter = mockAdapter();
  else if (TOGETHER.url && TOGETHER.anonKey) adapter = supabaseAdapter(TOGETHER.url, TOGETHER.anonKey);
  return adapter;
}
export const connected = () => !!server();

// ---------- Local state ----------
// { me: { id, secret, name, color }, groups: { code: { ...group state, planId, sent, synced, err } }, leaving: [code], seenNudges: {} }
const S = () => { const s = getStore('together'); s.groups ||= {}; s.leaving ||= []; return s; };
const save = () => saveStore('together');
export const me = () => S().me || null;
export function setMe({ name, color }) {
  const s = S();
  s.me = { id: s.me?.id || rand(12, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: s.me?.secret || rand(32, ABC), name: name.trim().slice(0, 30), color };
  for (const g of Object.values(s.groups)) g.profileSent = null;
  save(); changedLocal(); kick();
}
export const groupsList = () => Object.values(S().groups).sort((a, b) => (a.joinedAt || '').localeCompare(b.joinedAt || ''));
export const getGroup = (code) => S().groups[code] || null;
const listeners = new Set();
export const onTogether = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const changedLocal = () => listeners.forEach((fn) => { try { fn(); } catch {} });
export const syncState = { busy: false, offline: false, last: null };

// What a group may share about a plan: its layout settings only
const PLAN_FIELDS = ['name', 'start', 'scope', 'books', 'ranges', 'ls', 'lsBooks', 'lsRanges', 'split', 'pace', 'days', 'perDay', 'perWeek', 'end', 'week', 'order'];
export const sharePlan = (p) => Object.fromEntries(PLAN_FIELDS.filter((k) => p[k] !== undefined).map((k) => [k, structuredClone(p[k])]));

// Each group has its own copy of the shared plan in Plans, so it counts on the Plans page, in the streak,
// and through the tracker like any other plan. It keeps to the group's dates (no re-laying when behind).
function ensurePlan(g) {
  // the plan the group was started from stays the group's plan on the phone that started it
  const old = plansList().find((p) => p.group === g.group.code) || getPlan('together-' + g.group.code);
  const id = old?.id || 'together-' + g.group.code;
  const def = { ...sharePlan(g.group.plan), countPrior: false, behind: 'fixed' };
  if (!old || JSON.stringify(sharePlan(old)) !== JSON.stringify(sharePlan(def)) || old.group !== g.group.code) {
    savePlan({ ...(old || {}), ...def, id, created: old?.created || g.group.created, group: g.group.code, groupName: g.group.name });
  }
  g.planId = id;
  return getPlan(id);
}
const remember = (st, extra = {}) => {
  const s = S();
  const prev = s.groups[st.group.code] || {};
  const g = { ...prev, ...st, ...extra, synced: new Date().toISOString(), err: null };
  // a plan edit still waiting to reach the server stays as I made it
  if (prev.planDirty && prev.group) g.group = { ...st.group, plan: prev.group.plan, name: prev.group.name };
  // keep my own marks as this phone has them (they are the newest)
  if (prev.marks?.[s.me?.id] && prev.dirty) g.marks = { ...g.marks, [s.me.id]: prev.marks[s.me.id] };
  s.groups[st.group.code] = g;
  ensurePlan(g);
  save();
  return g;
};

// My readings in a group's plan, as { itemKey: day }
export async function myMarks(g) {
  const p = getPlan(g.planId);
  if (!p) return {};
  const out = {};
  for (const d of await planLayout(p)) for (const a of d.atoms) { const day = unitDay(p, a.u); if (day) out[a.key] = day; }
  return out;
}

export async function createGroup(name, plan) {
  const sv = server(); const m = await profile();
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      const st = await sv.create({ code, name: name.trim().slice(0, 60) || plan.name, plan: sharePlan(plan), member: m });
      // the plan becomes the group's plan (it keeps to the group's dates from now on)
      savePlan({ ...plan, group: code, groupName: st.group.name, behind: 'fixed', countPrior: false });
      const g = remember(st, { joinedAt: new Date().toISOString(), sent: {}, profileSent: JSON.stringify(m) });
      await syncGroup(g.group.code);
      return getGroup(code);
    } catch (e) { if (!e.taken) throw e; }
  }
  throw new Error('Could not make a code. Please try again.');
}
// Change a group's plan for everyone: the plan is saved here at once and sent to the group when online.
export function updateGroupPlan(code, plan) {
  const g = getGroup(code);
  if (!g) return;
  g.group = { ...g.group, plan: sharePlan(plan), name: plan.name || g.group.name };
  g.planDirty = true;
  save(); changedLocal(); kick(300);
}
export async function previewGroup(code) { return server().get(code); }
export async function joinGroup(code) {
  const m = await profile();
  const st = await server().join(code, m);
  if (!st) return null;
  remember(st, { joinedAt: new Date().toISOString(), sent: {}, profileSent: JSON.stringify(m) });
  await syncGroup(code);
  server().ping(code);
  return getGroup(code);
}
export async function leaveGroup(code) {
  const s = S();
  const g = s.groups[code];
  delete s.groups[code];
  if (!s.leaving.includes(code)) s.leaving.push(code);
  // the plan stays as your own plan
  const p = g?.planId && getPlan(g.planId);
  if (p) { delete p.group; delete p.groupName; savePlan(p); }
  save(); changedLocal();
  kick();
}
export async function sendNudge(code, toId) {
  await server().nudge(code, await profile(), toId, ymd());
  server().ping(code);
  await refresh(code);
}
export function nudgesForMe(g) {
  const id = me()?.id;
  const since = addDaysStr(ymd(), -2);
  return (g.nudges || []).filter((n) => n.to === id && n.day >= since);
}
const addDaysStr = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };

async function profile() {
  const m = me();
  if (!m) throw new Error('Choose a name first.');
  const s = await computeStreak().catch(() => null);
  return { ...m, streak: s?.count || 0, streakDay: streakToday() };
}

// Push my changes for one group and fetch everyone's latest.
async function syncGroup(code) {
  const sv = server(); const s = S(); const g = s.groups[code];
  if (!sv || !g || !s.me) return;
  const m = await profile();
  const prof = JSON.stringify({ name: m.name, color: m.color, streak: m.streak, day: m.streakDay });
  let pushed = false;
  if (g.profileSent !== prof) {
    const st = await sv.join(code, m);
    if (!st) { g.gone = true; save(); return; }
    g.profileSent = prof; pushed = true;
  }
  if (g.planDirty) {
    await sv.updatePlan(code, m, g.group.plan, g.group.name);
    g.planDirty = false; pushed = true; save();
  }
  const want = await myMarks(g);
  const sent = g.sent || {};
  const set = {}, unset = [];
  for (const [k, d] of Object.entries(want)) if (sent[k] !== d) set[k] = d;
  for (const k of Object.keys(sent)) if (!(k in want)) unset.push(k);
  // show my own dots right away, even offline
  g.marks = { ...(g.marks || {}), [s.me.id]: want };
  g.dirty = !!(Object.keys(set).length || unset.length);
  save();
  if (g.dirty) {
    const keys = Object.keys(set);
    for (let i = 0; i < Math.max(1, keys.length); i += 2000) {
      const part = Object.fromEntries(keys.slice(i, i + 2000).map((k) => [k, set[k]]));
      await sv.mark(code, m, part, i === 0 ? unset : []);
    }
    g.sent = want; g.dirty = false; pushed = true; save();
  }
  if (pushed) sv.ping(code);
  const st = await sv.get(code);
  if (!st || !st.members.some((x) => x.id === s.me.id)) { g.gone = true; save(); return; }
  remember(st);
}
export async function refresh(code) {
  try { await syncGroup(code); syncState.offline = false; }
  catch (e) { if (e.offline) syncState.offline = true; else { const g = getGroup(code); if (g) { g.err = e.message; save(); } } }
  changedLocal();
}

// Sync everything (debounced): on start, after reading is marked, when the phone comes back online.
let timer = null, running = null;
export function kick(delay = 1200) {
  if (!server()) return;
  clearTimeout(timer);
  timer = setTimeout(syncAll, delay);
}
async function syncAll() {
  if (running) { kick(1500); return; }
  running = (async () => {
    const s = S(); const sv = server();
    syncState.busy = true; changedLocal();
    try {
      for (const code of s.leaving.slice()) {
        try { if (s.me) await sv.leave(code, s.me); } catch (e) { if (e.offline) throw e; }
        s.leaving = s.leaving.filter((c) => c !== code); save();
      }
      for (const code of Object.keys(s.groups)) await syncGroup(code);
      syncState.offline = false; syncState.last = new Date().toISOString();
    } catch (e) {
      if (e.offline) syncState.offline = true;
      else console.warn('together sync', e);
    }
    syncState.busy = false; changedLocal();
  })();
  await running; running = null;
}
export function startTogether() {
  if (!server()) return;
  onReadChange(() => kick());
  addEventListener('streak-changed', () => kick());
  addEventListener('online', () => kick(300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(500); });
  kick(3000);
}

// Live updates while a group is on screen: realtime pings plus a gentle 30 s check as a fallback.
export function watch(code, onUpdate) {
  const sv = server();
  if (!sv) return () => {};
  let t = null;
  const pull = async () => { await refresh(code); onUpdate(); };
  const stopLive = sv.listen(code, () => { clearTimeout(t); t = setTimeout(pull, 250); });
  const poll = setInterval(() => { if (!document.hidden) pull(); }, 30000);
  return () => { stopLive(); clearInterval(poll); clearTimeout(t); };
}
