// Reading plans, memory verses, settings and the offline check.
import { getBook, getBooks } from './data.js';
import { SECTIONS } from './meta.js';
import { toggleRead, toggleLsRead, exportAll, importAll } from './user.js';
import {
  plansList, getPlan, savePlan, deletePlan, PRESETS, SCOPES, newPlan, scopeLabel, planStatus, previewPlan,
  unitDone, runs, runLabel, ymd, addDays, fmtDay, dateOf, dayDiff,
} from './plans.js';
import { memList, addMem, removeMem, setMemorized, reviewMem, isDue, memLabel, parseReference, INTERVALS, getMem, findMem } from './memory.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plural = (n, w, ws = w + 's') => `${n.toLocaleString()} ${n === 1 ? w : ws}`;
const I = {
  check: '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4L18 8"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M8.5 14.5l2 2 4-4"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M5 5.5C7.5 4.5 10 4.7 12 6.2c2-1.5 4.5-1.7 7-.7V18c-2.5-1-5-.8-7 .7-2-1.5-4.5-1.7-7-.7z M12 6.2V18.7"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.7 12 20 12 20z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.5 3.8 3.8 0 0 1 17.5 18z"/><path d="M12 11v5M9.8 13.8 12 16l2.2-2.2"/></svg>',
};
let ctx;
export function initViews(c) { ctx = c; }
// remember which fold-outs are open so a refresh doesn't snap them shut
const opened = new Set();
function fold(cls, key, open) {
  const d = h('details', cls);
  d.open = opened.has(key) || (open && !opened.has('-' + key));
  d.addEventListener('toggle', () => { opened.delete(key); opened.delete('-' + key); opened.add(d.open ? key : '-' + key); });
  return d;
}

// ======================================================================
// Reading plans
// ======================================================================
let pv = { mode: 'list' }; // list | detail {id} | all {id} | pick | edit {draft, id?}
export const resetPlansView = () => { if (pv.mode !== 'edit' && pv.mode !== 'pick') pv = { mode: 'list' }; };

function openUnit(u) {
  if (u.t === 'c') { ctx.closeBooks(); ctx.show(u.book, u.ch); }
  else ctx.openMessage(u.slug, u.n);
}
function setUnit(u, on) {
  if (u.t === 'c') toggleRead(u.book, u.ch, on); else toggleLsRead(u.slug, u.n, on);
}
function unitRow(p, u) {
  const done = unitDone(p, u);
  const row = h('div', 'pu-row' + (done ? ' done' : '') + (u.t === 'm' ? ' ls' : ''));
  const chk = h('button', 'pu-chk', I.check);
  chk.setAttribute('aria-label', done ? 'Mark as not read' : 'Mark as read');
  const label = u.t === 'c'
    ? `<span class="pu-t">${esc(getBook(u.book).name)} ${u.ch}</span>`
    : `<span class="pu-t"><small>${esc((u.lsTitle || 'Life-study').replace(/^Life-Study of /i, 'Life-study · '))}</small>Message ${u.n}${u.title ? ` <em>${esc(u.title)}</em>` : ''}</span>`;
  const lbl = h('button', 'pu-lbl', `${label}${I.chev}`);
  chk.onclick = () => {
    const on = !row.classList.contains('done');
    setUnit(u, on);
    row.classList.toggle('done', on);
    navigator.vibrate?.(on ? 10 : 6);
    if (on) chk.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  };
  lbl.onclick = () => openUnit(u);
  row.append(chk, lbl);
  return row;
}
function statusLine(p, s) {
  if (s.finished) return '<span class="chip good">Completed</span>';
  if (s.notStarted) return `<span class="chip">Starts ${esc(fmtDay(p.start))}</span>`;
  if (p.behind === 'fixed' && s.behind) return `<span class="chip warn">${plural(s.behind, 'day')} behind</span>`;
  if (s.ahead) return `<span class="chip good">${plural(s.ahead, 'day')} ahead</span>`;
  if (p.behind !== 'fixed' && s.end !== s.originalEnd) return `<span class="chip">Now ends ${esc(fmtDay(s.end, { month: 'short', day: 'numeric' }))}</span>`;
  return '<span class="chip good">On track</span>';
}
const dayLabel = (d) => {
  const t = ymd();
  if (d === t) return 'Today';
  if (d === addDays(t, 1)) return 'Tomorrow';
  return fmtDay(d);
};

async function todayBlock(p, s, full) {
  const cap = (units, box) => {
    const max = full ? Infinity : 4;
    units.slice(0, max).forEach((u) => box.append(unitRow(p, u)));
    if (units.length > max) {
      const more = h('button', 'pl-more', `+ ${units.length - max} more`);
      more.onclick = () => { pv = { mode: 'detail', id: p.id }; ctx.rerenderPanel(); };
      box.append(more);
    }
  };
  const box = h('div', 'pl-today');
  const t = ymd();
  if (s.finished) {
    box.append(h('div', 'pl-done', `<b>You finished this plan.</b><span>${plural(s.total, 'reading')} · started ${esc(fmtDay(p.start, { month: 'short', day: 'numeric', year: 'numeric' }))}</span>`));
    return box;
  }
  const todayUnits = s.today?.units || [];
  const left = todayUnits.filter((u) => !unitDone(p, u)).length;
  if (s.notStarted) {
    const first = s.schedule.find((x) => x.units.length);
    box.append(h('div', 'pl-sec', `First reading · ${esc(dayLabel(first?.date || p.start))}`));
    (first?.units || []).forEach((u) => box.append(unitRow(p, u)));
    return box;
  }
  if (todayUnits.length) {
    box.append(h('div', 'pl-sec', `Today · ${esc(fmtDay(t))}${s.dayNum ? `<span>Day ${s.dayNum} of ${s.daysTotal}</span>` : ''}`));
    cap(todayUnits, box);
    if (!left) box.append(h('div', 'pl-cheer', 'Today’s reading is done.'));
  } else {
    box.append(h('div', 'pl-sec', `Today · ${esc(fmtDay(t))}`));
    box.append(h('div', 'pl-rest', s.isReadingDay ? 'Nothing scheduled today.' : 'A rest day in this plan.'));
  }
  if (s.catchUp.length) {
    const cu = fold('pl-catch', `cu:${p.id}`, full && s.catchUp.length <= 6);
    cu.append(h('summary', null, `<span>Catch up</span><i>${plural(s.catchUp.length, 'reading')}</i>`));
    cap(s.catchUp, cu);
    box.append(cu);
  }
  if ((!left || !todayUnits.length) && s.upcoming[0] && !s.catchUp.length) {
    const nx = s.upcoming[0];
    const ra = fold('pl-catch ahead', `ra:${p.id}:${nx.date}`, false);
    ra.append(h('summary', null, `<span>Read ahead · ${esc(dayLabel(nx.date))}</span><i>${esc(runs(nx.units).map(runLabel).join(', '))}</i>`));
    nx.units.forEach((u) => ra.append(unitRow(p, u)));
    box.append(ra);
  }
  return box;
}

