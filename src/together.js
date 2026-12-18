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
import { getPlan, savePlan, plansList, planLayout, planStatus, scopeLabel, unitDone, unitDay, ymd, addDays, dayDiff } from './plans.js';
import { computeStreak, streakToday, streakDayOf } from './streak.js';
import { getBook, getBooks } from './data.js';
import { lsMap, lsBook, lsShort } from './ls.js';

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
  const fState = (f) => f && ({
    code: f.code, created: f.created, nudges: f.nudges.slice(-50),
    members: Object.values(f.members).sort((a, b) => a.joined.localeCompare(b.joined)).map(({ secret, ...m }) => m),
  });
  const fUp = (f, m, days, plans) => {
    const x = f.members[m.id], now = new Date().toISOString();
    if (x && x.secret !== m.secret) throw new Error('not a friend here');
    if (!x && Object.keys(f.members).length >= 2) throw new Error('This invite was already used.');
    f.members[m.id] = { ...(x || { joined: now }), id: m.id, secret: m.secret, name: m.name, color: m.color, days: days || [], plans: plans || [], seen: now };
  };
  const cState = (c) => c && ({ code: c.code, created: c.created, name: c.name || null,
    members: Object.values(c.members).sort((a, b) => a.joined.localeCompare(b.joined)).map(({ secret, ...m }) => m) });
  const chState = (c) => c && ({ code: c.code, book: c.book, start: c.start, end: c.end, created: c.created,
    members: Object.values(c.members).sort((a, b) => a.joined.localeCompare(b.joined)).map(({ secret, ...m }) => m) });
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
    // ----- friends -----
    async friendCreate(code, m, days, plans) {
      guard();
      const d = db(); d.__f ||= {};
      if (d.__f[code]) throw Object.assign(new Error('taken'), { taken: true });
      d.__f[code] = { code, created: new Date().toISOString(), members: {}, nudges: [] };
      fUp(d.__f[code], m, days, plans); put(d); changed(code);
      return fState(d.__f[code]);
    },
    async friendGet(code) { guard(); return fState(db().__f?.[code]) || null; },
    async friendSync(code, m, days, plans) {
      guard();
      const d = db(); const f = d.__f?.[code];
      if (!f) return null;
      fUp(f, m, days, plans); put(d); changed(code);
      return fState(f);
    },
    async friendReads(code, m, reads) {
      guard();
      const d = db(); const f = d.__f?.[code];
      if (!f || f.members[m.id]?.secret !== m.secret) throw new Error('not a friend here');
      f.members[m.id].reads = reads; put(d); changed(code);
    },
    async friendInvites(code, m, invites) {
      guard();
      const d = db(); const f = d.__f?.[code];
      if (!f || f.members[m.id]?.secret !== m.secret) throw new Error('not a friend here');
      f.members[m.id].invites = invites; put(d); changed(code);
    },
    async offerSend(kind, scope, m, to, friendCode) {
      guard();
      const d = db(); (d.__o ||= []).push({ id: Date.now() + Math.random(), to, from: m.id, name: m.name, code: friendCode });
      put(d);
    },
    async offersGet(m) { guard(); return (db().__o || []).filter((o) => o.to === m.id); },
    async offersAck(m, ids) { guard(); const d = db(); d.__o = (d.__o || []).filter((o) => !ids.includes(o.id)); put(d); },
    async friendNudge(code, m, to, day) {
      guard();
      const d = db(); const f = d.__f?.[code];
      if (!f || f.members[m.id]?.secret !== m.secret || !f.members[to]) throw new Error('not a friend here');
      if (!f.nudges.some((n) => n.from === m.id && n.to === to && n.day === day)) f.nudges.push({ from: m.id, to, day });
      put(d); changed(code);
    },
    async friendLeave(code, m) {
      guard();
      const d = db(); const f = d.__f?.[code]; if (!f) return;
      if (f.members[m.id]?.secret !== m.secret) throw new Error('not a friend here');
      delete f.members[m.id];
      f.nudges = f.nudges.filter((n) => n.from !== m.id && n.to !== m.id);
      if (!Object.keys(f.members).length) delete d.__f[code];
      put(d); changed(code);
    },
    // ----- streak circles -----
    async circleGet(code) { guard(); return cState(db().__c?.[code]) || null; },
    async circleSync(code, m, days, reads, create) {
      guard();
      const d = db(); d.__c ||= {};
      let c = d.__c[code];
      if (create) { if (c) throw Object.assign(new Error('taken'), { taken: true }); c = d.__c[code] = { code, created: new Date().toISOString(), members: {} }; }
      if (!c) return null;
      const x = c.members[m.id];
      if (x && x.secret !== m.secret) throw new Error('not in this circle');
      if (!x && Object.keys(c.members).length >= 30) throw new Error('This circle is full.');
      c.members[m.id] = { ...(x || { joined: new Date().toISOString() }), id: m.id, secret: m.secret, name: m.name, color: m.color, days: days || [], reads: reads || null, seen: new Date().toISOString() };
      put(d); changed(code);
      return cState(c);
    },
    async circleRename(code, m, name) {
      guard();
      const d = db(); const c = d.__c?.[code];
      if (!c || c.members[m.id]?.secret !== m.secret) throw new Error('not in this circle');
      c.name = String(name || '').trim().slice(0, 60) || null; put(d); changed(code);
    },
    async circleLeave(code, m) {
      guard();
      const d = db(); const c = d.__c?.[code]; if (!c) return;
      if (c.members[m.id]?.secret !== m.secret) throw new Error('not in this circle');
      delete c.members[m.id];
      if (!Object.keys(c.members).length) delete d.__c[code];
      put(d); changed(code);
    },
    async react(scope, code, m, to, day, emoji) {
      guard();
      const d = db(); const r = (d.__r ||= []);
      const i = r.findIndex((x) => x.scope === scope && x.code === code && x.from === m.id && x.to === to && x.day === day);
      if (i >= 0) r.splice(i, 1);
      if (emoji) r.push({ scope, code, from: m.id, to, day, emoji });
      put(d); changed(code);
    },
    // ----- verse cards and challenges -----
    async cardSend(code, m, to, ref, note) {
      guard();
      const d = db(); const f = d.__f?.[code];
      if (!f || f.members[m.id]?.secret !== m.secret || !f.members[to] || to === m.id) throw new Error('not a friend here');
      const id = Date.now() + Math.random();
      (d.__k ||= []).push({ id, code, from: m.id, to, name: f.members[m.id].name, color: f.members[m.id].color, ref, note: String(note || '').trim().slice(0, 140) || null, at: new Date().toISOString() });
      put(d); changed(code); return id;
    },
    async cardsGet(m) { guard(); return (db().__k || []).filter((k) => k.to === m.id).map(({ to, ...k }) => k).reverse(); },
    async cardsDismiss(m, ids) { guard(); const d = db(); d.__k = (d.__k || []).filter((k) => !(k.to === m.id && ids.includes(k.id))); put(d); },
    async challengeGet(code) { guard(); return chState(db().__h?.[code]) || null; },
    async challengeSync(code, m, done, create, spec) {
      guard();
      const d = db(); d.__h ||= {};
      let c = d.__h[code];
      if (create) { if (c) throw Object.assign(new Error('taken'), { taken: true }); c = d.__h[code] = { code, ...spec, created: new Date().toISOString(), members: {} }; }
      if (!c) return null;
      const x = c.members[m.id];
      if (x && x.secret !== m.secret) throw new Error('not in this challenge');
      if (!x && Object.keys(c.members).length >= 30) throw new Error('This challenge is full.');
      c.members[m.id] = { ...(x || { joined: new Date().toISOString() }), id: m.id, secret: m.secret, name: m.name, color: m.color, done: done || [], seen: new Date().toISOString() };
      put(d); changed(code);
      return chState(c);
    },
    async challengeLeave(code, m) {
      guard();
      const d = db(); const c = d.__h?.[code]; if (!c) return;
      if (c.members[m.id]?.secret !== m.secret) throw new Error('not in this challenge');
      delete c.members[m.id];
      if (!Object.keys(c.members).length) delete d.__h[code];
      put(d); changed(code);
    },
    async reactionsGet(scope, code) { guard(); return (db().__r || []).filter((x) => x.scope === scope && x.code === code).map(({ from, to, day, emoji }) => ({ from, to, day, emoji })); },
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
    // friends: pretend to be the other person (days = list of 'YYYY-MM-DD')
    async fakeFriend(code, name, days = [], plans = [], color = COLORS[5], m) {
      m ||= { id: 'f' + rand(10, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: rand(24, ABC), name, color };
      await api.friendSync(code, { ...m, name, color }, days, plans); return m;
    },
    async fakeCircle(code, name, days = [], reads = null, color = COLORS[4], m) {
      m ||= { id: 'c' + rand(10, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: rand(24, ABC), name, color };
      await api.circleSync(code, { ...m, name, color }, days, reads, false); return m;
    },
    async fakeChallenge(code, spec, name, done = [], color = COLORS[2], m) {
      m ||= { id: 'h' + rand(10, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: rand(24, ABC), name, color };
      const d = db(); const create = !d.__h?.[code];
      await api.challengeSync(code, { ...m, name, color }, done, create, spec); return m;
    },
    async fakeCard(code, from, to, ref, note) { await api.cardSend(code, from, to, ref, note); },
    async fakeReads(code, m, reads) { await api.friendReads(code, m, reads); },
    async fakeFriendNudge(code, m, to) { await api.friendNudge(code, m, to, ymd()); },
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
    friendCreate: (code, m, days, plans) => rpc('together_friend_create', { p_code: code, ...mem(m), p_name: m.name, p_color: m.color, p_days: days, p_plans: plans }),
    friendGet: (code) => rpc('together_friend_get', { p_code: code }),
    friendSync: (code, m, days, plans) => rpc('together_friend_sync', { p_code: code, ...mem(m), p_name: m.name, p_color: m.color, p_days: days, p_plans: plans }),
    circleGet: (code) => rpc('together_circle_get', { p_code: code }),
    circleSync: (code, m, days, reads, create) => rpc('together_circle_sync', { p_code: code, ...mem(m), p_name: m.name, p_color: m.color, p_days: days, p_reads: reads, p_create: !!create }),
    circleRename: (code, m, name) => rpc('together_circle_rename', { p_code: code, ...mem(m), p_name: name }),
    circleLeave: (code, m) => rpc('together_circle_leave', { p_code: code, ...mem(m) }),
    offerSend: (kind, scope, m, to, friendCode) => rpc('together_offer_send', { p_kind: kind, p_scope: scope, ...mem(m), p_to: to, p_friend_code: friendCode }),
    offersGet: (m) => rpc('together_offers_get', mem(m)),
    offersAck: (m, ids) => rpc('together_offers_ack', { ...mem(m), p_ids: ids }),
    friendInvites: (code, m, invites) => rpc('together_friend_invites', { p_code: code, ...mem(m), p_invites: invites }),
    friendReads: (code, m, reads) => rpc('together_friend_reads', { p_code: code, ...mem(m), p_reads: reads }),
    react: (scope, code, m, to, day, emoji) => rpc('together_react', { p_scope: scope, p_code: code, ...mem(m), p_to: to, p_day: day, p_emoji: emoji || null }),
    reactionsGet: (scope, code, m) => rpc('together_reactions_get', { p_scope: scope, p_code: code, ...mem(m) }),
    cardSend: (code, m, to, ref, note) => rpc('together_card_send', { p_code: code, ...mem(m), p_to: to, p_ref: ref, p_note: note || null }),
    cardsGet: (m) => rpc('together_cards_get', mem(m)),
    cardsDismiss: (m, ids) => rpc('together_cards_dismiss', { ...mem(m), p_ids: ids }),
    challengeGet: (code) => rpc('together_challenge_get', { p_code: code }),
    challengeSync: (code, m, done, create, spec) => rpc('together_challenge_sync', { p_code: code, ...mem(m), p_name: m.name, p_color: m.color, p_done: done, p_create: !!create, p_book: spec?.book || null, p_start: spec?.start || null, p_end: spec?.end || null }),
    challengeLeave: (code, m) => rpc('together_challenge_leave', { p_code: code, ...mem(m) }),
    friendNudge: (code, m, to, day) => rpc('together_friend_nudge', { p_code: code, ...mem(m), p_to: to, p_day: day }),
    friendLeave: (code, m) => rpc('together_friend_leave', { p_code: code, ...mem(m) }),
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
const S = () => { const s = getStore('together'); s.groups ||= {}; s.leaving ||= []; s.friends ||= {}; s.leavingFriends ||= []; s.circles ||= {}; s.leavingCircles ||= []; s.challenges ||= {}; s.leavingChallenges ||= []; s.cards ||= []; return s; };
const save = () => saveStore('together');
export const me = () => S().me || null;
export function setMe({ name, color }) {
  const s = S();
  s.me = { id: s.me?.id || rand(12, 'abcdefghijkmnpqrstuvwxyz23456789'), secret: s.me?.secret || rand(32, ABC), name: name.trim().slice(0, 30), color };
  for (const g of Object.values(s.groups)) g.profileSent = null;
  for (const f of Object.values(s.friends)) f.sentSig = null;
  for (const c of Object.values(s.circles)) c.sentSig = null;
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
  if ((s.groups[code]?.members || []).length <= 1) revokeInvites('group', code);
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
      for (const code of s.leavingFriends.slice()) {
        try { if (s.me) await sv.friendLeave(code, s.me); } catch (e) { if (e.offline) throw e; }
        s.leavingFriends = s.leavingFriends.filter((c) => c !== code); save();
      }
      for (const code of s.leavingCircles.slice()) {
        try { if (s.me) await sv.circleLeave(code, s.me); } catch (e) { if (e.offline) throw e; }
        s.leavingCircles = s.leavingCircles.filter((c) => c !== code); save();
      }
      for (const code of Object.keys(s.groups)) await syncGroup(code);
      for (const code of Object.keys(s.friends)) await syncFriend(code);
      for (const code of Object.keys(s.circles)) await syncCircle(code);
      for (const code of s.leavingChallenges.slice()) {
        try { if (s.me) await sv.challengeLeave(code, s.me); } catch (e) { if (e.offline) throw e; }
        s.leavingChallenges = s.leavingChallenges.filter((c) => c !== code); save();
      }
      for (const code of Object.keys(s.challenges)) await syncChallenge(code);
      await takeCards();
      await pushInviteChanges();
      await takeOffers();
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
  addEventListener('friend-plans-changed', () => kick(500));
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


// ============================================================================
//  FRIENDS: two people linked by an invite link. Independent of any plan.
//  What leaves the phone: name, color, the dates you read on (dates only), and for plans you marked
//  "visible to friends": plan name, percent done, and whether today's reading is done.
// ============================================================================
const fcode = (c) => S().friends[c] || null;
export const friendsList = () => Object.values(S().friends).sort((a, b) => (a.joinedAt || '').localeCompare(b.joinedAt || ''));
export const getFriend = fcode;
export const friendOther = (f) => (f.members || []).find((x) => x.id !== me()?.id) || null;
export const friendMe = (f) => (f.members || []).find((x) => x.id === me()?.id) || null;

// ---------- What I read, day by day (only names: book + chapter, Life-study message; never text) ----------
// Keys: "Gen.1" a Bible chapter · "ls:john.3" a whole message · "lss:john.3.2" one section of a message
export const sharingReads = () => !!S().shareReads;
export function setSharingReads(on) {
  S().shareReads = !!on; mineMemo = null; save(); changedLocal(); kick(200);
}
export function readsByDay(limit = 45) {
  const since = addDays(streakToday(), -limit), out = {};
  const put = (iso, key) => { const d = streakDayOf(iso); if (d && d > since) (out[d] ||= []).length < 200 && out[d].push(key); };
  for (const [k, iso] of Object.entries(getStore('read') || {})) put(iso, k);
  const whole = getStore('lsread') || {};
  for (const [k, iso] of Object.entries(whole)) put(iso, 'ls:' + k);
  for (const [k, secs] of Object.entries(getStore('lsprog') || {})) {
    if (whole[k]) continue;
    for (const [i, iso] of Object.entries(secs || {})) put(iso, `lss:${k}.${i}`);
  }
  return out;
}
// Readable lines for one day's keys: ["Genesis 1–3, 5", "Life-study of John · Message 3"]
export async function readLabels(keys) {
  const m = await lsMap().catch(() => null);
  const ch = {}, ls = [], secs = {};
  for (const k of keys || []) {
    if (k.startsWith('lss:')) { const [, slug, n, i] = /^lss:(.+)\.(\d+)\.(\d+)$/.exec(k) || []; if (slug) (secs[`${slug}|${n}`] ||= []).push(+i + 1); }
    else if (k.startsWith('ls:')) { const [, slug, n] = /^ls:(.+)\.(\d+)$/.exec(k) || []; if (slug) ls.push([slug, +n]); }
    else { const [b, c] = k.split('.'); if (b && +c) (ch[b] ||= []).push(+c); }
  }
  const range = (a) => { a = [...new Set(a)].sort((x, y) => x - y); const o = []; for (let i = 0; i < a.length;) { let j = i; while (a[j + 1] === a[j] + 1) j++; o.push(j > i ? `${a[i]}–${a[j]}` : `${a[i]}`); i = j + 1; } return o.join(', '); };
  const order = getBooks().map((b) => b.id);
  const lines = Object.keys(ch).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((b) => `${getBook(b)?.name || b} ${range(ch[b])}`);
  const title = (slug) => { const b = lsBook(m, slug); return b ? lsShort(b.title) : slug; };
  const byBook = {};
  for (const [slug, n] of ls) (byBook[slug] ||= []).push(n);
  for (const [slug, ns] of Object.entries(byBook)) lines.push(`Life-study of ${title(slug)} · Message${ns.length > 1 ? 's' : ''} ${range(ns)}`);
  for (const [k, a] of Object.entries(secs)) { const [slug, n] = k.split('|'); lines.push(`Life-study of ${title(slug)} · Message ${n} · §${range(a)}`); }
  return lines;
}

// Plans visible to friends: name, how far, and today's state only
export async function publicPlans() {
  const out = [];
  for (const p of plansList()) {
    if (!p.pub) continue;
    const s = await planStatus(p).catch(() => null);
    if (!s) continue;
    const units = s.today?.units || [];
    const nm = (x) => Math.round(x * 10) / 10;
    const unit = p.ls === 'only' ? 'message' : 'chapter';
    const pd = s.perDay || {};
    const pace = p.pace === 'perWeek' && p.perWeek ? `${nm(p.perWeek)} ${unit}${p.perWeek > 1 ? 's' : ''} a week`
      : pd.avg ? `${nm(pd.avg)} ${unit}${pd.avg > 1.1 ? 's' : ''} a day` : '';
    // plan details a friend can open: scope, pace, dates and counts only (never text, notes or highlights)
    const d = { scope: String(scopeLabel(p) || '').slice(0, 120), pace: pace.slice(0, 60), start: p.start, end: s.end,
      week: (p.week || []).length || 7, ch: s.chapters, msg: s.messages, ls: p.ls || 'none', ahead: s.ahead || 0, behind: s.behind || 0 };
    out.push({ id: p.id, name: String(p.name || 'Plan').slice(0, 60), pct: Math.round(s.pct * 1000) / 1000, d,
      today: s.notStarted ? 'soon' : s.finished ? 'finished' : units.length ? (units.every((u) => unitDone(p, u)) ? 'done' : 'due') : 'rest' });
  }
  return out.slice(0, 20);
}
let mineMemo = null;
onReadChange(() => { mineMemo = null; });
addEventListener('friend-plans-changed', () => { mineMemo = null; });
addEventListener('streak-changed', () => { mineMemo = null; });
async function mine() {
  if (mineMemo && Date.now() - mineMemo.t < 1500) return mineMemo.v;
  const m = me();
  if (!m) throw new Error('Choose a name first.');
  const s = await computeStreak().catch(() => null);
  const v = { ...m, days: (s?.doneDays || []).slice(-400), plans: await publicPlans(), reads: sharingReads() ? readsByDay() : null };
  mineMemo = { t: Date.now(), v };
  return v;
}
const rememberFriend = (st, extra = {}) => {
  const s = S();
  s.friends[st.code] = { ...(s.friends[st.code] || {}), ...st, ...extra, synced: new Date().toISOString(), err: null, gone: false };
  save();
  return s.friends[st.code];
};
// Start a friendship: makes the link's code. The friend opens the link and accepts.
export async function inviteFriend() {
  const sv = server(); const m = await mine();
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      const st = await sv.friendCreate(code, m, m.days, m.plans);
      rememberFriend(st, { joinedAt: new Date().toISOString(), sentSig: JSON.stringify([m.name, m.color, m.days, m.plans]) });
      changedLocal();
      return code;
    } catch (e) { if (!e.taken) throw e; }
  }
  throw new Error('Could not make an invite. Please try again.');
}
// The code shown on the Add friend page: a fresh invite each time the page opens. Ones that were never copied
// are dropped again, so unused invites don't pile up.
export async function newFriendCode() {
  for (const f of friendsList()) if (!friendOther(f) && f.fromPage && !f.copied) removeFriend(f.code);
  const code = await inviteFriend();
  const f = getFriend(code); if (f) { f.fromPage = true; save(); }
  return code;
}
export function friendCodeCopied(code) { const f = getFriend(code); if (f) { f.copied = true; save(); } }
export function dropUnusedFriendCode(code) { const f = getFriend(code); if (f && !f.copied && !friendOther(f)) removeFriend(code); }
export async function previewFriend(code) { return server().friendGet(code); }
export async function acceptFriend(code) {
  const m = await mine();
  const st = await server().friendSync(code, m, m.days, m.plans);
  if (!st) return null;
  rememberFriend(st, { joinedAt: new Date().toISOString(), sentSig: JSON.stringify([m.name, m.color, m.days, m.plans]) });
  server().ping(code);
  changedLocal();
  return getFriend(code);
}
export function removeFriend(code) {
  const s = S();
  delete s.friends[code];
  if (!s.leavingFriends.includes(code)) s.leavingFriends.push(code);
  save(); changedLocal(); kick();
}
export async function sendFriendNudge(code, toId) {
  await server().friendNudge(code, await mine(), toId, ymd());
  server().ping(code);
  await refreshFriend(code);
}
export function friendNudgesForMe(f) {
  const id = me()?.id, since = addDays(ymd(), -2);
  return (f.nudges || []).filter((n) => n.to === id && n.day >= since);
}
async function syncFriend(code) {
  const sv = server(); const f = fcode(code);
  if (!sv || !f || !me()) return;
  const m = await mine();
  const mm = friendMe(f);
  if (mm) { mm.days = m.days; mm.plans = m.plans; save(); } // my own side is current right away, even offline
  if (mm) mm.reads = m.reads;
  const sig = JSON.stringify([m.name, m.color, m.days, m.plans]);
  let st;
  if (f.sentSig !== sig) { st = await sv.friendSync(code, m, m.days, m.plans); if (st) { f.sentSig = sig; sv.ping(code); } }
  else st = await sv.friendGet(code);
  // reading details go up separately; an older server without them keeps working
  const rsig = JSON.stringify(m.reads);
  if (st && f.readsSig !== rsig && !S().noReads) {
    try { await sv.friendReads(code, m, m.reads); f.readsSig = rsig; sv.ping(code); st = await sv.friendGet(code) || st; }
    catch (e) { if (e.offline) throw e; if (e.status === 404) S().noReads = true; }
  }
  if (!st || !st.members.some((x) => x.id === me().id)) { f.gone = true; save(); return; }
  rememberFriend(st);
}
export async function refreshFriend(code) {
  try { await syncFriend(code); syncState.offline = false; }
  catch (e) { if (e.offline) syncState.offline = true; else { const f = fcode(code); if (f) { f.err = e.message; save(); } } }
  changedLocal();
}
export function watchFriend(code, onUpdate) {
  const sv = server();
  if (!sv) return () => {};
  let t = null;
  const pull = async () => { await refreshFriend(code); onUpdate(); };
  const stopLive = sv.listen(code, () => { clearTimeout(t); t = setTimeout(pull, 250); });
  const poll = setInterval(() => { if (!document.hidden) pull(); }, 30000);
  return () => { stopLive(); clearInterval(poll); clearTimeout(t); };
}

// The friends' streak: a day counts only when BOTH read (a plan's portion, a Bible chapter, or a Life-study
// message; 3 AM day). Same forgiveness as the other streaks: one missed day in 7 is forgiven.
// today: 'done' (both read) | 'due' (waiting on someone) | 'risk' (missing today would break it)
export function friendStreak(f, today = streakToday()) {
  const a = friendMe(f), o = friendOther(f);
  const res = jointStreak([a?.days || [], ...(o ? [o.days || []] : [])], today);
  return { ...res, today: o ? res.today : 'due', mine: new Set(a?.days || []).has(today), theirs: new Set(o?.days || []).has(today), pending: !o };
}

// One streak for any number of people: a day counts only when EVERY member read (strict; no gentle option).
// A person who leaves simply stops being asked. One missed day in 7 is forgiven.
export function jointStreak(lists, today = streakToday()) {
  const sets = lists.map((l) => new Set(l));
  const res = { count: 0, longest: 0, today: 'due', day: today };
  if (!sets.length) return res;
  const all = (d) => sets.every((x) => x.has(d));
  const both = [...sets[0]].filter(all).sort();
  if (!both.length) return res;
  let cur = 0, lastGrace = null;
  for (let d = both[0]; d <= today; d = addDays(d, 1)) {
    if (all(d)) { cur++; res.longest = Math.max(res.longest, cur); }
    else if (d < today) {
      if (cur > 0 && (!lastGrace || dayDiff(lastGrace, d) >= 7)) lastGrace = d; else cur = 0;
    }
  }
  res.count = cur;
  const graceLeft = !lastGrace || dayDiff(lastGrace, today) >= 7;
  res.today = all(today) ? 'done' : cur > 0 && !graceLeft ? 'risk' : 'due';
  return res;
}

// ---------- Add a friend from a circle or group ----------
// People who share a circle or group but aren't friends: one taps "add friend". The app makes a friend code and
// leaves it for the other person (server-side, checked against the shared circle/group); their app accepts it.
export const isFriendId = (id) => friendsList().some((f) => friendOther(f)?.id === id);
export const friendRequested = (id) => { const c = (S().offered || {})[id]; return !!(c && getFriend(c)); };
export async function requestFriend(kind, scope, toId) {
  const sv = server(); const m = await mine();
  const code = await inviteFriend();
  try { await sv.offerSend(kind, scope, m, toId, code); }
  catch (e) { removeFriend(code); throw e; }
  (S().offered ||= {})[toId] = code; save(); changedLocal();
  sv.ping(code);
}
async function takeOffers() {
  const sv = server(), s = S();
  if (!s.me || s.noOffers) return;
  let list;
  try { list = await sv.offersGet(s.me); }
  catch (e) { if (e.offline) throw e; if (e.status === 404) s.noOffers = true; return; }
  const done = [];
  for (const o of list || []) {
    try { if (!isFriendId(o.from) && validCode(o.code) && !getFriend(o.code)) await acceptFriend(o.code); done.push(o.id); }
    catch (e) { if (e.offline) throw e; done.push(o.id); }
  }
  if (done.length) { try { await sv.offersAck(s.me, done); } catch (e) { if (e.offline) throw e; } changedLocal(); }
}

// ---------- Invites between friends ----------
// An invite lives on the inviter's side of the friendship: [{ id, kind: 'circle' | 'group' | 'challenge', code, name }].
const invId = (kind, code) => `${kind}:${code}`;
export async function inviteFriendsTo(kind, code, name, friendCodes) {
  const sv = server(); const m = await mine(); const s = S();
  s.sentInvites ||= {};
  for (const fc of friendCodes) {
    const list = (s.sentInvites[fc] || []).filter((x) => x.id !== invId(kind, code));
    list.push({ id: invId(kind, code), kind, code, name: String(name || '').slice(0, 60) });
    s.sentInvites[fc] = list.slice(-15);
    await sv.friendInvites(fc, m, s.sentInvites[fc]);
    sv.ping(fc);
  }
  save();
}
// Take back invitations to a circle/group that is gone (everyone left), so they vanish from friends' pages.
function revokeInvites(kind, code) {
  const s = S();
  for (const [fc, list] of Object.entries(s.sentInvites || {})) {
    if (!list.some((x) => x.id === invId(kind, code))) continue;
    s.sentInvites[fc] = list.filter((x) => x.id !== invId(kind, code));
    (s.inviteDirty ||= {})[fc] = true;
  }
  save(); kick(200);
}
async function pushInviteChanges() {
  const s = S(), sv = server();
  for (const fc of Object.keys(s.inviteDirty || {})) {
    if (!getFriend(fc)) { delete s.inviteDirty[fc]; continue; }
    try { await sv.friendInvites(fc, await mine(), s.sentInvites?.[fc] || []); delete s.inviteDirty[fc]; sv.ping(fc); save(); }
    catch (e) { if (e.offline) throw e; delete s.inviteDirty[fc]; }
  }
}
export const invitedFriends = (kind, code) => Object.entries(S().sentInvites || {}).filter(([, l]) => l.some((x) => x.id === invId(kind, code))).map(([fc]) => fc);
// Invitations waiting for me: [{ id, kind, code, name, from: { id, name, color }, friend }]
export function invitationsForMe() {
  const s = S(), out = [];
  for (const f of friendsList()) {
    const o = friendOther(f);
    for (const x of o?.invites || []) {
      if (!x?.id || (s.dismissed || {})[x.id]) continue;
      if (x.kind === 'circle' ? getCircle(x.code) : x.kind === 'challenge' ? getChallenge(x.code) : getGroup(x.code)) continue;
      out.push({ ...x, from: o, friend: f.code });
    }
  }
  return out;
}
export function dismissInvitation(id) { const s = S(); (s.dismissed ||= {})[id] = 1; save(); changedLocal(); }

// ============================================================================
//  STREAK CIRCLES: two or more people (friends or a whole group) opt in to one shared streak, whatever plans
//  each follows. Strict: a day counts only if everyone in the circle read. Joining and leaving is per person.
// ============================================================================
export const circlesList = () => Object.values(S().circles).sort((a, b) => (a.joinedAt || '').localeCompare(b.joinedAt || ''));
export const getCircle = (c) => S().circles[c] || null;
export const circleMe = (c) => (c.members || []).find((x) => x.id === me()?.id) || null;
export const circleOthers = (c) => (c.members || []).filter((x) => x.id !== me()?.id);
export function circleStreak(c, today = streakToday()) {
  const ms = c.members || [];
  const res = jointStreak(ms.map((m) => m.days || []), today);
  res.who = ms.map((m) => ({ ...m, today: (m.days || []).includes(today) }));
  res.pending = ms.length < 2;
  if (res.pending) { res.count = 0; res.today = 'due'; }
  return res;
}
const rememberCircle = (st, extra = {}) => {
  const s = S();
  s.circles[st.code] = { ...(s.circles[st.code] || {}), ...st, ...extra, synced: new Date().toISOString(), err: null, gone: false };
  save();
  return s.circles[st.code];
};
const circleSig = (m) => JSON.stringify([m.name, m.color, m.days, m.reads]);
export async function createCircle(name = '') {
  const sv = server(); const m = await mine();
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      let st = await sv.circleSync(code, m, m.days, m.reads, true);
      name = String(name || '').trim().slice(0, 60);
      if (name) { try { await sv.circleRename(code, m, name); st = { ...st, name }; } catch (e) { if (e.offline) throw e; } }
      rememberCircle(st, { joinedAt: new Date().toISOString(), sentSig: circleSig(m) });
      changedLocal();
      return code;
    } catch (e) { if (!e.taken) throw e; }
  }
  throw new Error('Could not make a code. Please try again.');
}
export async function renameCircle(code, name) {
  name = String(name || '').trim().slice(0, 60);
  await server().circleRename(code, await mine(), name);
  const c = getCircle(code); if (c) { c.name = name || null; save(); }
  server().ping(code); changedLocal();
}
export async function previewCircle(code) { return server().circleGet(code); }
export async function joinCircle(code) {
  const m = await mine();
  const st = await server().circleSync(code, m, m.days, m.reads, false);
  if (!st) return null;
  rememberCircle(st, { joinedAt: new Date().toISOString(), sentSig: circleSig(m) });
  server().ping(code);
  changedLocal();
  return getCircle(code);
}
export function leaveCircle(code) {
  const s = S();
  if ((s.circles[code]?.members || []).length <= 1) revokeInvites('circle', code);
  delete s.circles[code];
  if (!s.leavingCircles.includes(code)) s.leavingCircles.push(code);
  save(); changedLocal(); kick();
}
async function syncCircle(code) {
  const sv = server(); const c = getCircle(code);
  if (!sv || !c || !me()) return;
  const m = await mine();
  const mm = circleMe(c);
  if (mm) { mm.days = m.days; mm.reads = m.reads; save(); }
  const sig = circleSig(m);
  let st;
  if (c.sentSig !== sig) { st = await sv.circleSync(code, m, m.days, m.reads, false); if (st) { c.sentSig = sig; sv.ping(code); } }
  else st = await sv.circleGet(code);
  if (!st || !st.members.some((x) => x.id === me().id)) { c.gone = true; save(); return; }
  rememberCircle(st);
}
export async function refreshCircle(code) {
  try { await syncCircle(code); syncState.offline = false; }
  catch (e) { if (e.offline) syncState.offline = true; else { const c = getCircle(code); if (c) { c.err = e.message; save(); } } }
  changedLocal();
}
export function watchCircle(code, onUpdate) {
  const sv = server();
  if (!sv) return () => {};
  let t = null;
  const pull = async () => { await refreshCircle(code); onUpdate(); };
  const stopLive = sv.listen(code, () => { clearTimeout(t); t = setTimeout(pull, 250); });
  const poll = setInterval(() => { if (!document.hidden) pull(); }, 30000);
  return () => { stopLive(); clearInterval(poll); clearTimeout(t); };
}

