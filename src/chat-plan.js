// Chat can make a Bible reading plan from what the person says. The AI only collects and structures the answers
// (title, books, finish-by / finish-in / per-day / per-week, days of the week, chapters already read); the plan itself is
// built with the normal plan system (newPlan, savePlan, previewPlan), so pacing rules are exactly the app's own.
import { getBooks } from './data.js';
import { lsMap, lsShort } from './ls.js';
import { plansList, planStatus, newPlan, savePlan, deletePlan, previewPlan, ymd, addDays, dayDiff, dateOf, fmtDay, amount, fmtMins } from './plans.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAYNAME = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

export const PLAN_PROMPT = `
Reading plans. To make a reading plan use {"do":"create_plan","name":"My Genesis plan","scope":"bible"|"ot"|"nt","books":["Genesis"],"finish_by":"YYYY-MM-DD","finish_in_days":90,"per_day":3,"per_week":10,"days":["mon","wed","fri"],"already_read":[{"book":"Genesis","chapters":"1-12"}],"start":"YYYY-MM-DD","kind":"bible"|"ls"|"both","ls_books":["John"],"ls_messages":[{"book":"John","messages":"1-20"}]}
"kind": "bible" = Bible chapters only; "ls" = Life-study messages only (give ls_books, and ls_messages only to limit to some messages; per_day then means messages a day); "both" = Bible chapters each paired with the Life-study messages on them (give books or scope; the messages follow their chapters). already_read may also hold Life-study entries {"book":"John","messages":"1-8"} for kind "ls".
For Bible or both give EITHER scope OR books (book names, in any order). Give exactly ONE of finish_by, finish_in_days (convert weeks and months to days), per_day (chapters a day) or per_week (chapters a week). "days" is optional (omit = every day). already_read is optional (chapters the person has already read, which are left out of the plan); "start" is optional (omit = today).
A plan needs ALL of these from the person, and you never guess any of them: (1) the title, (2) which book or books, (3) the pace: finish by a date, or finish in a length of time, or a number of chapters a day or a week, (4) which days of the week, (5) whether they have already read any of it, and which chapters or messages. If it is not clear whether the plan is Bible, Life-study or both, ask that first. Look at what they have already told you in the CONVERSATION. If anything is still missing, ask for ONE missing thing only, in one short friendly sentence, in this order of priority: title, books, pace, days of the week, already read. Reply then with {"say":"your one question","planning":true,"actions":[]}. Only when every item is known (the person may say "no" or "every day" or "none") reply with the create_plan action. If they answer an earlier question, use the whole conversation to build the full plan. Together group plans are not available here; if asked, say so with an "unsupported" action.`;

