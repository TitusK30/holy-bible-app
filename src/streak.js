// Your reading streak: how many days in a row you read. The reading tracker is the source of truth;
// nothing here stores checkmarks.
// - A streak day runs from 4:00 AM to 4:00 AM (phone's local time), so late-night reading counts for that evening.
// - A day counts when, that day, you finish a day's portion of any plan (catching up counts too), OR you mark
//   any one Bible chapter or any one Life-study message as read, in a plan or not.
// - Plan days with nothing scheduled, days whose plan reading you had already done ahead, and paused days
//   neither count nor break the streak. A day outside every plan (or with no plans) with no reading is a miss.
// - A single missed day is forgiven; two missed days in a row break it.
// - Today never breaks the streak: until it's read it is "waiting". If yesterday was missed, missing today
//   would break it, so today is "at risk" and the flame turns to ice. Reading today turns it back to a flame.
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

// ---------- Revive ----------
// Miss two days in a row and the streak would break, but for a few days it can be earned back: the day you
// return, read as many chapters / Life-study messages / plan portions as days you missed (2 for 2 days, 3 for 3,
// 4 for 4). Past 4 missed days it is gone. Reviving restores the streak to where it was (plus today).
export const REVIVE_MAX = 4;
// ONE-TIME REPAIR (2026-12-30, user's request): Lauren's and Titus's shared streak and Lauren's own streak were
// restored by hand. Only days up to `through` are affected; from the next day on the normal rules apply.
// `personal`: member id -> own streak restored to `count` as of the end of `through`.
// `pairs`: sorted "idA|idB" -> shared streak restored to `count` as of the end of `through`.
export const REPAIR = {
  personal: { jvrsbsdztq97: { through: '2026-12-29', count: 12 } },
  pairs: {
    'jvrsbsdztq97|mf9enrbvseg6': { through: '2026-12-29', count: 12 },
    // 2027-01-01: Titus + Luke restored to the 3 they had on Dec 30 (Dec 31 then adds one)
    'hwsyd2pzcuwn|mf9enrbvseg6': { through: '2026-12-30', count: 3 },
  },
};
const reviveOk = (miss, saved, level) => miss >= 2 && miss <= REVIVE_MAX && saved > 0 && level >= miss;
// chapters + whole Life-study messages marked read, per streak day
function unitsByDay() {
  const out = new Map();
  for (const k of ['read', 'lsread']) for (const iso of Object.values(getStore(k) || {})) { const d = streakDayOf(iso); if (d) out.set(d, (out.get(d) || 0) + 1); }
  return out;
}
// how many daily portions of one plan were read on day d (catch-up counts)
function portionsOn(x, d) {
  const atoms = x.byDate.get(d);
  if (!atoms || !atoms.length) return 0;
  const need = atoms.reduce((a, b) => a + b.w, 0);
  return need > 0 ? Math.floor((x.readW.get(d) || 0) / need + 0.1) : 0;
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
  let cur = 0, longest = 0, miss = 0, saved = 0, ts = 'rest', todayLevel = 0;
  const doneDays = [], levels = {};
  const units = unitsByDay();
  const levelOn = (d) => Math.max(units.get(d) || 0, infos.reduce((a, x) => a + portionsOn(x, d), 0));
  // One-time repair (2026-12-30): see REPAIR below. Days up to the repair day are replaced by a restored count.
  const rep = REPAIR.personal[getStore('together')?.me?.id];
  if (rep) { cur = rep.count; longest = Math.max(longest, cur); }
  for (let d = start; d <= today; d = addDays(d, 1)) {
    if (rep && d <= rep.through) continue;
    let s = classify(infos, anyRead, d);
    if (isPaused(d) && s !== 'done') s = 'pause';
    if (s === 'done') {
      const lv = levelOn(d);
      if (lv >= 2) levels[d] = Math.min(lv, REVIVE_MAX);
      if (d === today) todayLevel = lv;
      if (reviveOk(miss, saved, lv)) { cur = saved + 1; miss = 0; }
      else if (d === today && miss >= 2 && miss <= REVIVE_MAX && saved > 0) { /* read, but not enough yet: stay in the revive window */ }
      else { cur = (miss >= 2 ? 0 : cur) + 1; miss = 0; }
      longest = Math.max(longest, cur); doneDays.push(d);
    } else if (s === 'miss' && d < today) {
      if (++miss === 2) saved = cur;
      if (miss >= 2) cur = 0; // two missed days in a row break it (it can be revived for a few days)
    }
    if (d === today) ts = s;
  }
  // Would leaving today unread break the streak? Only when there is one and yesterday was already missed.
  let state = ts === 'done' ? 'done' : ts === 'pause' ? 'pause' : ts === 'miss' ? (cur > 0 && miss === 1 ? 'risk' : 'due') : 'rest';
  let revive = null;
  if (miss >= 2 && miss <= REVIVE_MAX && saved > 0 && ts !== 'pause') {
    revive = { need: miss, have: todayLevel, was: saved };
    state = 'revive';
  }
  return { count: cur, longest, today: state, day: today, doneDays, levels, revive };
}

