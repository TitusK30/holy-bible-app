// Your reading streak: how many days in a row you read. The reading tracker is the source of truth;
// nothing here stores checkmarks.
// - A streak day runs from 4:00 AM to 4:00 AM (phone's local time), so late-night reading counts for that evening.
// - A day counts when, that day, you finish a day's portion of any plan (catching up counts too), OR you mark
//   any one Bible chapter or any one Life-study message as read, in a plan or not.
// - Plan days with nothing scheduled, days whose plan reading you had already done ahead, and paused days
//   neither count nor break the streak. A day outside every plan (or with no plans) with no reading is a miss.
// - One missed day in any 7 is forgiven automatically (a "grace day"), so a single slip doesn't zero it out.
// - Today never breaks the streak: until it's read it is "waiting". If missing today would break it
//   (the grace day is already used, e.g. yesterday was missed), today is "at risk" and the flame turns to ice.
import { appDayOf, plansList, planPortions, unitTime, ymd, addDays, dayDiff, getPlan, savePlan } from './plans.js';
import { getStore, saveStore } from './user.js';

// The streak day is the shared app day (starts at 3 AM, see plans.js).
export const streakDayOf = (t = new Date()) => appDayOf(t);
export const streakToday = () => streakDayOf(new Date());

const st = () => getStore('streak'); // { pauses: [[from, to|null]] }
const pauses = () => st().pauses || [];
export const isPaused = (d = streakToday()) => pauses().some(([a, b]) => a <= d && (!b || d <= b));
export function setPaused(on) {
  const t = streakToday(), ps = pauses().slice();
  if (on && !isPaused(t)) ps.push([t, null]);
  if (!on) {
    for (let i = ps.length - 1; i >= 0; i--) {
      if (ps[i][1]) continue;
      if (ps[i][0] >= t) ps.splice(i, 1); else ps[i] = [ps[i][0], addDays(t, -1)];
    }
  }
  st().pauses = ps;
  saveStore('streak');
  dispatchEvent(new Event('streak-changed'));
}

async function planInfo(p, today = streakToday()) {
  // each day's portion as it stood that day (an adaptive plan's portions change as you read ahead or miss days)
  const { byDate: portions, first, last, atoms: all } = await planPortions(p, streakDayOf, today);
  const readW = new Map();
  const dayOfAtom = new Map();
  for (const a of all) {
    const day = streakDayOf(unitTime(p, a.u));
    dayOfAtom.set(a.key, day);
    if (day) readW.set(day, (readW.get(day) || 0) + a.w);
  }
  const byDate = new Map();
  for (const [d, atoms] of portions) byDate.set(d, atoms.map((a) => ({ ...a, day: dayOfAtom.get(a.key) ?? streakDayOf(unitTime(p, a.u)) })));
  return { first, last, byDate, readW };
}

// Streak days on which any Bible chapter or any whole Life-study message was marked read.
function readDays() {
  const out = new Set();
  for (const k of ['read', 'lsread']) for (const iso of Object.values(getStore(k) || {})) { const d = streakDayOf(iso); if (d) out.add(d); }
  return out;
}

// 'done' | 'ahead' (already read) | 'rest' (nothing due) | 'miss'
function classify(infos, anyRead, d) {
  if (anyRead.has(d)) return 'done';
  let due = false, ahead = false, covered = false;
  for (const x of infos) {
    if (d >= x.first && d <= x.last) covered = true;
    const atoms = x.byDate.get(d);
    if (!atoms || !atoms.length) continue;
    const need = atoms.reduce((a, b) => a + b.w, 0);
    const got = x.readW.get(d) || 0;
    if (got >= need * 0.9 - 1e-9) return 'done';
    if (atoms.every((a) => a.day && a.day <= d)) { if (got > 0) return 'done'; ahead = true; continue; }
    due = true;
  }
  return ahead ? 'ahead' : due || !covered ? 'miss' : 'rest';
}