async function planCard(p) {
  const s = await planStatus(p);
  const card = h('div', 'pl-card');
  const head = h('button', 'pl-head', `<div><div class="pl-name">${esc(p.name)}</div><div class="pl-meta">${statusLine(p, s)}<span>${esc(scopeLabel(p))}${p.ls === 'paired' ? ' + Life-study' : p.ls === 'only' ? ' · Life-study' : ''}</span></div></div>${I.chev}`);
  head.onclick = () => { pv = { mode: 'detail', id: p.id }; ctx.rerenderPanel(); };
  const pct = Math.round(s.pct * 1000) / 10;
  card.append(head, h('div', 'pl-prog', `<div class="pl-bar"><i style="width:${s.pct * 100}%"></i></div><span>${pct}%</span>`));
  card.append(await todayBlock(p, s, false));
  return card;
}

export async function renderPlans(list) {
  if (pv.mode === 'pick') return renderPick(list);
  if (pv.mode === 'edit') return renderEditor(list);
  if ((pv.mode === 'detail' || pv.mode === 'all') && !getPlan(pv.id)) pv = { mode: 'list' };
  if (pv.mode === 'detail') return renderDetail(list, getPlan(pv.id));
  if (pv.mode === 'all') return renderWhole(list, getPlan(pv.id));
  const plans = plansList();
  const frag = document.createDocumentFragment();
  if (!plans.length) {
    const e = h('div', 'empty pl-empty', `${I.plan}<p>Read with a plan.</p><p class="sub">Pick a ready-made plan or build your own. Chapters you mark as read anywhere in the app count toward it.</p>`);
    const go = h('button', 'pill solid wide', 'Start a reading plan');
    go.onclick = () => { pv = { mode: 'pick' }; ctx.rerenderPanel(); };
    e.append(go);
    frag.append(e);
  } else {
    for (const p of plans) frag.append(await planCard(p));
    const add = h('button', 'pl-add', `${I.plus}New plan`);
    add.onclick = () => { pv = { mode: 'pick' }; ctx.rerenderPanel(); };
    frag.append(add);
  }
  list.replaceChildren(frag);
}

function backBtn(label, fn) {
  const b = h('button', 'ls-back', `${I.back}${esc(label)}`);
  b.onclick = fn;
  return b;
}

async function renderDetail(list, p) {
  const s = await planStatus(p);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(backBtn('Plans', () => { pv = { mode: 'list' }; ctx.rerenderPanel(); }));
  const edit = h('button', 'link-btn pl-edit', 'Edit');
  edit.onclick = () => { pv = { mode: 'edit', id: p.id, draft: structuredClone(p) }; ctx.rerenderPanel(); };
  top.append(edit);
  frag.append(top);
  const r = 46, c = 2 * Math.PI * r;
  const hero = h('div', 'pl-hero', `
    <div class="pl-ring"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" class="track"/><circle cx="55" cy="55" r="${r}" class="fill${s.done ? '' : ' zero'}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - s.pct)}"/></svg><div><b>${s.pct > 0 && s.pct < 0.1 ? (Math.round(s.pct * 1000) / 10 || 0.1) : Math.round(s.pct * 100)}<small>%</small></b></div></div>
    <div class="pl-hero-t"><div class="pl-name big">${esc(p.name)}</div><div class="pl-meta">${statusLine(p, s)}</div></div>`);
  frag.append(hero);
  const unitWord = p.ls === 'only' ? 'message' : 'chapter';
  frag.append(h('div', 'pl-stats', `
    <div><b>${s.done.toLocaleString()}<small>/${s.total.toLocaleString()}</small></b><span>readings done</span></div>
    <div><b>${s.perDay.lo === s.perDay.hi ? s.perDay.lo : `${s.perDay.lo}–${s.perDay.hi}`}</b><span>${unitWord}s a day${s.perDay.msgs ? ` + ${Math.round(s.perDay.msgs * 10) / 10} msg` : ''}</span></div>
    <div><b>${esc(fmtDay(s.end, { month: 'short', day: 'numeric' }))}</b><span>${dateOf(s.end).getFullYear() !== new Date().getFullYear() ? dateOf(s.end).getFullYear() + ' · ' : ''}finish</span></div>`));
  frag.append(await todayBlock(p, s, true));
  const next = s.upcoming.filter((x) => x.date !== s.upcoming[0]?.date || s.catchUp.length || (s.today?.units || []).some((u) => !unitDone(p, u)));
  if (next.length) {
    frag.append(h('div', 'pl-sec', 'Coming up'));
    for (const d of next.slice(0, 6)) frag.append(dayRow(p, d));
  }
  const whole = h('button', 'pl-add subtle', 'See the whole plan');
  whole.onclick = () => { pv = { mode: 'all', id: p.id }; ctx.rerenderPanel(); };
  frag.append(whole);
  frag.append(h('div', 'pl-foot', `${esc(scopeLabel(p))}${p.ls === 'paired' ? ' with Life-study' : p.ls === 'only' ? ' · Life-study messages' : ''} · started ${esc(fmtDay(p.start, { month: 'short', day: 'numeric', year: 'numeric' }))}`));
  list.replaceChildren(frag);
}
function dayRow(p, d) {
  const all = d.units.length && d.units.every((u) => unitDone(p, u));
  const some = d.units.some((u) => unitDone(p, u));
  const row = fold('pl-day' + (all ? ' done' : some ? ' some' : '') + (d.date < ymd() && !all ? ' late' : ''), `d:${p.id}:${d.date}`, false);
  row.append(h('summary', null, `<i class="dot"></i><span class="d">${esc(dayLabel(d.date))}</span><span class="r">${esc(runs(d.units).map(runLabel).join(', ') || '—')}</span>`));
  const fill = () => { if (row.open && row.children.length === 1) d.units.forEach((u) => row.append(unitRow(p, u))); };
  row.addEventListener('toggle', fill);
  fill();
  return row;
}
async function renderWhole(list, p) {
  const s = await planStatus(p);
  const frag = document.createDocumentFragment();
  frag.append(backBtn(p.name, () => { pv = { mode: 'detail', id: p.id }; ctx.rerenderPanel(); }));
  frag.append(h('div', 'pl-sec', `The whole plan<span>${plural(s.schedule.length, 'day')}</span>`));
  const t = ymd();
  let lastMonth = '';
  for (const d of s.schedule) {
    const mo = fmtDay(d.date, { month: 'long', year: 'numeric' });
    if (mo !== lastMonth) { lastMonth = mo; frag.append(h('div', 'pl-month', esc(mo))); }
    const row = dayRow(p, d);
    if (d.date === t) row.classList.add('is-today');
    frag.append(row);
  }
  list.replaceChildren(frag);
  requestAnimationFrame(() => list.querySelector('.pl-day.is-today')?.scrollIntoView({ block: 'center' }));
}