function bookOf(name) {
  const n = norm(name), bs = getBooks();
  return bs.find((b) => norm(b.name) === n || norm(b.id) === n) || (n.length >= 3 ? bs.find((b) => norm(b.name).startsWith(n)) : null) || null;
}
async function lsBookOf(name) {
  const m = await lsMap(), n = norm(name), bs = getBooks();
  return m?.books.find((b) => norm(lsShort(b.title)) === n || norm(b.slug) === n)
    || (n.length >= 3 ? m?.books.find((b) => norm(lsShort(b.title)).startsWith(n)) : null)
    || m?.books.find((b) => norm(bs[b.first]?.name || '') === n) || null;
}
function chaptersOf(spec, max) {
  const t = String(spec ?? 'all').trim().toLowerCase();
  const out = new Set();
  if (t === 'all' || t === '') for (let i = 1; i <= max; i++) out.add(i);
  else for (const part of t.split(/[,;]|\band\b/)) {
    const m = /(\d+)\s*(?:-|–|to|through)\s*(\d+)/.exec(part) || /(\d+)/.exec(part);
    if (!m) continue;
    const a = +m[1], b = m[2] ? +m[2] : a;
    for (let i = Math.max(1, Math.min(a, b)); i <= Math.min(max, Math.max(a, b)); i++) out.add(i);
  }
  return out;
}
const toRanges = (set) => {
  const xs = [...set].sort((a, b) => a - b), out = [];
  for (const x of xs) { const l = out[out.length - 1]; if (l && x === l[1] + 1) l[1] = x; else out.push([x, x]); }
  return out;
};
const dayList = (days) => {
  if (!Array.isArray(days) || !days.length) return [0, 1, 2, 3, 4, 5, 6];
  const out = new Set();
  for (const d of days) {
    if (typeof d === 'number' && d >= 0 && d <= 6) { out.add(d); continue; }
    const s = String(d).toLowerCase().trim();
    if (/^weekdays?$/.test(s)) [1, 2, 3, 4, 5].forEach((x) => out.add(x));
    else if (/^weekends?$/.test(s)) [0, 6].forEach((x) => out.add(x));
    else if (/^(every ?day|daily|all)$/.test(s)) [0, 1, 2, 3, 4, 5, 6].forEach((x) => out.add(x));
    else { const i = DAYS.indexOf(s.slice(0, 3)); if (i >= 0) out.add(i); }
  }
  return out.size ? [...out].sort() : [0, 1, 2, 3, 4, 5, 6];
};
const msgNums = (spec, nums) => {
  const t = String(spec ?? 'all').trim().toLowerCase();
  if (t === 'all' || t === '') return new Set(nums);
  const out = new Set();
  for (const part of t.split(/[,;]|\band\b/)) {
    const m = /(\d+)\s*(?:-|–|to|through)\s*(\d+)/.exec(part) || /(\d+)/.exec(part);
    if (!m) continue;
    const x = +m[1], y = m[2] ? +m[2] : x;
    for (const n of nums) if (n >= Math.min(x, y) && n <= Math.max(x, y)) out.add(n);
  }
  return out;
};
const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(dateOf(s));