// { count, longest, today: 'done' | 'due' (waiting) | 'risk' (breaks unless read today) | 'rest' | 'pause' }
export async function computeStreak(today = streakToday()) {
  const infos = await Promise.all(plansList().map((p) => planInfo(p, today)));
  const anyRead = readDays();
  let start = today;
  for (const x of infos) if (x.first < start) start = x.first;
  for (const d of anyRead) if (d < start) start = d;
  if (dayDiff(start, today) > 3000) start = addDays(today, -3000);
  let cur = 0, longest = 0, lastGrace = null, ts = 'rest';
  const doneDays = [];
  for (let d = start; d <= today; d = addDays(d, 1)) {
    let s = classify(infos, anyRead, d);
    if (isPaused(d) && s !== 'done') s = 'pause';
    if (s === 'done') { cur++; longest = Math.max(longest, cur); doneDays.push(d); }
    else if (s === 'miss' && d < today) {
      if (cur > 0 && (!lastGrace || dayDiff(lastGrace, d) >= 7)) { s = 'grace'; lastGrace = d; }
      else cur = 0;
    }
    if (d === today) ts = s;
  }
  // Would leaving today unread break the streak? Only when there is one and the weekly grace day is used up.
  const graceLeft = !lastGrace || dayDiff(lastGrace, today) >= 7;
  const state = ts === 'done' ? 'done' : ts === 'pause' ? 'pause' : ts === 'miss' ? (cur > 0 && !graceLeft ? 'risk' : 'due') : 'rest';
  return { count: cur, longest, today: state, day: today, doneDays };
}

// ---------- One plan's own streak ----------
// Same clock and rules as the reading streak, but only this plan's readings count: a day continues it when
// you finish (>= 90%) that day's portion, catching up included. Days with nothing scheduled in the plan,
// portions already read ahead, and days this plan's streak is paused are neutral. One missed day a week is forgiven.
const planPauses = (p) => p.streakPauses || [];
export const isPlanPaused = (p, d = streakToday()) => planPauses(p).some(([a, b]) => a <= d && (!b || d <= b));
export function setPlanPaused(id, on) {
  const p = getPlan(id);
  if (!p) return;
  const t = streakToday(), ps = planPauses(p).slice();
  if (on && !isPlanPaused(p, t)) ps.push([t, null]);
  if (!on) {
    for (let i = ps.length - 1; i >= 0; i--) {
      if (ps[i][1]) continue;
      if (ps[i][0] >= t) ps.splice(i, 1); else ps[i] = [ps[i][0], addDays(t, -1)];
    }
  }
  p.streakPauses = ps;
  savePlan(p);
  dispatchEvent(new Event('streak-changed'));
}
function classifyPlan(x, d) {
  const atoms = x.byDate.get(d);
  if (!atoms || !atoms.length) return 'rest';
  const need = atoms.reduce((a, b) => a + b.w, 0);
  const got = x.readW.get(d) || 0;
  if (got >= need * 0.9 - 1e-9) return 'done';
  if (atoms.every((a) => a.day && a.day <= d)) return got > 0 ? 'done' : 'ahead';
  return 'miss';
}
export async function computePlanStreak(p, today = streakToday()) {
  const x = await planInfo(p, today);
  let cur = 0, longest = 0, lastGrace = null, ts = 'rest';
  let start = x.first;
  if (dayDiff(start, today) > 3000) start = addDays(today, -3000);
  for (let d = start; d <= today; d = addDays(d, 1)) {
    let s = classifyPlan(x, d);
    if (isPlanPaused(p, d) && s !== 'done') s = 'pause';
    if (s === 'done') { cur++; longest = Math.max(longest, cur); }
    else if (s === 'miss' && d < today) {
      if (cur > 0 && (!lastGrace || dayDiff(lastGrace, d) >= 7)) { s = 'grace'; lastGrace = d; }
      else cur = 0;
    }
    if (d === today) ts = s;
  }
  const graceLeft = !lastGrace || dayDiff(lastGrace, today) >= 7;
  const state = ts === 'done' ? 'done' : ts === 'pause' ? 'pause' : ts === 'miss' ? (cur > 0 && !graceLeft ? 'risk' : 'due') : 'rest';
  return { count: cur, longest, today: state, day: today, graceLeft };
}