// ---------- New plan: step 1, choose a starting point ----------
function renderPick(list) {
  const frag = document.createDocumentFragment();
  frag.append(backBtn(plansList().length ? 'Plans' : 'Back', () => { pv = { mode: 'list' }; ctx.rerenderPanel(); }));
  frag.append(h('div', 'pl-step', '<b>Choose a plan</b><span>You can change anything on the next step.</span>'));
  const grid = h('div', 'pl-presets');
  for (const pr of PRESETS) {
    const b = h('button', 'pl-preset', `<b>${esc(pr.name)}</b><span>${esc(pr.sub)}</span>`);
    b.onclick = () => { pv = { mode: 'edit', draft: newPlan(pr) }; ctx.rerenderPanel(); };
    grid.append(b);
  }
  const own = h('button', 'pl-preset own', `${I.plus}<b>Build my own</b><span>Choose books, pace, days, and Life-study</span>`);
  own.onclick = () => { pv = { mode: 'edit', draft: newPlan(), more: true }; ctx.rerenderPanel(); };
  grid.append(own);
  frag.append(grid);
  list.replaceChildren(frag);
}

// ---------- New / edit plan: step 2, the details ----------
const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEK_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function seg(options, value, onPick, cls = '') {
  const s = h('div', 'seg sub opt ' + cls, options.map(([k, t]) => `<button data-k="${k}" class="${String(k) === String(value) ? 'on' : ''}">${t}</button>`).join(''));
  s.querySelectorAll('button').forEach((b) => { b.onclick = () => onPick(b.dataset.k); });
  return s;
}
function field(label, hint, ...kids) {
  const f = h('div', 'pf');
  f.append(h('div', 'pf-l', `${esc(label)}${hint ? `<span>${esc(hint)}</span>` : ''}`));
  kids.forEach((k) => k && f.append(k));
  return f;
}
async function renderEditor(list) {
  const d = pv.draft;
  const isNew = !pv.id;
  const keep = list.scrollTop;
  const redraw = () => renderEditor(list);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(backBtn(isNew ? 'Choose a plan' : 'Cancel', () => { pv = isNew ? { mode: 'pick' } : { mode: 'detail', id: pv.id }; ctx.rerenderPanel(); }));
  frag.append(top);

  // live summary
  const sum = h('div', 'pl-summary', '<b>&nbsp;</b><span>&nbsp;</span>');
  frag.append(sum);
  const paintSum = async () => {
    if (!d.books?.length) { sum.innerHTML = '<b>Choose at least one book</b><span>Open “What to read” below.</span>'; return; }
    const pr = await previewPlan(d);
    const w = d.ls === 'only' ? 'message' : 'chapter';
    const per = pr.perDay.lo === pr.perDay.hi ? `${pr.perDay.lo}` : `${pr.perDay.lo}–${pr.perDay.hi}`;
    const what = d.ls === 'only' ? plural(pr.messages, 'message') : `${plural(pr.chapters, 'chapter')}${pr.messages ? ` + ${plural(pr.messages, 'message')}` : ''}`;
    const msgs = d.ls === 'paired' && pr.perDay.msgs ? ` <small>+ ${pr.perDay.msgs < 1.5 ? 'about 1 message' : `about ${Math.round(pr.perDay.msgs)} messages`}</small>` : '';
    sum.innerHTML = `<b>${per} ${w}${pr.perDay.hi === 1 ? '' : 's'} a day${msgs}</b><span>${what} · ${plural(pr.days, 'reading day')} · ends ${esc(fmtDay(pr.end, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }))}</span>`;
  };

  // name
  const name = h('input', 'pf-input');
  name.value = d.name; name.maxLength = 60; name.placeholder = 'Plan name';
  name.oninput = () => { d.name = name.value; };
  frag.append(field('Name', null, name));

  // start
  const t = ymd();
  const startRow = h('div', 'pf-row');
  const jan1 = `${new Date().getFullYear() + 1}-01-01`;
  for (const [k, lbl] of [[t, 'Today'], [addDays(t, 1), 'Tomorrow'], [jan1, 'Jan 1']]) {
    const b = h('button', 'chipbtn' + (d.start === k ? ' on' : ''), lbl);
    b.onclick = () => { setStart(k); redraw(); };
    startRow.append(b);
  }
  const sd = h('input', 'pf-date'); sd.type = 'date'; sd.value = d.start;
  sd.onchange = () => { if (sd.value) { setStart(sd.value); redraw(); } };
  startRow.append(sd);
  function setStart(v) {
    const len = dayDiff(d.start, d.end);
    d.start = v;
    if (d.pace !== 'by') d.end = addDays(v, Math.max(0, (d.days || 1) - 1));
    else if (d.end < v) d.end = addDays(v, Math.max(0, len));
  }
  frag.append(field('Start', null, startRow));

  // pace
  const paceKids = [seg([['days', 'Finish in'], ['perDay', 'Per day'], ['by', 'Finish by']], d.pace, (k) => { d.pace = k; if (k === 'by' && d.end <= d.start) d.end = addDays(d.start, 364); redraw(); })];
  if (d.pace === 'days') {
    const r = h('div', 'pf-row');
    for (const n of [30, 90, 180, 365, 730]) {
      const b = h('button', 'chipbtn' + (d.days === n ? ' on' : ''), n === 365 ? '1 year' : n === 730 ? '2 years' : `${n} days`);
      b.onclick = () => { d.days = n; d.end = addDays(d.start, n - 1); redraw(); };
      r.append(b);
    }
    const num = h('label', 'pf-num', `<input type="number" inputmode="numeric" min="1" max="3650" value="${d.days}"><span>days</span>`);
    $('input', num).onchange = (e) => { d.days = Math.max(1, Math.min(3650, +e.target.value || 1)); d.end = addDays(d.start, d.days - 1); redraw(); };
    r.append(num);
    paceKids.push(r);
  } else if (d.pace === 'perDay') {
    const st = h('div', 'pf-stepper', `<button data-d="-1" aria-label="Fewer">−</button><b>${d.perDay}</b><button data-d="1" aria-label="More">+</button><span>${d.ls === 'only' ? 'messages' : 'chapters'} a day${d.ls === 'paired' ? ', each with its Life-study' : ''}</span>`);
    st.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { d.perDay = Math.max(1, Math.min(50, (d.perDay || 1) + +b.dataset.d)); $('b', st).textContent = d.perDay; paintSum(); }; });
    paceKids.push(st);
  } else {
    const ed = h('input', 'pf-date'); ed.type = 'date'; ed.value = d.end; ed.min = d.start;
    ed.onchange = () => { if (ed.value && ed.value >= d.start) { d.end = ed.value; paintSum(); } };
    paceKids.push(h('div', 'pf-row'), ed);
  }
  frag.append(field('Pace', null, ...paceKids));

  // more options
  const more = h('details', 'pf-more');
  more.open = !!pv.more;
  more.addEventListener('toggle', () => { pv.more = more.open; });
  more.append(h('summary', null, `<span>More options</span><i>${esc(scopeLabel(d))} · ${d.week.length === 7 ? 'every day' : `${d.week.length} days a week`}</i>`));

  more.append(field('What to read', null, seg([['bible', 'Bible'], ['ot', 'OT'], ['nt', 'NT'], ['custom', 'Choose']], d.scope, (k) => {
    d.scope = k;
    if (k !== 'custom') d.books = SCOPES[k].books();
    redraw();
  }), d.scope === 'custom' ? bookChooser(d, () => { paintSum(); }) : null));

  more.append(field('Life-study', d.ls === 'paired' ? 'Each chapter comes with its messages' : d.ls === 'only' ? 'Just the messages for these books' : 'Bible chapters only',
    seg([['none', 'None'], ['paired', 'With chapters'], ['only', 'Only']], d.ls, (k) => { d.ls = k; redraw(); })));

  const wk = h('div', 'pf-week');
  WEEK.forEach((l, i) => {
    const b = h('button', d.week.includes(i) ? 'on' : '', l);
    b.setAttribute('aria-label', WEEK_LONG[i]);
    b.onclick = () => {
      const on = d.week.includes(i);
      if (on && d.week.length === 1) return;
      d.week = on ? d.week.filter((x) => x !== i) : [...d.week, i].sort();
      b.classList.toggle('on', !on);
      $('summary i', more).textContent = `${scopeLabel(d)} · ${d.week.length === 7 ? 'every day' : `${d.week.length} days a week`}`;
      paintSum();
    };
    wk.append(b);
  });
  more.append(field('Reading days', d.week.length === 7 ? 'Every day' : d.week.length === 5 && !d.week.includes(0) && !d.week.includes(6) ? 'Weekdays' : null, wk));

  const hasBoth = (d.books || []).some((id) => getBook(id)?.t === 'OT') && (d.books || []).some((id) => getBook(id)?.t === 'NT');
  if (hasBoth) more.append(field('Order', d.order === 'parallel' ? 'Some Old and some New Testament each day' : 'From the first book to the last', seg([['canonical', 'In order'], ['parallel', 'OT & NT together']], d.order, (k) => { d.order = k; redraw(); })));

  const beh = h('div', 'pf-radios');
  for (const [k, title, sub] of [
    ['fixed', 'Keep the schedule', 'Missed readings wait in a catch-up list'],
    ['flex', 'Spread them out', 'Missed readings are shared across the days left'],
    ['shift', 'Move the finish date', 'Keep the same amount each day; finish later'],
  ]) {
    const b = h('button', 'pf-radio' + (d.behind === k ? ' on' : ''), `<i></i><div><b>${title}</b><span>${sub}</span></div>`);
    b.onclick = () => { d.behind = k; beh.querySelectorAll('.pf-radio').forEach((x) => x.classList.toggle('on', x === b)); };
    beh.append(b);
  }
  more.append(field('If I fall behind', null, beh));

  const cp = h('div', 'set-row pf-toggle', `<div><b>Count earlier reading</b><span>Chapters already marked read before the start date count as done</span></div><button class="toggle${d.countPrior ? ' on' : ''}" aria-label="Count earlier reading"></button>`);
  $('.toggle', cp).onclick = (e) => { d.countPrior = !d.countPrior; e.currentTarget.classList.toggle('on', d.countPrior); };
  more.append(cp);
  frag.append(more);

  const acts = h('div', 'pf-actions');
  const save = h('button', 'pill solid', isNew ? 'Start plan' : 'Save changes');
  save.onclick = () => {
    if (!d.books?.length) { ctx.toast('Choose at least one book'); more.open = true; return; }
    d.name = (d.name || '').trim() || 'My reading plan';
    if (d.pace === 'days') d.end = addDays(d.start, d.days - 1);
    const p = savePlan(d);
    pv = { mode: 'detail', id: p.id };
    ctx.rerenderPanel();
    ctx.toast(isNew ? 'Plan started' : 'Plan saved');
    ctx.onPlansChanged?.();
  };
  acts.append(save);
  frag.append(acts);
  if (!isNew) {
    const del = h('button', 'pf-delete', 'Delete this plan');
    del.onclick = () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Tap again to delete (your reading stays in the tracker)'; del.classList.add('warn'); return; }
      deletePlan(pv.id); pv = { mode: 'list' }; ctx.rerenderPanel(); ctx.toast('Plan deleted'); ctx.onPlansChanged?.();
    };
    frag.append(del);
  }
  list.replaceChildren(frag);
  list.scrollTop = keep;
  paintSum();
}
function bookChooser(d, changed) {
  const box = h('div', 'pf-books');
  const set = new Set(d.books || []);
  const commit = () => { d.books = getBooks().map((b) => b.id).filter((id) => set.has(id)); changed(); };
  for (const sec of SECTIONS) {
    const g = h('div', 'pfb-sec');
    g.style.setProperty('--sec', sec.color);
    const head = h('button', 'pfb-head', `<i></i>${esc(sec.name)}`);
    const chips = h('div', 'pfb-chips');
    const paint = () => { head.classList.toggle('on', sec.books.every((b) => set.has(b))); };
    for (const id of sec.books) {
      const b = h('button', set.has(id) ? 'on' : '', esc(getBook(id).name));
      b.onclick = () => { set.has(id) ? set.delete(id) : set.add(id); b.classList.toggle('on', set.has(id)); paint(); commit(); };
      chips.append(b);
    }
    head.onclick = () => {
      const all = sec.books.every((b) => set.has(b));
      sec.books.forEach((b) => (all ? set.delete(b) : set.add(b)));
      chips.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', set.has(sec.books[i])));
      paint(); commit();
    };
    paint();
    g.append(head, chips);
    box.append(g);
  }
  return box;
}