// ----- Reactions: one quiet tap on someone's reading day (no text, no notifications) -----
export const REACTIONS = ['🙏', '❤️', '🙌', '👏'];
export async function getReactions(scope, code) {
  const sv = server();
  return await sv.reactionsGet(scope, code, await mine());
}
// emoji null removes my reaction. Errors bubble up (offline, or status 404 = SQL not run yet).
export async function sendReaction(scope, code, to, day, emoji) {
  const sv = server();
  await sv.react(scope, code, await mine(), to, day, emoji);
  sv.ping(code);
}


// ============================================================================
//  MILESTONES: quiet badges for what two or more people have read together. Worked out on the phone from
//  the shared reading dates, so there is nothing to store and no ranking. A day counts when everyone read.
// ============================================================================
export const MILESTONES = [7, 30, 50, 75, 100, 365];
export function togetherDays(lists) {
  if (!lists.length || lists.some((l) => !(l || []).length)) return 0;
  const sets = lists.map((l) => new Set(l));
  return [...sets[0]].filter((d) => sets.every((x) => x.has(d))).length;
}
export function milestones(lists) {
  const n = togetherDays(lists);
  return { days: n, earned: MILESTONES.filter((x) => n >= x), next: MILESTONES.find((x) => n < x) || null };
}

// ============================================================================
//  VERSE CARDS: send a verse to a friend with a short note. Only the reference ("Php.4.6") and the note
//  go up; the receiver sees the verse text from their own Bible. Cards expire after 30 days.
// ============================================================================
export const cardsForMe = () => (S().cards || []).filter((k) => !(S().cardGone || {})[k.id]);
export async function sendCard(friendCode, toId, ref, note) {
  const sv = server();
  await sv.cardSend(friendCode, await mine(), toId, ref, String(note || '').trim().slice(0, 140));
  sv.ping(friendCode);
}
export async function dismissCard(id) {
  const s = S();
  (s.cardGone ||= {})[id] = 1; save(); changedLocal();
  try { await server().cardsDismiss(s.me, [id]); } catch (e) { if (e.offline) return; }
}
async function takeCards() {
  const sv = server(), s = S();
  if (!s.me || s.noCards) return;
  let list;
  try { list = await sv.cardsGet(s.me); }
  catch (e) { if (e.offline) throw e; if (e.status === 404) s.noCards = true; return; }
  const before = JSON.stringify((s.cards || []).map((k) => k.id));
  s.cards = list || [];
  for (const id of Object.keys(s.cardGone || {})) if (!s.cards.some((k) => String(k.id) === id)) delete s.cardGone[id];
  save();
  if (JSON.stringify(s.cards.map((k) => k.id)) !== before) changedLocal();
}