// ---------- UI: one small flame with the number inside (reading page, Plans and Tracker top bars) ----------
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const BODY = 'M16 1.6c1.2 6.1 5.2 9.6 8.1 13.4 2 2.6 3.3 5.4 3.3 9.1A11.4 11.4 0 0 1 16 35.5 11.4 11.4 0 0 1 4.6 24.1c0-4.6 2.1-7.8 4.6-10.4.4 2.7 1.5 4.6 3.4 5.6-.8-6.4.4-12 3.4-17.7z';
const CORE = 'M16 16.5c.9 3 3 4.6 4.3 6.4 1 1.4 1.6 2.8 1.6 4.4a5.9 5.9 0 0 1-11.8 0c0-2.6 1.5-4.4 3-5.9.3 1.2.8 2 1.6 2.5-.2-2.6.3-5.1 1.3-7.4z';
// a small plain flame for inline use (group member streaks)
export const FLAME = `<svg viewBox="0 0 32 37" class="flame"><path d="${BODY}"/></svg>`;
let uid = 0;
// state: 'done' | 'due' | 'risk' | 'rest' | 'pause'
export function flameSvg(count, state, cls = '') {
  const id = 'fl' + ++uid;
  const n = String(count);
  const fs = n.length >= 4 ? 7.2 : n.length === 3 ? 8.8 : 11;
  const look = state === 'done' ? 'lit' : state === 'risk' ? 'ice' : state === 'pause' ? 'paused' : 'wait';
  const inner = look === 'lit'
    ? `<g clip-path="url(#${id})"><rect class="fl-fill" x="0" y="0" width="32" height="37"/><path class="fl-core" d="${CORE}"/></g>`
    : look === 'ice'
      ? `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" class="ice-a"/><stop offset="1" class="ice-b"/></linearGradient></defs>
         <path d="${BODY}" fill="url(#${id}g)"/>
         <g clip-path="url(#${id})"><path class="fl-shine" d="M9.5 15.5c-2 2.6-2.8 5.4-2.4 8.6"/>
         <path class="fl-crack" d="M16.4 2.4l-1.5 5.2 2.1 3-2.6 4.4 2.2 2.8-1.9 3.4M15.6 29.2l1.8 2.4-1.3 3.6"/>
         <path class="fl-crack-b" d="M14.9 7.6l-2.3 1.6M17 10.6l2 .7M14.4 15l-2.1 1.2"/></g>`
      : look === 'wait' ? `<ellipse class="fl-ember" cx="16" cy="33" rx="3.6" ry="1.5"/>` : '';
  return `<svg viewBox="0 0 32 37" class="flame-n ${look} ${cls}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs>${inner}
    <path class="fl-edge" d="${BODY}"/><text x="16" y="${27.2 + (11 - fs) * 0.32}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle">${n}</text></svg>`;
}

const dayWord = (n) => (n === 1 ? 'day' : 'days');
const LABEL = { done: 'read today', due: 'not read yet today', rest: 'nothing due today', risk: 'read today to keep it', pause: 'paused' };

// one flame button per sheet opener given; all share one computed state (so the fill-in plays on each)
export async function streakChips(...openers) {
  const s = await computeStreak();
  // the flame fills from the bottom the first time it turns lit on a day you were watching it wait
  let seen = null; try { seen = JSON.parse(localStorage.getItem('streak-seen')); } catch {}
  const fill = s.today === 'done' && seen && seen.day === s.day && seen.s !== 'done';
  try { localStorage.setItem('streak-seen', JSON.stringify({ day: s.day, s: s.today })); } catch {}
  return openers.map((openSheet) => {
    const b = h('button', 'streak-chip', flameSvg(s.count, s.today, fill ? 'fill-in' : ''));
    b.setAttribute('aria-label', `Reading streak: ${s.count} ${dayWord(s.count)}, ${LABEL[s.today]}`);
    b.onclick = () => openSheet(streakSheet(s), 'half');
    return b;
  });
}