// A one-line card for the Bible tab: what's left today across plans.
export async function todayCard(onOpen) {
  const plans = plansList();
  if (!plans.length) return null;
  let left = 0, total = 0, first = null;
  for (const p of plans) {
    const s = await planStatus(p);
    if (s.finished || s.notStarted) continue;
    const us = [...s.catchUp, ...(s.today?.units || [])];
    total += us.length;
    const l = us.filter((u) => !unitDone(p, u));
    left += l.length;
    if (!first && l.length) first = { p, label: runs(l).map(runLabel).slice(0, 2).join(', ') };
  }
  if (!total) return null;
  const card = h('button', 'pl-mini' + (left ? '' : ' done'), `${I.plan}<div><b>${left ? esc(first.label) : 'Today’s reading is done'}</b><span>${left ? `${plural(left, 'reading')} left today${plans.length > 1 ? '' : ' · ' + esc(first.p.name)}` : 'Well done. See you tomorrow.'}</span></div>${I.chev}`);
  card.onclick = onOpen;
  return card;
}
// For the reader: the next unread unit in today's plans after this chapter.
export async function nextInPlan(book, ch) {
  for (const p of plansList()) {
    const s = await planStatus(p);
    const us = [...s.catchUp, ...(s.today?.units || [])];
    const i = us.findIndex((u) => u.t === 'c' && u.book === book && u.ch === ch);
    if (i < 0) continue;
    const nx = us.slice(i + 1).find((u) => !unitDone(p, u)) || us.find((u) => !unitDone(p, u) && !(u.t === 'c' && u.book === book && u.ch === ch));
    const thisDone = unitDone(p, us[i]);
    return { plan: p, next: nx || null, thisDone, inPlan: true };
  }
  return null;
}
export const unitText = (u) => (u.t === 'c' ? `${getBook(u.book).name} ${u.ch}` : `Life-study · Message ${u.n}`);
export { openUnit };

