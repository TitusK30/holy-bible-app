// Recap card (default last 7 days, adjustable): a quiet card at the bottom of the Plans page. Everything is computed on this phone from
// the reading tracker, plans and streak; nothing is stored and nothing nags.
import { getStore } from './user.js';
import { streakDayOf, streakToday, computeStreak } from './streak.js';
import { plansList, planStatus, addDays, dayDiff } from './plans.js';
import { circlesList, circleStreak } from './together.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;

const KEY = 'recap-days'; // remembered range: a number of days, or 'all'
const getRange = () => { try { const v = localStorage.getItem(KEY); return v === 'all' ? 'all' : Math.max(1, parseInt(v, 10) || 7); } catch { return 7; } };
const setRange = (v) => { try { localStorage.setItem(KEY, String(v)); } catch {} };
const title = (n) => (n === 1 ? 'Today' : `Last ${n.toLocaleString()} Days`);

export async function recapCard() {
  const today = streakToday();
  const range = getRange();
  let first = today;
  for (const k of ['read', 'lsread']) for (const iso of Object.values(getStore(k) || {})) { const d = streakDayOf(iso); if (d && d < first) first = d; }
  const since = Math.max(1, dayDiff(first, today) + 1); // days since the earliest reading
  const n = range === 'all' ? since : Math.min(range, 36500);
  const from = addDays(today, -(n - 1));
  const inWeek = (iso) => { const d = streakDayOf(iso); return !!d && d >= from && d <= today; };
  const chapters = Object.values(getStore('read') || {}).filter(inWeek).length;
  const messages = Object.values(getStore('lsread') || {}).filter(inWeek).length;
  const days = new Set();
  for (const k of ['read', 'lsread']) for (const iso of Object.values(getStore(k) || {})) { const d = streakDayOf(iso); if (d && d >= from && d <= today) days.add(d); }
  const plans = plansList();
  if (!chapters && !messages && !plans.length) return null;

  const rows = [];
  rows.push(['Bible', chapters ? plural(chapters, 'chapter') : '—']);
  rows.push(['Life-study', messages ? plural(messages, 'message') : '—']);
  rows.push(['Days you read', `${days.size} of ${n.toLocaleString()}`]);
  for (const p of plans) {
    let s; try { s = await planStatus(p); } catch { continue; }
    if (s.notStarted) continue;
    const t = s.finished ? 'Completed' : s.pastDeadline ? 'Past its date' : s.behind ? `${plural(s.behind, 'day')} behind` : s.ahead ? `${plural(s.ahead, 'day')} ahead` : 'On track';
    rows.push([p.name, t]);
  }
  try {
    const st = await computeStreak();
    if (st.count) rows.push(['Streak', plural(st.count, 'day')]);
  } catch {}
  try {
    for (const c of circlesList()) {
      const cs = circleStreak(c);
      if (!cs.pending && cs.count) rows.push([c.name || 'Circle', `${plural(cs.count, 'day')} together`]);
    }
  } catch {}

  const card = document.createElement('section');
  card.className = 'recap';
  card.innerHTML = `<button class="rc-title" aria-expanded="false"><span>${title(n)}</span><i></i></button><div class="rc-range" hidden></div>` + rows.map(([a, b]) => `<div class="rc-row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
  const box = card.querySelector('.rc-range'), btn = card.querySelector('.rc-title');
  const apply = async (v) => { setRange(v); const nc = await recapCard(); if (nc) { nc.querySelector('.rc-title').click(); card.replaceWith(nc); } };
  box.innerHTML = [1, 7, 30, 90, 365].map((d) => `<button data-d="${d}"${range === d ? ' class="on"' : ''}>${d}</button>`).join('') + `<button data-d="all"${range === 'all' ? ' class="on"' : ''}>All</button><input type="number" inputmode="numeric" min="1" max="36500" placeholder="days" aria-label="Number of days">`;
  box.onclick = (e) => { const b = e.target.closest('button'); if (b) apply(b.dataset.d === 'all' ? 'all' : +b.dataset.d); };
  box.querySelector('input').onchange = (e) => { const v = parseInt(e.target.value, 10); if (v >= 1) apply(Math.min(v, 36500)); };
  btn.onclick = () => { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); };
  return card;
}