export const MILESTONES = [7, 30, 50, 75, 100, 365];
// Quiet round badges for the longest run you've reached (earned ones stay, nothing to rank)
function badgesFor(longest) {
  const earned = MILESTONES.filter((n) => longest >= n);
  if (!earned.length) return null;
  const row = h('div', 'tg-badges sk-badges');
  row.innerHTML = earned.map((n) => `<div class="tg-badge"><b>${n}</b><span>day streak</span></div>`).join('');
  return row;
}
function streakSheet(s) {
  const box = h('div', 'streak-sheet');
  const paused = isPaused();
  const line = paused ? 'Paused' : { done: 'Read today', due: 'Not read yet today', rest: 'Nothing due today', risk: 'Read today to keep it' }[s.today];
  box.innerHTML = `
    <div class="sk-hero">${flameSvg(s.count, paused ? 'pause' : s.today)}<div><b>${s.count}</b><span>${dayWord(s.count)} in a row</span><em>${line}</em></div></div>
    ${s.longest > s.count ? `<p class="sk-best">Longest: ${s.longest} ${dayWord(s.longest)}</p>` : ''}
    <div class="sk-how">Finish a plan’s reading or mark any chapter or Life-study message read. Days start at 3 AM. One missed day a week is forgiven.</div>`;
  const row = h('div', 'sk-pause', `<span><b>Pause my streak</b><small>For travel or a hard week.</small></span><button class="toggle${paused ? ' on' : ''}" aria-label="Pause my streak"></button>`);
  row.querySelector('.toggle').onclick = () => { setPaused(!isPaused()); computeStreak().then((n) => box.replaceWith(streakSheet(n))); };
  box.append(row);
  const bd = badgesFor(s.longest); if (bd) box.insertBefore(bd, box.querySelector('.sk-how'));
  return box;
}

// The flame beside a plan's name (plan cards and the plan page). Tapping opens that plan's streak sheet.
export async function planStreakChip(p, openSheet) {
  const s = await computePlanStreak(p);
  const paused = isPlanPaused(p);
  // a span, not a button: on plan cards it sits inside the card's header button
  const b = h('span', 'streak-chip plan-streak', flameSvg(s.count, paused ? 'pause' : s.today));
  b.setAttribute('role', 'button'); b.tabIndex = 0;
  b.setAttribute('aria-label', `${p.name} streak: ${s.count} ${dayWord(s.count)}, ${paused ? 'paused' : LABEL[s.today]}`);
  b.onclick = (e) => { e.stopPropagation(); openSheet(planStreakSheet(p, s), 'half'); };
  return b;
}
function planStreakSheet(p, s) {
  const box = h('div', 'streak-sheet');
  const paused = isPlanPaused(p);
  const line = paused ? 'Paused' : { done: 'Today’s portion is read', due: 'Today’s portion isn’t read yet', rest: 'Nothing due today', risk: 'Read today’s portion to keep it' }[s.today];
  box.innerHTML = `
    <div class="sk-plan"></div>
    <div class="sk-hero">${flameSvg(s.count, paused ? 'pause' : s.today)}<div><b>${s.count}</b><span>${dayWord(s.count)} in a row</span><em>${line}</em></div></div>
    ${s.longest > s.count ? `<p class="sk-best">Longest: ${s.longest} ${dayWord(s.longest)}</p>` : ''}
    <div class="sk-how">Finish this plan’s portion each day to keep it going. Catching up counts. Days start at 3 AM. Days with nothing scheduled don’t count against you, and one missed day a week is forgiven.</div>`;
  box.querySelector('.sk-plan').textContent = p.name;
  { const bd = badgesFor(s.longest); if (bd) box.insertBefore(bd, box.querySelector('.sk-how')); }
  const row = h('div', 'sk-pause', `<span><b>Pause this plan’s streak</b><small>Your other streaks keep going.</small></span><button class="toggle${paused ? ' on' : ''}" aria-label="Pause this plan’s streak"></button>`);
  row.querySelector('.toggle').onclick = () => {
    setPlanPaused(p.id, !isPlanPaused(p));
    const np = getPlan(p.id) || p;
    computePlanStreak(np).then((n) => box.replaceWith(planStreakSheet(np, n)));
  };
  box.append(row);
  return box;
}