// Returns { ok, lines, undo, button? }. Nothing is saved unless every part checks out.
export async function createPlanAction(a, goTab) {
  const bs = getBooks();
  const kind = ['ls', 'both', 'bible'].includes(a.kind) ? a.kind : (a.ls_books || []).length && !(a.books || []).length && !a.scope ? 'ls' : 'bible';
  if (kind === 'ls') return createLsPlan(a, goTab);
  let ids;
  if (['bible', 'ot', 'nt'].includes(String(a.scope || '').toLowerCase()) && !(a.books || []).length) {
    const t = String(a.scope).toLowerCase();
    ids = bs.filter((b) => t === 'bible' || b.t === t.toUpperCase()).map((b) => b.id);
  } else {
    ids = [];
    for (const n of a.books || []) {
      const b = bookOf(n);
      if (!b) return { ok: false, lines: [`I couldn’t find the book “${n}”, so I didn’t make the plan.`] };
      if (!ids.includes(b.id)) ids.push(b.id);
    }
  }
  if (!ids.length) return { ok: false, lines: ['I need to know which book or books the plan covers, so I didn’t make it.'] };
  const order = bs.map((b) => b.id);
  ids.sort((x, y) => order.indexOf(x) - order.indexOf(y));
  // chapters already read are left out of the plan (a book with nothing left drops out)
  const ranges = {};
  const skip = {};
  for (const r of a.already_read || []) {
    const b = bookOf(r.book);
    if (!b || !ids.includes(b.id)) continue;
    skip[b.id] = new Set([...(skip[b.id] || []), ...chaptersOf(r.chapters, b.chapters)]);
  }
  let left = [], skipped = 0;
  for (const id of ids) {
    const b = bs.find((x) => x.id === id);
    const keep = new Set();
    for (let c = 1; c <= b.chapters; c++) if (!skip[id]?.has(c)) keep.add(c);
    skipped += b.chapters - keep.size;
    if (!keep.size) continue;
    left.push(id);
    if (keep.size < b.chapters) ranges[id] = toRanges(keep);
  }
  if (!left.length) return { ok: false, lines: ['Everything you named is already read, so there is nothing left to plan. I didn’t make a plan.'] };
  const start = validDate(a.start) && a.start >= ymd() ? a.start : ymd();
  const days = dayList(a.days);
  const name = String(a.name || '').trim().slice(0, 80);
  if (!name) return { ok: false, lines: ['What would you like to call the plan?'] };
  const extra = { scope: 'custom', books: left, ranges, start, week: days, ...(kind === 'both' ? { ls: 'paired', split: true } : {}) };
  if (validDate(a.finish_by)) {
    if (a.finish_by < start) return { ok: false, lines: [`${fmtDay(a.finish_by, { month: 'long', day: 'numeric', year: 'numeric' })} has already passed, so I didn’t make the plan. Pick a later finish date.`] };
    Object.assign(extra, { pace: 'by', end: a.finish_by, days: dayDiff(start, a.finish_by) + 1 });
  } else if (+a.finish_in_days > 0) Object.assign(extra, { pace: 'days', days: Math.min(3650, Math.round(+a.finish_in_days)) });
  else if (+a.per_day > 0) Object.assign(extra, { pace: 'perDay', perDay: +a.per_day });
  else if (+a.per_week > 0) Object.assign(extra, { pace: 'perWeek', perWeek: +a.per_week });
  else return { ok: false, lines: ['I still need the pace (a finish date, a length of time, or chapters a day or a week), so I didn’t make the plan.'] };
  const p = newPlan({ name, plan: extra });
  const pv = await previewPlan(p);
  if (!pv.chapters) return { ok: false, lines: ['That plan would have no chapters in it, so I didn’t make it.'] };
  if (days.length < 7 && pv.days < 1) return { ok: false, lines: ['None of the chosen days fall inside the plan, so I didn’t make it.'] };
  savePlan(p);
  const dayTxt = days.length === 7 ? 'every day' : days.length === 5 && !days.includes(0) && !days.includes(6) ? 'weekdays' : days.map((d) => DAYNAME[d]).join(', ');
  const isScope = (t) => { const all = bs.filter((b) => !t || b.t === t).map((b) => b.id); return left.length === all.length && all.every((x) => left.includes(x)); };
  const what = isScope() ? 'the whole Bible' : isScope('NT') ? 'the New Testament' : isScope('OT') ? 'the Old Testament' : left.map((id) => bs.find((b) => b.id === id).name).join(', ');
  const lines = [
    `Made the plan <b>${esc(name)}</b>.`,
    `${what}${kind === 'both' ? ' with their Life-study messages' : ''} · ${pv.chapters} chapter${pv.chapters === 1 ? '' : 's'}${kind === 'both' ? `, ${pv.messages} message${pv.messages === 1 ? '' : 's'}` : ''}${skipped ? ` (${skipped} already read, left out)` : ''}`,
    `${pv.days} reading day${pv.days === 1 ? '' : 's'} · ${dayTxt} · starts ${fmtDay(start)}, finishes ${fmtDay(pv.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`,
  ];
  if (pv.perDay?.avg) { const q = pv.perDay; const r = q.lo === q.hi ? amount(q.lo) : `${q.lo}–${q.hi}`; lines.push(`About ${r} chapter${r === '1' ? '' : 's'} on each reading day (${fmtMins(q.mins)}).`); }
  return { ok: true, lines, undo: () => deletePlan(p.id), button: { label: 'Open Plans', run: () => goTab('plans') } };
}