// ======================================================================
// Memory verses
// ======================================================================
let memFilter = 'due';
export async function renderMemory(list) {
  const t = ymd();
  const all = memList();
  const due = all.filter((m) => isDue(m, t));
  const learning = all.filter((m) => !m.memorized);
  const known = all.filter((m) => m.memorized);
  if (memFilter === 'due' && !due.length) memFilter = all.length ? 'learning' : 'due';
  if (memFilter === 'learning' && !learning.length && known.length) memFilter = 'memorized';
  const frag = document.createDocumentFragment();

  const add = h('div', 'tp-new top mem-add', '<input type="text" placeholder="Add a verse, like John 3:16" autocomplete="off" autocorrect="off" enterkeyhint="done" /><button class="pill solid">Add</button>');
  const inp = $('input', add);
  const doAdd = () => {
    const r = parseReference(inp.value);
    if (!r) { ctx.toast('Try a reference like John 3:16'); inp.focus(); return; }
    const { added } = addMem(r);
    ctx.toast(added ? `Added ${memLabel(r)}` : `${memLabel(r)} is already here`);
    inp.value = ''; inp.blur();
    memFilter = 'due';
    renderMemory(list);
  };
  $('button', add).onclick = doAdd;
  inp.onkeydown = (e) => { if (e.key === 'Enter') doAdd(); };
  frag.append(add);

  if (!all.length) {
    frag.append(h('div', 'empty', `${I.heart}<p>Hide the word in your heart.</p><p class="sub">Add a verse above, or hold any verse while reading and choose Memorize. Short daily reviews space themselves out as a verse sticks.</p>`));
    list.replaceChildren(frag);
    return;
  }
  if (due.length) {
    const hero = h('button', 'mem-hero', `<div><b>${plural(due.length, 'verse')} to review</b><span>About ${Math.max(1, Math.round(due.length * 1.5))} min · today</span></div><i>Start</i>`);
    hero.onclick = () => practice(due.map((m) => m.id), () => renderMemory(list));
    frag.append(hero);
  } else {
    const next = all.filter((m) => m.due > t).sort((a, b) => a.due.localeCompare(b.due))[0];
    frag.append(h('div', 'mem-calm', `<b>All caught up.</b><span>${next ? `Next review ${esc(dayLabel(next.due).toLowerCase() === 'tomorrow' ? 'tomorrow' : 'on ' + fmtDay(next.due))}` : ''}</span>`));
  }
  frag.append(seg([['due', `Due ${due.length}`], ['learning', `Learning ${learning.length}`], ['memorized', `Memorized ${known.length}`]], memFilter, (k) => { memFilter = k; renderMemory(list); }));
  const shown = memFilter === 'due' ? due : memFilter === 'learning' ? learning : known;
  if (!shown.length) frag.append(h('div', 'pr-none', memFilter === 'memorized' ? 'Verses you know by heart will gather here.' : 'Nothing here right now.'));
  const wrap = h('div', 'mem-list');
  for (const m of shown) {
    const card = h('button', 'mem-card');
    const dots = Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.min(5, m.box) ? 'on' : ''}"></i>`).join('');
    const when = isDue(m, t) ? 'Due today' : `Review ${dayLabel(m.due) === 'Tomorrow' ? 'tomorrow' : 'in ' + plural(dayDiff(t, m.due), 'day')}`;
    card.innerHTML = `<div class="mc-ref">${esc(memLabel(m))}${m.memorized ? '<span class="chip good">Memorized</span>' : ''}</div><div class="mc-text"></div><div class="mc-foot"><span class="mc-dots" aria-label="Strength">${dots}</span><span>${esc(when)}</span></div>`;
    ctx.verseText(m).then((tx) => { $('.mc-text', card).textContent = tx; });
    card.onclick = () => practice([m.id], () => renderMemory(list));
    wrap.append(card);
  }
  frag.append(wrap);
  list.replaceChildren(frag);
}
export function memorizeVerse(book, ch, v) {
  const { m, added } = addMem({ book, ch, v });
  ctx.toast(added ? `Added ${memLabel(m)} to Memory verses` : `${memLabel(m)} is already in Memory verses`);
}
export const isMemorized = (book, ch, v) => !!findMem({ book, ch, v });