// ---------- One plan's own streak ----------
// Same clock and rules as the reading streak, but only this plan's readings count: a day continues it when
// you finish (>= 90%) that day's portion, catching up included. Days with nothing scheduled in the plan,
// portions already read ahead, and days this plan's streak is paused are neutral. One missed day is forgiven; two in a row break it.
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
  let cur = 0, longest = 0, miss = 0, saved = 0, ts = 'rest', todayLevel = 0;
  let start = x.first;
  if (dayDiff(start, today) > 3000) start = addDays(today, -3000);
  for (let d = start; d <= today; d = addDays(d, 1)) {
    let s = classifyPlan(x, d);
    if (isPlanPaused(p, d) && s !== 'done') s = 'pause';
    if (s === 'done') {
      const lv = portionsOn(x, d);
      if (d === today) todayLevel = lv;
      if (reviveOk(miss, saved, lv)) { cur = saved + 1; miss = 0; }
      else if (d === today && miss >= 2 && miss <= REVIVE_MAX && saved > 0) { /* not enough yet */ }
      else { cur = (miss >= 2 ? 0 : cur) + 1; miss = 0; }
      longest = Math.max(longest, cur);
    } else if (s === 'miss' && d < today) {
      if (++miss === 2) saved = cur;
      if (miss >= 2) cur = 0; // two missed days in a row break it (it can be revived for a few days)
    }
    if (d === today) ts = s;
  }
  let state = ts === 'done' ? 'done' : ts === 'pause' ? 'pause' : ts === 'miss' ? (cur > 0 && miss === 1 ? 'risk' : 'due') : 'rest';
  let revive = null;
  if (miss >= 2 && miss <= REVIVE_MAX && saved > 0 && ts !== 'pause') { revive = { need: miss, have: todayLevel, was: saved }; state = 'revive'; }
  return { count: cur, longest, today: state, day: today, revive };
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
  const look = state === 'done' ? 'lit' : (state === 'risk' || state === 'revive') ? 'ice' : state === 'pause' ? 'paused' : 'wait';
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

const reviveLine = (r, what) => `Revive it: read ${r.need} ${what} today (${Math.min(r.have, r.need)} of ${r.need})`;
const dayWord = (n) => (n === 1 ? 'day' : 'days');
const LABEL = { done: 'read today', due: 'not read yet today', rest: 'nothing due today', risk: 'read today to keep it', pause: 'paused', revive: 'read more today to revive it' };

// one flame button per sheet opener given; all share one computed state (so the fill-in plays on each)
export async function streakChips(...openers) {
  const s = await computeStreak();
  // the flame fills from the bottom the first time it turns lit on a day you were watching it wait
  let seen = null; try { seen = JSON.parse(localStorage.getItem('streak-seen')); } catch {}
  const fill = s.today === 'done' && seen && seen.day === s.day && seen.s !== 'done';
  try { localStorage.setItem('streak-seen', JSON.stringify({ day: s.day, s: s.today })); } catch {}
  return openers.map((openSheet) => {
    const b = h('button', 'streak-chip', flameSvg(s.revive ? s.revive.was : s.count, s.today, fill ? 'fill-in' : ''));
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
  const line = paused ? 'Paused' : s.revive ? reviveLine(s.revive, 'chapters, messages or plan portions') : { done: 'Read today', due: 'Not read yet today', rest: 'Nothing due today', risk: 'Read today to keep it' }[s.today];
  box.innerHTML = `
    <div class="sk-hero">${flameSvg(s.revive ? s.revive.was : s.count, paused ? 'pause' : s.today)}<div><b>${s.revive ? s.revive.was : s.count}</b><span>${dayWord(s.revive ? s.revive.was : s.count)} in a row</span><em>${line}</em></div></div>
    ${s.longest > s.count && !s.revive ? `<p class="sk-best">Longest: ${s.longest} ${dayWord(s.longest)}</p>` : ''}
    <div class="sk-how">Finish a plan’s reading or mark any chapter or Life-study message read. Days start at 3 AM. One missed day is forgiven. Miss two in a row and you can still revive it: read as much as the days you missed (2 for 2 days, up to 4) on the day you return. After 4 missed days it can’t be revived.</div>`;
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
  const b = h('span', 'streak-chip plan-streak', flameSvg(s.revive ? s.revive.was : s.count, paused ? 'pause' : s.today));
  b.setAttribute('role', 'button'); b.tabIndex = 0;
  b.setAttribute('aria-label', `${p.name} streak: ${s.count} ${dayWord(s.count)}, ${paused ? 'paused' : LABEL[s.today]}`);
  b.onclick = (e) => { e.stopPropagation(); openSheet(planStreakSheet(p, s), 'half'); };
  return b;
}
function planStreakSheet(p, s) {
  const box = h('div', 'streak-sheet');
  const paused = isPlanPaused(p);
  const line = paused ? 'Paused' : s.revive ? reviveLine(s.revive, 'portions of this plan') : { done: 'Today’s portion is read', due: 'Today’s portion isn’t read yet', rest: 'Nothing due today', risk: 'Read today’s portion to keep it' }[s.today];
  box.innerHTML = `
    <div class="sk-plan"></div>
    <div class="sk-hero">${flameSvg(s.revive ? s.revive.was : s.count, paused ? 'pause' : s.today)}<div><b>${s.revive ? s.revive.was : s.count}</b><span>${dayWord(s.revive ? s.revive.was : s.count)} in a row</span><em>${line}</em></div></div>
    ${s.longest > s.count && !s.revive ? `<p class="sk-best">Longest: ${s.longest} ${dayWord(s.longest)}</p>` : ''}
    <div class="sk-how">Finish this plan’s portion each day to keep it going. Catching up counts. Days start at 3 AM. Days with nothing scheduled don’t count against you, and one missed day is forgiven, but two in a row break it, unless you revive it by reading 2 portions (up to 4 missed days, 4 portions).</div>`;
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