// ============================================================================
//  GROUP CHALLENGES: a one-week goal such as "everyone reads Philippians". Joined by an in-app invite from a
//  friend. Shared: name, color and which chapter numbers each person finished (never text or notes).
//  A chapter counts when it was marked read on or after the challenge's first day.
// ============================================================================
export const challengesList = () => Object.values(S().challenges).sort((a, b) => (a.joinedAt || '').localeCompare(b.joinedAt || ''));
export const getChallenge = (c) => S().challenges[c] || null;
export const challengeMe = (c) => (c.members || []).find((x) => x.id === me()?.id) || null;
export const challengeTitle = (c) => `${getBook(c.book)?.name || c.book}`;
export const chapterCount = (book) => getBook(book)?.chapters || getBook(book)?.chapterCount || (getBook(book)?.verses || []).length || 0;
export function myChallengeDone(c) {
  const n = chapterCount(c.book), out = [];
  const rd = getStore('read') || {};
  for (let i = 1; i <= n; i++) { const iso = rd[`${c.book}.${i}`]; const d = iso && streakDayOf(iso); if (d && d >= c.start) out.push(i); }
  return out;
}
export function challengeStatus(c, today = streakToday()) {
  const total = chapterCount(c.book), ms = c.members || [];
  const who = ms.map((m) => ({ ...m, n: (m.done || []).length, full: total > 0 && (m.done || []).length >= total }));
  const sum = who.reduce((a, m) => a + Math.min(m.n, total), 0);
  return { total, who, pct: total && who.length ? sum / (total * who.length) : 0, all: who.length > 1 && who.every((m) => m.full),
    over: today > c.end, daysLeft: Math.max(0, dayDiff(today, c.end) + 1), pending: ms.length < 2 };
}
const challengeSig = (m, done) => JSON.stringify([m.name, m.color, done]);
const rememberChallenge = (st, extra = {}) => {
  const s = S();
  s.challenges[st.code] = { ...(s.challenges[st.code] || {}), ...st, ...extra, synced: new Date().toISOString(), err: null, gone: false };
  save();
  return s.challenges[st.code];
};
export async function createChallenge(book) {
  const sv = server(); const m = await mine();
  const start = streakToday(), spec = { book, start, end: addDays(start, 6) };
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    const c0 = { ...spec };
    const done = myChallengeDone(c0);
    try {
      const st = await sv.challengeSync(code, m, done, true, spec);
      rememberChallenge(st, { joinedAt: new Date().toISOString(), sentSig: challengeSig(m, done) });
      changedLocal();
      return code;
    } catch (e) { if (!e.taken) throw e; }
  }
  throw new Error('Could not make a code. Please try again.');
}
export async function joinChallenge(code) {
  const m = await mine();
  const pre = await server().challengeGet(code);
  if (!pre || pre.end < streakToday()) return null;
  const done = myChallengeDone(pre);
  const st = await server().challengeSync(code, m, done, false, null);
  if (!st) return null;
  rememberChallenge(st, { joinedAt: new Date().toISOString(), sentSig: challengeSig(m, done) });
  server().ping(code);
  changedLocal();
  return getChallenge(code);
}
export function leaveChallenge(code) {
  const s = S();
  if ((s.challenges[code]?.members || []).length <= 1) revokeInvites('challenge', code);
  delete s.challenges[code];
  if (!s.leavingChallenges.includes(code)) s.leavingChallenges.push(code);
  save(); changedLocal(); kick();
}
async function syncChallenge(code) {
  const sv = server(); const c = getChallenge(code);
  if (!sv || !c || !me()) return;
  if (streakToday() > addDays(c.end, 7)) { leaveChallenge(code); return; } // a week after it ends it quietly goes away
  const m = await mine();
  const done = myChallengeDone(c);
  const mm = challengeMe(c);
  if (mm) { mm.done = done; save(); }
  const sig = challengeSig(m, done);
  let st;
  if (c.sentSig !== sig) { st = await sv.challengeSync(code, m, done, false, null); if (st) { c.sentSig = sig; sv.ping(code); } }
  else st = await sv.challengeGet(code);
  if (!st || !st.members.some((x) => x.id === me().id)) { c.gone = true; save(); return; }
  rememberChallenge(st);
}
export async function refreshChallenge(code) {
  try { await syncChallenge(code); syncState.offline = false; }
  catch (e) { if (e.offline) syncState.offline = true; else { const c = getChallenge(code); if (c) { c.err = e.message; save(); } } }
  changedLocal();
}
export function watchChallenge(code, onUpdate) {
  const sv = server();
  if (!sv) return () => {};
  let t = null;
  const pull = async () => { await refreshChallenge(code); onUpdate(); };
  const stopLive = sv.listen(code, () => { clearTimeout(t); t = setTimeout(pull, 250); });
  const poll = setInterval(() => { if (!document.hidden) pull(); }, 30000);
  return () => { stopLive(); clearInterval(poll); clearTimeout(t); };
}