// ---------- Practice ----------
const LEVELS = ['Read', 'Some hidden', 'Most hidden', 'First letters'];
function practice(ids, done) {
  let i = 0, level = 0;
  const wrap = h('div', 'mp-wrap');
  const card = h('div', 'mp');
  wrap.append(card);
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('on'));
  const close = () => { wrap.classList.remove('on'); setTimeout(() => wrap.remove(), 320); done?.(); };
  const paint = async () => {
    const m = getMem(ids[i]);
    if (!m) { close(); return; }
    const text = await ctx.verseText(m, true);
    const words = text.split(/(\s+)/);
    let wi = 0;
    const html = words.map((w) => {
      if (/^\s+$/.test(w) || !w) return w;
      if (/^\[\d+\]$/.test(w)) return `<sup>${w.slice(1, -1)}</sup>`;
      const k = wi++;
      const core = w.match(/^([“‘"(]*)(.*?)([.,;:!?”’")]*)$/);
      const [_, pre, body, post] = core || [null, '', w, ''];
      const hide = level === 3 || (level === 2 && k % 3 !== 0) || (level === 1 && k % 3 === 1);
      if (!hide || !body) return esc(w);
      const shown = level === 3 ? esc(body[0]) : '';
      return `${esc(pre)}<span class="mp-h${level === 3 ? ' fl' : ''}" data-w="${esc(body)}"><span>${esc(body)}</span>${shown ? `<b>${shown}</b>` : ''}</span>${esc(post)}`;
    }).join('');
    const intervals = (g) => {
      const top = INTERVALS.length - 1;
      const box = g === 'again' ? Math.min(m.box, 1) : g === 'good' ? Math.min(top, m.box + 1) : g === 'easy' ? Math.min(top, m.box + 2) : m.box;
      const n = g === 'again' ? 1 : g === 'hard' ? Math.max(1, Math.round(INTERVALS[box] / 2)) : Math.max(1, INTERVALS[box]);
      return n === 1 ? 'tomorrow' : n < 30 ? `${n} days` : n < 60 ? '1 month' : `${Math.round(n / 30)} months`;
    };
    card.innerHTML = `
      <div class="mp-top"><button class="mp-x" aria-label="Close">${I.close}</button><div class="mp-count">${ids.length > 1 ? `${i + 1} of ${ids.length}` : ''}</div><button class="mp-menu link-btn">${m.memorized ? 'Memorized ✓' : 'Mark memorized'}</button></div>
      <div class="mp-ref">${esc(memLabel(m))}</div>
      <div class="mp-levels">${LEVELS.map((l, k) => `<button data-l="${k}" class="${k === level ? 'on' : ''}${k < level ? ' past' : ''}"><i></i><span>${l}</span></button>`).join('')}</div>
      <div class="mp-text">${html}</div>
      <div class="mp-hint">${level === 0 ? 'Read it slowly, aloud if you can.' : 'Say it from memory. Tap a word to peek.'}</div>
      <div class="mp-foot">${level < 3
        ? `<button class="pill ghost mp-peek">Hold to see all</button><button class="pill solid mp-next">${level === 0 ? 'Start hiding words' : 'Hide more'}</button>`
        : `<div class="mp-grades">${[['again', 'Again'], ['hard', 'Hard'], ['good', 'Good'], ['easy', 'Easy']].map(([g, l]) => `<button data-g="${g}"><b>${l}</b><span>${intervals(g)}</span></button>`).join('')}</div>`}</div>
      <button class="mp-remove">Remove from Memory verses</button>`;
    $('.mp-x', card).onclick = close;
    card.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { level = +b.dataset.l; paint(); }; });
    card.querySelectorAll('.mp-h').forEach((s) => { s.onclick = () => s.classList.toggle('peek'); });
    $('.mp-next', card)?.addEventListener('click', () => { level++; paint(); });
    const peek = $('.mp-peek', card);
    if (peek) {
      const on = (x) => card.querySelectorAll('.mp-h').forEach((s) => s.classList.toggle('peek', x));
      peek.addEventListener('pointerdown', () => on(true));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => peek.addEventListener(ev, () => on(false)));
    }
    card.querySelectorAll('[data-g]').forEach((b) => {
      b.onclick = () => {
        const r = reviewMem(m.id, b.dataset.g);
        navigator.vibrate?.(8);
        if (r?.memorized && !m.memorized) ctx.toast('Memorized! It will still come back now and then.');
        i++; level = 0;
        if (i >= ids.length) finish(); else paint();
      };
    });
    $('.mp-menu', card).onclick = () => { setMemorized(m.id, !m.memorized); paint(); };
    const rm = $('.mp-remove', card);
    rm.onclick = () => {
      if (!rm.dataset.sure) { rm.dataset.sure = 1; rm.textContent = 'Tap again to remove'; rm.classList.add('warn'); return; }
      removeMem(m.id); ids.splice(i, 1);
      if (i >= ids.length) close(); else { level = 0; paint(); }
    };
  };
  const finish = () => {
    card.innerHTML = `<div class="mp-top"><button class="mp-x" aria-label="Close">${I.close}</button></div><div class="mp-finish">${I.heart}<b>Done for now.</b><span>“Your word I have treasured up in my heart.”<br><small>Psalm 119:11</small></span></div><div class="mp-foot"><button class="pill solid mp-close">Close</button></div>`;
    $('.mp-x', card).onclick = close; $('.mp-close', card).onclick = close;
  };
  paint();
}

// ======================================================================
// Settings
// ======================================================================
export const THEMES = [
  ['auto', 'Auto', 'linear-gradient(135deg,#fbf8f3 50%,#16140f 50%)', '#2a2622'],
  ['paper', 'Paper', '#fbf8f3', '#2a2622'],
  ['sepia', 'Sepia', '#f3e9d7', '#3b2f22'],
  ['mist', 'Mist', '#eef1f0', '#25302d'],
  ['dusk', 'Dusk', '#1d2228', '#d9dee3'],
  ['night', 'Night', '#16140f', '#e6dfd2'],
];
export const FONTS = [
  ['garamond', 'Garamond', "'EB Garamond', Georgia, serif"],
  ['literata', 'Literata', "'Literata', Georgia, serif"],
  ['newyork', 'New York', "ui-serif, 'New York', Georgia, serif"],
  ['sans', 'Sans', "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif"],
];
export const SPACING = [['1.45', 'Snug'], ['1.62', 'Cozy'], ['1.8', 'Airy'], ['2', 'Open']];
export const MARGINS = [['narrow', 'Narrow'], ['medium', 'Medium'], ['wide', 'Wide']];