// Life-study only plan: lsBooks + lsRanges (messages left to read), cut at their own headings like the editor does
async function createLsPlan(a, goTab) {
  const slugs = [], ranges = {}, limit = {}, skip = {};
  for (const n of a.ls_books || []) {
    const b = await lsBookOf(n);
    if (!b) return { ok: false, lines: [`I couldn’t find a Life-study of “${n}”, so I didn’t make the plan.`] };
    if (!slugs.includes(b.slug)) slugs.push(b.slug);
  }
  if (!slugs.length) return { ok: false, lines: ['I need to know which Life-study book or books the plan covers, so I didn’t make it.'] };
  const m = await lsMap();
  for (const r of a.ls_messages || []) { const b = await lsBookOf(r.book); if (b && slugs.includes(b.slug)) limit[b.slug] = msgNums(r.messages, b.nums); }
  for (const r of a.already_read || []) { if (r.messages == null) continue; const b = await lsBookOf(r.book); if (b && slugs.includes(b.slug)) skip[b.slug] = new Set([...(skip[b.slug] || []), ...msgNums(r.messages, b.nums)]); }
  const left = []; let skipped = 0;
  for (const slug of slugs) {
    const b = m.books.find((x) => x.slug === slug);
    const pool = limit[slug] || new Set(b.nums);
    const keep = new Set([...pool].filter((n) => !skip[slug]?.has(n)));
    skipped += pool.size - keep.size;
    if (!keep.size) continue;
    left.push(slug);
    if (keep.size < b.nums.length) ranges[slug] = toRanges(keep);
  }
  if (!left.length) return { ok: false, lines: ['Nothing is left to read in that, so I didn’t make a plan.'] };
  const start = validDate(a.start) && a.start >= ymd() ? a.start : ymd();
  const days = dayList(a.days);
  const name = String(a.name || '').trim().slice(0, 80);
  if (!name) return { ok: false, lines: ['What would you like to call the plan?'] };
  const extra = { ls: 'only', lsBooks: left, lsRanges: ranges, split: true, start, week: days };
  let perDay = 0;
  if (validDate(a.finish_by)) {
    if (a.finish_by < start) return { ok: false, lines: [`${fmtDay(a.finish_by, { month: 'long', day: 'numeric', year: 'numeric' })} has already passed, so I didn’t make the plan. Pick a later finish date.`] };
    Object.assign(extra, { pace: 'by', end: a.finish_by, days: dayDiff(start, a.finish_by) + 1 });
  } else if (+a.finish_in_days > 0) Object.assign(extra, { pace: 'days', days: Math.min(3650, Math.round(+a.finish_in_days)) });
  else if (+a.per_day > 0) { Object.assign(extra, { pace: 'perDay' }); perDay = +a.per_day; }
  else if (+a.per_week > 0) Object.assign(extra, { pace: 'perWeek', perWeek: +a.per_week });
  else return { ok: false, lines: ['I still need the pace (a finish date, a length of time, or messages a day or a week), so I didn’t make the plan.'] };
  const p = newPlan({ name, plan: extra });
  if (perDay) p.perDay = perDay; // newPlan resets it to 1 for Life-study plans
  const pv = await previewPlan(p);
  if (!pv.messages) return { ok: false, lines: ['That plan would have no messages in it, so I didn’t make it.'] };
  savePlan(p);
  const dayTxt = days.length === 7 ? 'every day' : days.length === 5 && !days.includes(0) && !days.includes(6) ? 'weekdays' : days.map((d) => DAYNAME[d]).join(', ');
  const names = left.map((s) => lsShort(m.books.find((x) => x.slug === s).title));
  const lines = [
    `Made the plan <b>${esc(name)}</b>.`,
    `Life-study of ${names.join(', ')} · ${pv.messages} message${pv.messages === 1 ? '' : 's'}${skipped ? ` (${skipped} already read, left out)` : ''}`,
    `${pv.days} reading day${pv.days === 1 ? '' : 's'} · ${dayTxt} · starts ${fmtDay(start)}, finishes ${fmtDay(pv.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}`,
  ];
  if (pv.perDay?.msgs) lines.push(`About ${amount(pv.perDay.msgs)} message${pv.perDay.msgs > 1.25 ? 's' : ''} on each reading day (${fmtMins(pv.perDay.mins)}).`);
  return { ok: true, lines, undo: () => deletePlan(p.id), button: { label: 'Open Plans', run: () => goTab('plans') } };
}

export const CATCHUP_PROMPT = `
Catching up. When the person is behind on a plan and wants what is LEFT spread over a new period, use {"do":"respread_plan","plan":"the plan's exact name","finish_in_days":21} (or "finish_by":"YYYY-MM-DD", or "per_day":2, or "per_week":10; exactly one; convert weeks to days: 3 weeks = 21). The app re-spreads only the readings not yet done; nothing is marked read or removed. The plans on this phone, with how far along each is, are in the FACTS. Never guess: if it is unclear WHICH plan (and more than one exists), or what period or pace they want, ask ONE question in one short friendly sentence and reply {"say":"your question","planning":true,"actions":[]}. Together group plans cannot be changed here.`;

