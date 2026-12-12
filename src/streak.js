// Your reading streak: how many days in a row you finished a day's reading in one of your plans.
// The reading tracker is the source of truth; nothing here stores checkmarks.
// - A day counts when, that day, you read at least that day's portion of any plan (catching up counts too).
// - Days with nothing scheduled, days whose reading you had already done ahead, and paused days neither
//   count nor break the streak.
// - One missed day in any 7 is forgiven automatically (a "grace day"), so a single slip doesn't zero it out.
// - Today never breaks the streak: until it's read it is simply "not yet".
import { plansList, planLayout, unitDay, ymd, addDays, dayDiff, fmtDay } from './plans.js';
import { getStore, saveStore } from './user.js';

const st = () => getStore('streak'); // { pauses: [[from, to|null]] }
const pauses = () => st().pauses || [];
export const isPaused = (d = ymd()) => pauses().some(([a, b]) => a <= d && (!b || d <= b));
export function setPaused(on) {
  const t = ymd(), ps = pauses().slice();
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

async function planInfo(p) {
  const days = await planLayout(p);
  const byDate = new Map();
  const readW = new Map();
  for (const d of days) {
    const atoms = d.atoms.map((a) => ({ ...a, day: unitDay(p, a.u) }));
    byDate.set(d.date, atoms);
    for (const a of atoms) if (a.day) readW.set(a.day, (readW.get(a.day) || 0) + a.w);
  }
  return { first: days[0]?.date || p.start, byDate, readW };
}

// 'done' | 'ahead' (already read) | 'rest' (nothing due) | 'miss'
function classify(infos, d) {
  let due = false, ahead = false;
  for (const x of infos) {
    const atoms = x.byDate.get(d);
    if (!atoms || !atoms.length) continue;
    const need = atoms.reduce((a, b) => a + b.w, 0);
    const got = x.readW.get(d) || 0;
    if (got >= need * 0.9 - 1e-9) return 'done';
    if (atoms.every((a) => a.day && a.day <= d)) { if (got > 0) return 'done'; ahead = true; continue; }
    due = true;
  }
  return ahead ? 'ahead' : due ? 'miss' : 'rest';
}

// { count, longest, today: 'done'|'due'|'rest'|'pause', week: [{ date, s }] } or null without plans
export async function computeStreak(today = ymd()) {
  const plans = plansList();
  if (!plans.length) return null;
  const infos = await Promise.all(plans.map(planInfo));
  let start = infos.reduce((a, x) => (x.first < a ? x.first : a), today);
  if (dayDiff(start, today) > 3000) start = addDays(today, -3000);
  let cur = 0, longest = 0, lastGrace = null;
  const marks = new Map();
  for (let d = start; d <= today; d = addDays(d, 1)) {
    let s = classify(infos, d);
    if (isPaused(d) && s !== 'done') s = 'pause';
    if (s === 'done') { cur++; longest = Math.max(longest, cur); }
    else if (s === 'miss' && d < today) {
      if (cur > 0 && (!lastGrace || dayDiff(lastGrace, d) >= 7)) { s = 'grace'; lastGrace = d; }
      else cur = 0;
    }
    if (dayDiff(d, today) < 7) marks.set(d, s);
  }
  const ts = marks.get(today);
  const week = [];
  for (let i = 6; i >= 0; i--) { const d = addDays(today, -i); week.push({ date: d, s: marks.get(d) || 'rest' }); }
  return { count: cur, longest, today: ts === 'miss' ? 'due' : ts === 'done' ? 'done' : ts === 'pause' ? 'pause' : 'rest', week };
}

// ---------- UI: a small flame and number (Plans page and Tracker only) ----------
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const FLAME = '<svg viewBox="0 0 24 24" class="flame"><path d="M12 2.8c.6 2.9 2.6 4.6 4.2 6.5 1.4 1.7 2.3 3.4 2.3 5.6A6.5 6.5 0 0 1 12 21.4a6.5 6.5 0 0 1-6.5-6.5c0-2.6 1.3-4.4 2.8-5.9.2 1.6.9 2.8 2.1 3.4-.4-3.6.2-6.6 1.6-9.6z"/></svg>';
const dayWord = (n) => (n === 1 ? 'day' : 'days');

export async function streakChip(openSheet) {
  const s = await computeStreak();
  if (!s) return null;
  const lit = s.count > 0 || s.today === 'done';
  const b = h('button', 'streak-chip' + (lit ? ' lit' : '') + (s.today === 'done' ? ' today' : ''));
  const dots = s.week.map((w) => `<i class="sd ${w.s}" title="${fmtDay(w.date)}"></i>`).join('');
  b.innerHTML = `${FLAME}<b>${s.count}</b><span>${s.count === 1 ? 'day' : 'day streak'}</span><span class="sk-week">${dots}</span>`;
  b.setAttribute('aria-label', `Reading streak: ${s.count} ${dayWord(s.count)}`);
  b.onclick = () => openSheet(streakSheet(s), 'half');
  return b;
}

function streakSheet(s) {
  const box = h('div', 'streak-sheet');
  const paused = isPaused();
  const todayLine = paused ? 'Your streak is paused. Missed days won’t count against it.'
    : s.today === 'done' ? 'Today’s reading is done.'
      : s.today === 'due' ? 'Today’s reading is still open. No rush.'
        : 'Nothing is due today.';
  box.innerHTML = `
    <div class="sk-hero">${FLAME}<div><b>${s.count}</b><span>${dayWord(s.count)} in a row</span></div></div>
    <p class="sk-today">${todayLine}</p>
    <div class="sk-row">${s.week.map((w) => `<div><i class="sd ${w.s}"></i><small>${fmtDay(w.date, { weekday: 'narrow' })}</small></div>`).join('')}</div>
    <div class="sk-legend"><span><i class="sd done"></i>read</span><span><i class="sd grace"></i>grace day</span><span><i class="sd rest"></i>rest / nothing due</span></div>
    ${s.longest > s.count ? `<p class="sk-best">Longest streak: ${s.longest} ${dayWord(s.longest)}</p>` : ''}
    <div class="sk-how">A day counts when you finish that day’s reading in one of your plans. Rest days in a plan don’t count against you, and one missed day each week is forgiven on its own.</div>`;
  const row = h('div', 'sk-pause', `<span><b>Pause my streak</b><small>For travel or a hard week. Turn it off when you’re back.</small></span><button class="toggle${paused ? ' on' : ''}" aria-label="Pause my streak"></button>`);
  row.querySelector('.toggle').onclick = () => { setPaused(!isPaused()); computeStreak().then((n) => { if (n) box.replaceWith(streakSheet(n)); }); };
  box.append(row);
  return box;
}