let setView = 'main';
export async function renderSettings(body) {
  const S = ctx.settings;
  const keep = body.scrollTop;
  const frag = document.createDocumentFragment();
  if (setView === 'offline') { await renderOffline(body); return; }

  // live preview
  const pv = h('div', 'set-preview');
  pv.innerHTML = `<div class="chapter sp-chapter"><p class="verse"><span class="vn">1</span><span class="vt">In the beginning was the Word, and the Word was with God, and the Word was God.</span></p><p class="verse"><span class="vn">2</span><span class="vt">He was in the beginning with God.</span></p></div>`;
  ctx.sampleText().then((vs) => { if (vs) pv.querySelectorAll('.vt').forEach((el, i) => { if (vs[i]) el.innerHTML = vs[i]; }); });
  frag.append(pv);

  const group = (title, ...kids) => { const g = h('div', 'set-group'); if (title) g.append(h('div', 'set-gt', esc(title))); const c = h('div', 'set-card'); kids.forEach((k) => k && c.append(k)); g.append(c); return g; };
  const apply = () => { ctx.saveSettings(); ctx.applySettings(); };

  // theme
  const themes = h('div', 'set-themes');
  for (const [k, n, bg, ink] of THEMES) {
    const b = h('button', 'st-theme' + (S.theme === k ? ' on' : ''), `<span class="st-sw" style="background:${bg};color:${ink}">${k === 'auto' ? '' : 'Aa'}</span><span>${n}</span>`);
    b.onclick = () => { S.theme = k; apply(); themes.querySelectorAll('.st-theme').forEach((x) => x.classList.toggle('on', x === b)); };
    themes.append(b);
  }
  frag.append(group('Theme', themes));

  // text
  const fonts = h('div', 'set-fonts');
  for (const [k, n, fam] of FONTS) {
    const b = h('button', 'st-font' + ((S.font || 'garamond') === k ? ' on' : ''), `<span style="font-family:${fam}">Aa</span><small>${n}</small>`);
    b.onclick = () => { S.font = k; apply(); fonts.querySelectorAll('.st-font').forEach((x) => x.classList.toggle('on', x === b)); };
    fonts.append(b);
  }
  const size = h('div', 'set-slider', `<span class="ss-a sm">A</span><input type="range" min="15" max="30" step="1" value="${S.fs}" aria-label="Text size"><span class="ss-a lg">A</span><output>${S.fs}</output>`);
  const rng = $('input', size);
  const fill = () => rng.style.setProperty('--p', ((rng.value - 15) / 15) * 100 + '%');
  fill();
  rng.oninput = () => { S.fs = +rng.value; $('output', size).textContent = S.fs; fill(); apply(); };
  const spacing = seg(SPACING.map(([k, l]) => [k, `<i class="lh lh-${k.replace('.', '')}"></i>${l}`]), String(nearest(S.lh, SPACING.map((x) => +x[0]))), (k) => { S.lh = +k; apply(); renderSettings(body); }, 'icons');
  const margins = seg(MARGINS.map(([k, l]) => [k, `<i class="mg mg-${k}"></i>${l}`]), S.margin || 'medium', (k) => { S.margin = k; apply(); renderSettings(body); }, 'icons');
  const align = seg([['left', 'Ragged'], ['justify', 'Justified']], S.align || 'left', (k) => { S.align = k; apply(); renderSettings(body); });
  frag.append(group('Text',
    row('Font', null, fonts, true),
    row('Size', null, size, true),
    row('Line spacing', null, spacing, true),
    row('Margins', null, margins, true),
    row('Alignment', null, align, true)));

  // reading
  const tog = (k, label, sub, on, rerender) => {
    const r = row(label, sub, null);
    const b = h('button', 'toggle' + (on ? ' on' : ''));
    b.setAttribute('aria-label', label); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on);
    r.onclick = () => {
      S[k] = k === 'fn' || k === 'votd' ? S[k] === false : !S[k];
      const v = k === 'fn' || k === 'votd' ? S[k] !== false : !!S[k];
      b.classList.toggle('on', v); b.setAttribute('aria-checked', v);
      apply(); if (rerender) ctx.rerenderReader();
    };
    r.classList.add('tap');
    r.append(b);
    return r;
  };
  frag.append(group('While reading',
    tog('fn', 'Footnotes & cross references', 'Small letters in the text; tap one to open it', S.fn !== false, true),
    tog('hints', 'Underline tappable words', 'A faint line under words with Greek or Hebrew', !!S.hints),
    tog('inline', 'Greek & Hebrew under each verse', 'The original text beneath the English', !!S.inline, true),
    tog('votd', 'Verse of the day', 'A gentle card when you open the app', S.votd !== false)));

  // offline
  const off = row('Offline reading', 'Checking…', null);
  off.classList.add('tap', 'nav');
  off.append(h('span', 'chev', I.chev));
  off.onclick = () => { setView = 'offline'; renderSettings(body); body.scrollTop = 0; };
  offlineSummary().then((t) => { $('.sr-sub', off).textContent = t; });
  frag.append(group('Offline', off));

  // data
  const data = h('div', 'set-data', `<p>Highlights, notes, topics, prayers, reading plans, memory verses, and your reading tracker live on this phone. Save a backup now and then.</p><div class="sd-btns"><button class="pill" data-x="export">Back up</button><button class="pill" data-x="import">Restore</button></div><input type="file" accept=".json,application/json" hidden>`);
  $('[data-x="export"]', data).onclick = async () => {
    const file = new File([exportAll()], `bible-backup-${ymd()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Bible backup' }); } catch {} return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  };
  const fileIn = $('input', data);
  $('[data-x="import"]', data).onclick = () => fileIn.click();
  fileIn.onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { importAll(await f.text()); ctx.rerenderReader(); ctx.toast('Backup restored'); } catch { ctx.toast('That is not a backup file from this app'); }
    fileIn.value = '';
  };
  frag.append(group('Your data', data));

  frag.append(h('div', 'set-about', `<p>Hold a verse to highlight, take a note, save it to a topic, or memorize it. Tap any word for its Greek or Hebrew. Tap a verse number for the whole interlinear. Swipe sideways to change chapters.</p>
    <p>Original-language text and lexicons: <a href="https://www.stepbible.org" target="_blank" rel="noopener">STEP Bible</a> (CC BY 4.0). English: ${S.source === 'rcv' ? 'Holy Bible Recovery Version © Living Stream Ministry' : 'King James Version (public domain)'}.</p>`));
  body.replaceChildren(frag);
  body.scrollTop = keep;
}
const nearest = (v, opts) => opts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
function row(label, sub, control, stacked) {
  const r = h('div', 'set-row2' + (stacked ? ' stacked' : ''), `<div class="sr-t"><span>${esc(label)}</span>${sub != null ? `<span class="sr-sub">${esc(sub)}</span>` : ''}</div>`);
  if (control) r.append(control);
  return r;
}
export const resetSettingsView = () => { setView = 'main'; };

// ======================================================================
// Offline check
// ======================================================================
const BASE = import.meta.env.BASE_URL + 'data/';
const GROUPS = [
  ['text', 'Bible text', 'Recovery Version and KJV', (f) => f === 'books.json' || f.startsWith('rv/') || f.startsWith('text/')],
  ['notes', 'Footnotes & cross references', 'Every note for all 66 books', (f) => f.startsWith('notes/')],
  ['orig', 'Greek & Hebrew', 'Tap-a-word interlinear and lexicon', (f) => f.startsWith('orig/') || f.startsWith('lex/')],
  ['idx', 'Greek & Hebrew search', 'Search by original word', (f) => f.startsWith('idx/')],
  ['ls', 'Life-study', '1,985 messages', (f) => f === 'ls-map.json' || f.startsWith('ls/')],
];
const cacheFor = (f) => (f.startsWith('ls') ? 'ls-v1' : 'bible-data-v1');
let manifestP = null;
const getManifest = () => (manifestP ||= fetch(BASE + 'manifest.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => { manifestP = null; return null; }));
const urlOf = (f) => new URL(BASE + f, location.href).href;
async function cachedSet() {
  const set = new Set();
  if (!('caches' in window)) return set;
  for (const name of await caches.keys()) {
    const c = await caches.open(name);
    for (const r of await c.keys()) set.add(new URL(r.url).pathname);
  }
  return set;
}
async function appShell() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return { ok: false, why: 'This browser can’t keep the app offline.' };
  const names = await caches.keys();
  const pre = names.find((n) => n.includes('precache'));
  const n = pre ? (await (await caches.open(pre)).keys()).length : 0;
  const ctl = !!navigator.serviceWorker.controller;
  return { ok: ctl && n > 5, n, ctl };
}
async function checkAll() {
  const m = await getManifest();
  if (!m) return null;
  const have = await cachedSet();
  const out = {};
  for (const [k, , , test] of GROUPS) {
    const files = m.files.filter(([f]) => test(f));
    const missing = files.filter(([f]) => !have.has(new URL(urlOf(f)).pathname));
    out[k] = { files, missing, bytes: files.reduce((a, [, b]) => a + b, 0), missingBytes: missing.reduce((a, [, b]) => a + b, 0) };
  }
  return out;
}
const mb = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(b >= 1e7 ? 0 : 1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
async function offlineSummary() {
  try {
    const [shell, st] = await Promise.all([appShell(), checkAll()]);
    if (!st) return 'Not available until the app is installed';
    const miss = GROUPS.filter(([k]) => st[k].missing.length).map(([, n]) => n);
    if (!shell.ok) return 'App not saved for offline yet';
    if (!miss.length) return 'Everything is on this phone';
    return miss.length > 2 ? `${miss.length} parts not downloaded yet` : `${miss.join(' and ')} not downloaded`;
  } catch { return 'Tap to check'; }
}
let downloading = null;
async function download(files, onProgress) {
  let done = 0, failed = 0;
  const queue = files.slice();
  const work = async () => {
    while (queue.length) {
      const [f] = queue.shift();
      try {
        const url = urlOf(f);
        const r = await fetch(url, { cache: 'no-cache' });
        if (!r.ok) throw new Error(r.status);
        const c = await caches.open(cacheFor(f));
        await c.put(url, r);
      } catch { failed++; }
      done++;
      onProgress(done, failed);
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  return failed;
}
async function renderOffline(body) {
  const frag = document.createDocumentFragment();
  frag.append(backBtn('Settings', () => { setView = 'main'; renderSettings(body); }));
  frag.append(h('div', 'off-hero', `${I.cloud}<b>Offline reading</b><span>Check that everything you need is saved on this phone, so the Bible, notes, Greek and Hebrew, and Life-study open without a connection.</span>`));
  const listEl = h('div', 'set-card off-list');
  const shellRow = h('div', 'off-row', '<i class="st"></i><div><b>App</b><span>Checking…</span></div>');
  listEl.append(shellRow);
  const rows = {};
  for (const [k, n, sub] of GROUPS) {
    rows[k] = h('div', 'off-row', `<i class="st"></i><div><b>${esc(n)}</b><span>${esc(sub)}</span><div class="off-bar"><i></i></div></div><button class="pill off-get" hidden>Download</button>`);
    listEl.append(rows[k]);
  }
  frag.append(listEl);
  const all = h('button', 'pill solid wide off-all', 'Download everything missing');
  all.hidden = true;
  frag.append(all);
  const store = h('div', 'off-store');
  frag.append(store);
  body.replaceChildren(frag);

  const paint = async () => {
    const [shell, st] = await Promise.all([appShell(), checkAll()]);
    shellRow.classList.toggle('ok', shell.ok);
    shellRow.classList.toggle('bad', !shell.ok);
    $('span', shellRow).textContent = shell.ok ? 'Saved · opens without a connection' : shell.why || (shell.ctl ? 'Still saving… open the app again in a minute' : 'Add to Home Screen and open it once while online');
    if (!st) { all.hidden = true; for (const k in rows) $('span', rows[k]).textContent = 'Can’t check here'; return; }
    let missing = [];
    for (const [k, , sub] of GROUPS) {
      const r = rows[k], s = st[k];
      const have = s.files.length - s.missing.length;
      r.classList.toggle('ok', !s.missing.length);
      r.classList.toggle('part', !!s.missing.length && have > 0);
      r.classList.toggle('bad', !!s.missing.length && !have);
      $('span', r).textContent = !s.missing.length ? `${sub} · ${mb(s.bytes)} saved` : have ? `${have} of ${s.files.length} files · ${mb(s.missingBytes)} to download` : `Not saved · ${mb(s.bytes)}`;
      $('.off-bar i', r).style.width = (have / s.files.length) * 100 + '%';
      const btn = $('.off-get', r);
      btn.hidden = !s.missing.length || !!downloading;
      btn.onclick = () => run([k]);
      missing = missing.concat(s.missing);
    }
    all.hidden = !missing.length || !!downloading;
    all.textContent = `Download everything missing · ${mb(missing.reduce((a, [, b]) => a + b, 0))}`;
    all.onclick = () => run(GROUPS.map(([k]) => k).filter((k) => st[k].missing.length));
    const est = await navigator.storage?.estimate?.().catch(() => null);
    const persisted = await navigator.storage?.persisted?.().catch(() => false);
    store.innerHTML = `${est ? `<p>Using ${mb(est.usage || 0)} on this device.</p>` : ''}<p>${persisted ? 'Your saved data is protected from automatic clean-up.' : 'The browser may clear saved files if storage runs low. Opening the app from the Home Screen helps keep them.'}</p>`;
  };
  const run = async (keys) => {
    if (downloading) return;
    const st = await checkAll();
    downloading = true;
    navigator.storage?.persist?.().catch(() => {});
    body.querySelectorAll('.off-get').forEach((b) => { b.hidden = true; });
    all.hidden = true;
    for (const k of keys) {
      const r = rows[k], s = st[k];
      r.classList.add('busy');
      const base = s.files.length - s.missing.length;
      const failed = await download(s.missing, (d) => {
        $('.off-bar i', r).style.width = ((base + d) / s.files.length) * 100 + '%';
        $('span', r).textContent = `Downloading… ${base + d} of ${s.files.length}`;
      });
      r.classList.remove('busy');
      if (failed) ctx.toast(`${failed} files could not be downloaded. Check your connection.`);
    }
    downloading = null;
    paint();
  };
  paint();
}