// Re-spread what is left of the person's own plan: only the pace fields change (like the plan editor), so progress is untouched.
export async function respreadPlanAction(a, goTab) {
  const mine = plansList().filter((p) => !p.group);
  if (!mine.length) return { ok: false, lines: ['There are no reading plans of your own on this phone to re-spread.'] };
  const n = norm(a.plan || '');
  let p = n ? mine.find((x) => norm(x.name) === n) || mine.find((x) => norm(x.name).includes(n) || (n.length > 2 && n.includes(norm(x.name)))) : null;
  if (!p && mine.length === 1) p = mine[0];
  if (!p) return { ok: false, lines: [`I couldn’t tell which plan you mean. Your plans: ${mine.map((x) => `“${esc(x.name)}”`).join(', ')}. Nothing was changed.`] };
  const today = ymd();
  const before = await planStatus(p, today);
  if (before.finished) return { ok: false, lines: [`“${esc(p.name)}” is already finished, so there is nothing left to spread.`] };
  const keep = { pace: p.pace, end: p.end, days: p.days, perDay: p.perDay, perWeek: p.perWeek, start: p.start };
  let how;
  if (validDate(a.finish_by)) {
    if (a.finish_by <= today) return { ok: false, lines: ['That finish date is not in the future, so I changed nothing. Pick a later date.'] };
    Object.assign(p, { pace: 'by', end: a.finish_by, days: dayDiff(p.start, a.finish_by) + 1 }); how = `finish by ${fmtDay(a.finish_by, { month: 'long', day: 'numeric', year: 'numeric' })}`;
  } else if (+a.finish_in_days > 0) {
    const d = Math.min(3650, Math.round(+a.finish_in_days)), end = addDays(today, d - 1);
    Object.assign(p, { pace: 'by', end, days: dayDiff(p.start, end) + 1 }); how = `finish in ${d} day${d === 1 ? '' : 's'}, by ${fmtDay(end, { month: 'long', day: 'numeric', year: 'numeric' })}`;
  } else if (+a.per_day > 0) { Object.assign(p, { pace: 'perDay', perDay: +a.per_day }); how = `${amount(+a.per_day)} a day`; }
  else if (+a.per_week > 0) { Object.assign(p, { pace: 'perWeek', perWeek: +a.per_week }); how = `${amount(+a.per_week)} a week`; }
  else { return { ok: false, lines: ['I still need the new period or pace (for example “over the next 3 weeks”), so I changed nothing.'] }; }
  const restore = () => { Object.assign(p, keep); savePlan(p); };
  try {
    savePlan(p);
    const s = await planStatus(p, today);
    if (!s.schedule?.some((x) => x.units.length)) { restore(); return { ok: false, lines: ['None of your reading days fall in that period, so I changed nothing.'] }; }
    const left = s.total - s.done;
    const lines = [`Re-spread <b>${esc(p.name)}</b>: ${left} reading${left === 1 ? '' : 's'} left, to ${how}.`];
    const q = s.perDay;
    if (q?.avg) { const r = q.lo === q.hi ? amount(q.lo) : `${q.lo}–${q.hi}`; lines.push(`About ${r} chapter${r === '1' ? '' : 's'} on each reading day (${fmtMins(q.mins)}). It now finishes ${fmtDay(s.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}.`); }
    else if (q?.msgs) lines.push(`About ${amount(q.msgs)} message${q.msgs > 1.25 ? 's' : ''} on each reading day. It now finishes ${fmtDay(s.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}.`);
    else lines.push(`It now finishes ${fmtDay(s.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}.`);
    lines.push('Nothing you already read was changed.');
    return { ok: true, lines, undo: restore, button: { label: 'Open Plans', run: () => goTab('plans') } };
  } catch (e) { restore(); return { ok: false, lines: ['Something went wrong, so I changed nothing.'] }; }
}
