// Reading plans, settings and the offline check.
import { chatSettings } from './chat.js';
import { swipeToDelete } from './swipe.js';
import { leaveGroup, joinGroup, updateGroupPlan } from './together.js';
import { getBook, getBooks } from './data.js';
import { SECTIONS } from './meta.js';
import { toggleRead, setVerses, toggleLsRead, setLsSections, exportAll, importAll } from './user.js';
import { lsMap, lsShort } from './ls.js';
import {
  plansList, getPlan, savePlan, deletePlan, PRESETS, SCOPES, newPlan, scopeLabel, planStatus, previewPlan,
  unitDone, runs, runLabel, verseLabel, partLabel, ymd, addDays, fmtDay, dateOf, dayDiff, kindOf, picksMessages, amount, fmtMins,
  inRanges, noneRanges,
} from './plans.js';
import { VERSION } from './version.js';
import { openThemeSheet } from './themes.js';
import { planStreakChip } from './streak.js';
import { pushPrefs, pushSupport, pushDenied, enablePush, disablePush, testPush } from './notify.js';
import { recapCard } from './recap.js';
import { GROUPS, appShell, checkAll, mb, sync, onSync, startSync } from './offline.js';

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
// A new plan made from Together's "Start a group": back and Start plan both return there.
export const newPlanForGroup = () => { pv = { mode: 'pick', forGroup: true }; };
export const showPlanDetail = (id) => { pv = { mode: 'detail', id }; };

function openUnit(u) {
  if (u.t === 'c' || u.t === 'v') { ctx.closeBooks(); ctx.show(u.book, u.ch); }
  else ctx.openMessage(u.slug, u.n, u.t === 'p' ? { part: u } : {});
}
function setUnit(u, on) {
  if (u.t === 'c') toggleRead(u.book, u.ch, on);
  else if (u.t === 'v') setVerses(u.book, u.ch, u.v1, u.v2, u.of, on);
  else if (u.t === 'p') setLsSections(u.slug, u.n, u.s1, u.s2, u.of, on);
  else toggleLsRead(u.slug, u.n, on);
}
const lsLine = (u) => `Life-study · ${esc(lsShort(u.lsTitle) || 'Life-study')}`;
function unitRow(p, u) {
  const done = unitDone(p, u);
  const row = h('div', 'pu-row' + (done ? ' done' : '') + (u.t !== 'c' && u.t !== 'v' ? ' ls' : '') + (u.t !== 'c' && u.t !== 'v' && p.ls === 'paired' ? ' paired' : ''));
  const chk = h('button', 'pu-chk', I.check);
  chk.setAttribute('aria-label', done ? 'Mark as not read' : 'Mark as read');
  const label = u.t === 'c'
    ? `<span class="pu-t">${esc(getBook(u.book).name)} ${u.ch}</span>`
    : u.t === 'v' ? `<span class="pu-t">${esc(verseLabel(u))}</span>`
    : `<span class="pu-t"><small>${lsLine(u)}</small>Message ${u.n}${u.title ? ` <em>${esc(u.title)}</em>` : ''}${u.t === 'p' ? `<span class="pu-part">${esc(cap1(partLabel(u)))}${u.len ? ` · ${esc(fmtMins(u.len / 10).replace('about ', '~'))}` : ''}</span>` : ''}</span>`;
  const lbl = h('button', 'pu-lbl', `${label}${I.chev}`);
  chk.onclick = () => {
    const on = !row.classList.contains('done');
    setUnit(u, on);
    row.classList.toggle('done', on);
    chk.setAttribute('aria-label', on ? 'Mark as not read' : 'Mark as read');
    navigator.vibrate?.(on ? 10 : 6);
    if (on) chk.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });    // Bright theme: a bigger cheer when this ticks off the last of today's list
    if (on) {
      const list = row.parentElement;
      const rows = list ? [...list.children].filter((x) => x.classList.contains('pu-row')) : [];
      const today = list?.classList.contains('pl-today') && /^Today/.test(list.querySelector(':scope > .pl-sec')?.textContent || '');
      if (today && rows.length && rows.every((x) => x.classList.contains('done')) && !list.querySelector(':scope > .pl-more')) window.dispatchEvent(new CustomEvent('plan-day-done'));
    }
  };
  lbl.onclick = () => openUnit(u);
  row.append(chk, lbl);
  return row;
}
const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function statusLine(p, s) {
  if (s.finished) return '<span class="chip good">Completed</span>';
  if (s.notStarted) return `<span class="chip">Starts ${esc(fmtDay(p.start))}</span>`;
  const short = (d) => esc(fmtDay(d, { month: 'short', day: 'numeric' }));
  if (s.pastDeadline) return `<span class="chip warn">Past ${short(s.originalEnd)}</span>`;
  if (s.mode === 'rate' && s.behind) return `<span class="chip">Now ends ${short(s.end)}</span>`;
  if (s.behind) return `<span class="chip warn">${plural(s.behind, 'day')} behind</span>`;
  if (s.ahead) return `<span class="chip good">${plural(s.ahead, 'day')} ahead</span>`;
  return '<span class="chip good">On track</span>';
}
const kindText = (p) => (p.ls === 'paired' ? ' + Life-study' : p.ls === 'only' && !picksMessages(p) ? ' · Life-study' : '') + (p.group ? ` · with ${esc(p.groupName || 'your group')}` : '');
const dayLabel = (d) => {
  const t = ymd();
  if (d === t) return 'Today';
  if (d === addDays(t, 1)) return 'Tomorrow';
  return fmtDay(d);
};
// "2 chapters + about 1 message a day · about 25 min" style daily amount
function paceText(p, pd, long) {
  if (!pd || !pd.avg && !pd.msgs) return '';
  const range = (lo, hi) => (lo === hi ? `${lo}` : `${lo}–${hi}`);
  let t;
  if (p.ls === 'only') {
    t = pd.split ? `${pd.avg < 0.9 || Math.abs(pd.avg - Math.round(pd.avg)) > 0.12 ? 'about ' : ''}${amount(pd.avg)} message${pd.avg > 1.1 ? 's' : ''} a day` : `${range(pd.lo, pd.hi)} message${pd.hi === 1 ? '' : 's'} a day`;
  } else {
    if (p.ls === 'paired' && pd.msgs && pd.avg < 0.9) t = `about ${amount(pd.msgs)} message${pd.msgs > 1.1 ? 's' : ''} a day, with their chapters`;
    else {
      t = pd.verses ? `${range(pd.vlo, pd.vhi)} verse${pd.vhi === 1 ? '' : 's'} a day` : `${range(pd.lo, pd.hi)} chapter${pd.hi === 1 ? '' : 's'} a day`;
      if (p.ls === 'paired' && pd.msgs) t += ` + about ${amount(pd.msgs)} message${pd.msgs > 1.1 ? 's' : ''}`;
    }
  }
  if (p.pace === 'perWeek' && p.perWeek) {
    const u = p.ls === 'only' ? 'message' : 'chapter';
    const dy = p.perWeek / (p.week?.length || 7);
    t = `${amount(p.perWeek)} ${u}${p.perWeek > 1 ? 's' : ''} a week (${Math.abs(dy - Math.round(dy)) > 0.12 ? 'about ' : ''}${amount(dy)} a reading day)`;
  }
  return long && pd.mins ? `${t} · ${fmtMins(pd.mins)}` : t;
}

async function todayBlock(p, s, full) {
  const capList = (units, box) => {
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
    capList(first?.units || [], box);
    if ((first?.units || []).length && (first.units).every((u) => unitDone(p, u))) box.append(h('div', 'pl-cheer', 'Already read. Nice head start.'));
    return box;
  }
  if (todayUnits.length) {
    box.append(h('div', 'pl-sec', `Today · ${esc(fmtDay(t))}${s.dayNum ? `<span>Day ${s.dayNum} of ${s.daysTotal}</span>` : ''}`));
    capList(todayUnits, box);
    if (!left) box.append(h('div', 'pl-cheer', 'Today’s reading is done.'));
  } else {
    box.append(h('div', 'pl-sec', `Today · ${esc(fmtDay(t))}`));
    box.append(h('div', 'pl-rest', s.isReadingDay ? 'Nothing scheduled today.' : 'A rest day in this plan.'));
  }
  if (s.catchUp.length) {
    const cu = fold('pl-catch', `cu:${p.id}`, full && s.catchUp.length <= 6);
    cu.append(h('summary', null, `<span>Catch up</span><i>${plural(s.catchUp.length, 'reading')}</i>`));
    capList(s.catchUp, cu);
    box.append(cu);
  }
  if ((!left || !todayUnits.length) && s.upcoming[0] && !s.catchUp.length) {
    const nx = s.upcoming[0];
    const ra = fold('pl-catch ahead', `ra:${p.id}:${nx.date}`, false);
    ra.append(h('summary', null, `<span>Read ahead · ${esc(dayLabel(nx.date))}</span><i>${esc(runs(nx.units).map(runLabel).join(', '))}</i>`));
    nx.units.forEach((u) => ra.append(unitRow(p, u)));
    box.append(ra);
  }
  if (!s.finished && !ctx.noListen) {
    const ear = h('span', 'pl-ear');
    const mk = (cls, label, svg, fn) => { const b = h('button', cls, svg); b.setAttribute('aria-label', label); b.onclick = (e) => { e.stopPropagation(); fn(); }; ear.append(b); };
    mk('', 'Listen to today’s reading', '<svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z"/></svg>', () => ctx.listenPlan(p, false));
    if (ctx.canContinue(p)) mk('', 'Continue to the next stopping point', '<svg viewBox="0 0 24 24"><path d="M6 6l8 6-8 6zM18 6v12"/></svg>', () => ctx.listenPlan(p, true));
    box.querySelector('.pl-sec')?.append(ear);
  }
  return box;
}

// Drag a card to the left to show Delete. Deleting a group's plan also leaves that group.
export function swipeCard(card, onDelete, label = 'Delete') {
  const sw = h('div', 'topic-sw card-sw');
  const del = h('button', 'ts-del', `<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>${esc(label)}`);
  sw.append(del, card);
  swipeToDelete(sw, card);
  del.onclick = () => {
    sw.style.height = sw.offsetHeight + 'px';
    requestAnimationFrame(() => sw.classList.add('gone'));
    setTimeout(onDelete, 260);
  };
  return sw;
}
export function removePlan(p) {
  const was = structuredClone(p);
  if (p.group) leaveGroup(p.group);
  deletePlan(p.id);
  ctx.onPlansChanged?.();
  ctx.rerenderPanel();
  ctx.toast(`Deleted “${p.name}”${was.group ? ' and left its group' : ''}`, { label: 'Undo', fn: () => {
    savePlan(was);
    if (was.group) joinGroup(was.group).catch(() => {});
    ctx.onPlansChanged?.(); ctx.rerenderPanel();
  } });
}
async function planCard(p) {
  const s = await planStatus(p);
  const card = h('div', 'pl-card');
  card.dataset.plan = p.id;
  const head = h('button', 'pl-head', `<div><div class="pl-name">${esc(p.name)}</div><div class="pl-meta">${statusLine(p, s)}<span>${esc(scopeLabel(p))}${kindText(p)}</span></div></div>${I.chev}`);
  head.onclick = () => { pv = { mode: 'detail', id: p.id }; ctx.rerenderPanel(); };
  if (!s.notStarted && !s.finished) head.querySelector('.pl-name').append(await planStreakChip(p, ctx.openSheet));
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
    const e = h('div', 'empty pl-empty', `${I.plan}<p>Read with a plan.</p><p class="sub">Bible chapters, Life-study messages, or both. Anything you mark as read anywhere in the app counts toward it.</p>`);
    const go = h('button', 'pill solid wide', 'Start a reading plan');
    go.onclick = () => { pv = { mode: 'pick' }; ctx.rerenderPanel(); };
    e.append(go);
    frag.append(e);
  } else {
    for (const p of plans) frag.append(swipeCard(await planCard(p), () => removePlan(p)));
    const add = h('button', 'pl-add', `${I.plus}New plan`);
    add.onclick = () => { pv = { mode: 'pick' }; ctx.rerenderPanel(); };
    frag.append(add);
  }
  try { const rc = await recapCard(); if (rc) frag.append(rc); } catch {}
  list.replaceChildren(frag);
}
// true while the plans screen shows editing (so a refresh from elsewhere doesn't wipe the form)
export function showPlanEdit(id) { const p = getPlan(id); pv = p ? { mode: 'edit', id, draft: structuredClone(p) } : { mode: 'list' }; }
export const plansEditing = () => pv.mode === 'edit' || pv.mode === 'pick';
// The header Done acts like "Start plan" / "Save changes" only while the plan editor is showing.
let editorSubmit = null, editorBusy = false;
export function plansDoneSubmit() {
  if (pv.mode !== 'edit') return false;
  editorSubmit?.(); // form still drawing: ignore the tap rather than close
  return true;
}

function backBtn(label, fn) {
  const b = h('button', 'ls-back', `${I.back}${esc(label)}`);
  b.onclick = fn;
  return b;
}

// "Finish by Dec 31, 2027 · today about 3 chapters" (finish-date plans) or "3 chapters a day · finish Mar 3" (per-day plans)
function todayAmount(p, pd) {
  if (!pd) return '';
  const msg = (n) => `${pd.split || Math.abs(n - Math.round(n)) > 0.12 ? 'about ' : ''}${amount(n)} message${n > 1.1 ? 's' : ''}`;
  if (p.ls === 'only') return msg(pd.split ? pd.avg : pd.msgs);
  const ch = pd.verses ? `about ${Math.round(pd.vavg)} verse${Math.round(pd.vavg) === 1 ? '' : 's'}` : pd.avg ? `${Math.round(pd.avg)} chapter${Math.round(pd.avg) === 1 ? '' : 's'}` : '';
  if (p.ls === 'paired' && pd.msgs) return ch ? `${ch} + ${msg(pd.msgs)}` : msg(pd.msgs);
  return ch;
}
function paceLine(p, s) {
  const long = (d) => esc(fmtDay(d, { month: 'short', day: 'numeric', year: dateOf(d).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }));
  const today = s.todayPace ? `today <b>${esc(todayAmount(p, s.todayPace))}</b>` : (s.isReadingDay ? 'nothing due today' : 'a rest day today');
  let line, sub;
  if (s.mode === 'deadline' && !s.pastDeadline) {
    line = `Finish by <b>${long(s.originalEnd)}</b> · ${today}`;
    sub = 'Read ahead and the days after get lighter; miss a day and they get a little longer. You still finish on time.';
  } else {
    const per = s.mode === 'rate' ? (p.pace === 'perWeek' ? `${amount(p.perWeek)} ${p.ls === 'only' ? 'message' : 'chapter'}${p.perWeek > 1 ? 's' : ''} a week` : `${amount(p.perDay)} ${p.ls === 'only' ? 'message' : 'chapter'}${p.perDay > 1 ? 's' : ''} a day`) : today;
    const shift = s.end < s.originalEnd ? `, ${plural(dayDiff(s.end, s.originalEnd), 'day')} early` : s.end > s.originalEnd ? `, was ${esc(fmtDay(s.originalEnd, { month: 'short', day: 'numeric' }))}` : '';
    line = `${s.mode === 'rate' ? `<b>${esc(per)}</b> · ` : `${per} · `}finish <b>${long(s.end)}</b>${shift}`;
    sub = s.pastDeadline ? 'The finish date has passed, so the plan keeps its usual pace until you’re done.' : 'Each day is the next part from where you are. Read ahead and you finish sooner.';
  }
  return h('div', 'pl-need pl-pace', `<div>${line}</div><small>${sub}</small>`);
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
  if (!s.notStarted && !s.finished) hero.querySelector('.pl-name').append(await planStreakChip(p, ctx.openSheet));
  const vis = h('div', 'sk-pause pl-vis', `<span><b>Visible to friends</b><small>${p.pub ? 'Friends see this plan’s name and progress.' : 'Private. Only you see this plan.'}</small></span><button class="toggle${p.pub ? ' on' : ''}" aria-label="Visible to friends"></button>`);
  vis.querySelector('.toggle').onclick = () => {
    const np = getPlan(p.id) || p;
    if (np.pub) delete np.pub; else np.pub = true;
    savePlan(np);
    dispatchEvent(new Event('friend-plans-changed'));
    ctx.rerenderPanel();
  };
  frag.append(vis);
  const [chD, chT] = s.chapters, [mD, mT] = s.messages;
  const doneStat = chT && mT
    ? `<b>${chD}<small>/${chT}</small></b><span>chapters · ${mD}/${mT} msgs</span>`
    : mT ? `<b>${mD}<small>/${mT}</small></b><span>messages done</span>` : s.verses ? `<b>${s.verses[0].toLocaleString()}<small>/${s.verses[1].toLocaleString()}</small></b><span>verses done</span>` : `<b>${chD.toLocaleString()}<small>/${chT.toLocaleString()}</small></b><span>chapters done</span>`;
  const pd = s.perDay;
  const perStat = p.pace === 'perWeek' && p.perWeek
    ? `<b>${p.perWeek}</b><span>${p.ls === 'only' ? 'message' : 'chapter'}${p.perWeek > 1 ? 's' : ''} a week</span>`
    : p.ls === 'only'
    ? `<b>${pd.split ? amount(pd.avg) : pd.lo === pd.hi ? pd.lo : `${pd.lo}–${pd.hi}`}</b><span>message${pd.avg > 1.1 ? 's' : ''} a day${pd.mins ? ' · ' + esc(fmtMins(pd.mins).replace('about ', '~')) : ''}</span>`
    : p.ls === 'paired' && pd.msgs && pd.avg < 0.9 ? `<b>${amount(pd.msgs)}</b><span>messages a day + chapters</span>`
    : pd.verses ? `<b>${pd.vlo === pd.vhi ? pd.vlo : `${pd.vlo}–${pd.vhi}`}</b><span>verses a day</span>`
    : `<b>${pd.lo === pd.hi ? pd.lo : `${pd.lo}–${pd.hi}`}</b><span>chapters a day${pd.msgs ? ` + ${amount(pd.msgs)} msg` : ''}</span>`;
  frag.append(h('div', 'pl-stats', `
    <div>${doneStat}</div>
    <div>${perStat}</div>
    <div><b>${esc(fmtDay(s.end, { month: 'short', day: 'numeric' }))}</b><span>${dateOf(s.end).getFullYear() !== new Date().getFullYear() ? dateOf(s.end).getFullYear() + ' · ' : ''}finish</span></div>`));
  if (!s.finished && !s.notStarted && s.mode) frag.append(paceLine(p, s));
  if (!s.finished && !s.notStarted && s.needed && (s.behind || s.catchUp.length)) {
    const n = s.needed;
    frag.append(h('div', 'pl-need', `To still finish ${esc(fmtDay(s.originalEnd, { month: 'short', day: 'numeric' }))}, read about <b>${amount(n.per)} ${n.unit}${n.per > 1.1 ? 's' : ''} a day</b> for the ${plural(n.days, 'reading day')} left.`));
  }
  frag.append(await todayBlock(p, s, true));
  const next = s.upcoming.filter((x) => x.date !== s.upcoming[0]?.date || s.catchUp.length || (s.today?.units || []).some((u) => !unitDone(p, u)));
  if (next.length) {
    frag.append(h('div', 'pl-sec', 'Coming up'));
    for (const d of next.slice(0, 6)) frag.append(dayRow(p, d));
  }
  const whole = h('button', 'pl-add subtle', 'See the whole plan');
  whole.onclick = () => { pv = { mode: 'all', id: p.id }; ctx.rerenderPanel(); };
  frag.append(whole);
  frag.append(h('div', 'pl-foot', `${esc(scopeLabel(p))}${p.ls === 'paired' ? ' with Life-study' : p.ls === 'only' && !picksMessages(p) ? ' · Life-study messages' : ''}${p.split && p.ls !== 'none' ? ' · long messages split by section' : ''} · started ${esc(fmtDay(p.start, { month: 'short', day: 'numeric', year: 'numeric' }))}`));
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
  frag.append(h('div', 'pl-sec', s.mode ? `From today<span>${plural(s.schedule.filter((x) => x.units.length).length, 'reading day')} left</span>` : `The whole plan<span>${plural(s.schedule.length, 'day')}</span>`));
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
  const fg = pv.forGroup;
  if (fg) frag.append(backBtn('Together', () => { pv = { mode: 'list' }; ctx.backToGroup(null); }));
  else frag.append(backBtn(plansList().length ? 'Plans' : 'Back', () => { pv = { mode: 'list' }; ctx.rerenderPanel(); }));
  frag.append(h('div', 'pl-step', '<b>Choose a plan</b><span>You can change anything on the next step.</span>'));
  const grid = h('div', 'pl-presets');
  let group = '';
  for (const pr of PRESETS) {
    if (pr.group !== group) { group = pr.group; grid.append(h('div', 'pl-pgroup', esc(group))); }
    const b = h('button', 'pl-preset', `<b>${esc(pr.name)}</b><span>${esc(pr.sub)}</span>`);
    b.onclick = () => { pv = { mode: 'edit', draft: newPlan(pr), more: false, what: !!pr.more, forGroup: fg }; ctx.rerenderPanel(); };
    grid.append(b);
  }
  grid.append(h('div', 'pl-pgroup', 'Your own'));
  const own = h('button', 'pl-preset own', `${I.plus}<b>Build my own</b><span>Bible, Life-study, or both · your books, pace, and days</span>`);
  own.onclick = () => { pv = { mode: 'edit', draft: newPlan(), more: false, what: true, forGroup: fg }; ctx.rerenderPanel(); };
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
// A numbered card in the plan editor
function stepCard(n, title, hint, ...kids) {
  const c = h('section', 'pe-card');
  c.append(h('div', 'pe-ch', `<em class="pe-n">${n}</em><b>${esc(title)}</b>`));
  if (hint) c.append(h('p', 'pe-hint', esc(hint)));
  kids.forEach((k) => k && c.append(k));
  return c;
}
const weekText = (w) => (w.length === 7 ? 'every day' : w.length === 5 && !w.includes(0) && !w.includes(6) ? 'weekdays' : `${w.length} days a week`);
function setKind(d, k, m) {
  if (k === 'ls') {
    if (!Array.isArray(d.lsBooks)) {
      // from a Bible selection: the Life-study books whose messages are on those books
      const want = new Set(d.scope === 'custom' ? d.books || [] : []);
      d.lsBooks = (m?.books || []).filter((b) => b.nums.length && want.has(m.rng?.[b.slug]?.[String(b.nums[0])]?.[0]?.[0])).map((b) => b.slug);
    }
    d.ls = 'only'; d.split = true;
    if (d.pace === 'perDay') d.perDay = Math.min(d.perDay, 2);
  } else {
    d.ls = k === 'both' ? 'paired' : 'none';
    if (k === 'both') d.split = true;
    if (!d.books?.length && d.scope !== 'custom') d.books = SCOPES[d.scope].books();
  }
}
async function renderEditor(list) {
  editorSubmit = null; // not ready until this form is drawn
  const d = pv.draft;
  const m = await lsMap();
  if (d.ls === 'only' && !Array.isArray(d.lsBooks)) setKind(d, 'ls', m); // an older Life-study plan: show it as picked messages
  d.ranges ||= {}; d.lsRanges ||= {};
  const isNew = !pv.id;
  const keep = list.scrollTop;
  const redraw = () => renderEditor(list);
  const kind = kindOf(d);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(backBtn(isNew ? 'Choose a plan' : 'Cancel', () => { pv = isNew ? { mode: 'pick', forGroup: pv.forGroup } : { mode: 'detail', id: pv.id }; ctx.rerenderPanel(); }));
  frag.append(top);

  // live summary: a hero card ("3–4 chapters a day"), with a start-to-finish track and the finish date
  const sum = h('div', 'pl-summary pe-hero', '<b>&nbsp;</b><span>&nbsp;</span>');
  const barSum = h('div', 'pe-bar-sum', '<b>&nbsp;</b><span>&nbsp;</span>');
  const wrap = h('div', 'pe-wrap' + (pv.seen ? '' : ' pe-in'));
  pv.seen = true;
  frag.append(sum, wrap);
  let sumN = 0;
  const empty = () => (kind === 'ls' ? !d.lsBooks?.length : !d.books?.length);
  const paintSum = async () => {
    const my = ++sumN;
    if (empty()) {
      const t = kind === 'ls' ? 'Pick one or more Life-study books below.' : 'Pick one or more books below.';
      sum.innerHTML = `<small>Your plan</small><b>Choose what to read</b><span>${t}</span>`;
      barSum.innerHTML = '<b>Choose what to read</b><span>Nothing picked yet</span>';
      return;
    }
    const pr = await previewPlan(d);
    if (my !== sumN) return;
    if (!pr.chapters && !pr.messages) {
      sum.innerHTML = '<small>Your plan</small><b>Nothing to read yet</b><span>Check the messages or chapters you chose.</span>';
      barSum.innerHTML = '<b>Nothing to read yet</b><span>Check what you chose</span>';
      return;
    }
    const what = kind === 'ls' ? plural(pr.messages, 'message') : `${plural(pr.chapters, 'chapter')}${pr.messages ? ` + ${plural(pr.messages, 'message')}` : ''}`;
    const dfmt = (x) => fmtDay(x, { month: 'short', day: 'numeric', ...(dateOf(x).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
    const fin = fmtDay(pr.end, { weekday: 'short', month: 'short', day: 'numeric', ...(dateOf(pr.end).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
    const pd = pr.perDay;
    const pace = cap1(paceText(d, pd));
    sum.innerHTML = `<small>Your plan</small><b>${esc(pace)}${pd.mins ? ` <em>· ${esc(fmtMins(pd.mins))}</em>` : ''}</b>`
      + `<div class="ps-chips"><u>${esc(scopeLabel(d))}</u><u>${esc(what)}</u><u>${esc(plural(pr.days, 'reading day'))} · ${esc(weekText(d.week))}</u></div>`
      + `<div class="ps-track"><s></s></div><div class="ps-dates"><span>${esc(dfmt(d.start))}</span><span>Finishes <strong>${esc(fin)}</strong></span></div>`;
    barSum.innerHTML = `<b>${esc(pace)}</b><span>Finishes ${esc(dfmt(pr.end))}</span>`;
  };

  // 1 · basics: name and kind
  const name = h('input', 'pf-input');
  name.value = d.name; name.maxLength = 60; name.placeholder = 'Plan name';
  name.oninput = () => { d.name = name.value; };
  wrap.append(stepCard(1, 'Basics', null, field('Name', null, name), field('Plan type', kind === 'both' ? 'Bible chapters with their Life-study' : null, seg([['bible', 'Bible'], ['ls', 'Life-study'], ['both', 'Both']], kind, (k) => { setKind(d, k, m); pv.what = true; redraw(); }, 'kind'))));

  // what to read (open when it needs a choice)
  const what = h('details', 'pf-more pf-what');
  what.open = !!pv.what || empty();
  what.addEventListener('toggle', () => { pv.what = what.open; });
  const whatSum = () => `<em class="pe-n">2</em><span>What to read</span><i>${esc(empty() ? 'Nothing chosen yet' : scopeLabel(d))}</i>`;
  what.append(h('summary', null, whatSum()));
  const changed = (books) => { if (books) { redraw(); return; } $('summary', what).innerHTML = whatSum(); paintSum(); };
  if (kind === 'ls') what.append(lsChooser(d, m, changed));
  else {
    what.append(field('Books', kind === 'both' ? 'Each chapter comes with the Life-study messages on it' : null, seg([['bible', 'Bible'], ['ot', 'OT'], ['nt', 'NT'], ['custom', 'Choose']], d.scope, (k) => {
      const prev = d.scope;
      d.scope = k;
      if (k !== 'custom') { d.books = SCOPES[k].books(); d.ranges = {}; }
      else if (d.scope !== prev) { d.books = []; d.ranges = {}; } // from a whole-Bible/OT/NT pick: start with none, so you just tap what you want
      redraw();
    }), d.scope === 'custom' ? bookChooser(d, changed) : null));
    if (d.scope === 'custom' && d.books?.length) what.append(chapterRanges(d, changed));
  }
  wrap.append(what);

  // 3 · pace
  const unitWord = kind === 'ls' ? 'message' : 'chapter';
  const paceKids = [seg([['by', 'Finish by'], ['perDay', 'Per day'], ['perWeek', 'Per week'], ['days', 'Finish in']], d.pace, (k) => {
    if (k === 'by' && d.pace !== 'by') { const pr = d.end > d.start ? d.end : addDays(d.start, 89); d.end = pr; }
    if (k === 'perWeek' && d.pace !== 'perWeek') d.perWeek = Math.max(1, Math.round((d.perDay || 1) * (d.week?.length || 7)));
    d.pace = k; redraw();
  })];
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
    // Life-study plans that split messages can go by halves: ½, 1, 1½ ...
    const steps = kind === 'ls' && d.split ? [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50];
    if (!steps.includes(d.perDay)) d.perDay = steps.reduce((a, b) => (Math.abs(b - d.perDay) < Math.abs(a - d.perDay) ? b : a));
    const word = () => `${unitWord}${d.perDay > 1 ? 's' : ''} a day${kind === 'both' ? ', each with its Life-study' : ''}`;
    const st = h('div', 'pf-stepper', `<button data-d="-1" aria-label="Less">−</button><b>${amount(d.perDay)}</b><button data-d="1" aria-label="More">+</button><span>${word()}</span>`);
    st.querySelectorAll('[data-d]').forEach((b) => {
      b.onclick = () => {
        const i = Math.max(0, Math.min(steps.length - 1, steps.indexOf(d.perDay) + +b.dataset.d));
        d.perDay = steps[i]; $('b', st).textContent = amount(d.perDay); $('span', st).textContent = word(); paintSum();
      };
    });
    paceKids.push(st);
  } else if (d.pace === 'perWeek') {
    const steps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 25, 28, 30, 35, 40, 50, 60, 70, 100];
    if (!steps.includes(d.perWeek)) d.perWeek = steps.reduce((a, b) => (Math.abs(b - d.perWeek) < Math.abs(a - d.perWeek) ? b : a));
    const word = () => `${unitWord}${d.perWeek > 1 ? 's' : ''} a week${kind === 'both' ? ', each with its Life-study' : ''}`;
    const st = h('div', 'pf-stepper', `<button data-d="-1" aria-label="Less">−</button><b>${d.perWeek}</b><button data-d="1" aria-label="More">+</button><span>${word()}</span>`);
    st.querySelectorAll('[data-d]').forEach((b) => {
      b.onclick = () => {
        const i = Math.max(0, Math.min(steps.length - 1, steps.indexOf(d.perWeek) + +b.dataset.d));
        d.perWeek = steps[i]; $('b', st).textContent = d.perWeek; $('span', st).textContent = word(); paintSum();
      };
    });
    paceKids.push(st);
  } else {
    const r = h('div', 'pf-row');
    for (const [lbl, n] of [['1 month', 1], ['3 months', 3], ['6 months', 6], ['1 year', 12]]) {
      const end = (() => { const x = dateOf(d.start); x.setMonth(x.getMonth() + n); x.setDate(x.getDate() - 1); return ymd(x); })();
      const b = h('button', 'chipbtn' + (d.end === end ? ' on' : ''), lbl);
      b.onclick = () => { d.end = end; redraw(); };
      r.append(b);
    }
    const ed = h('input', 'pf-date'); ed.type = 'date'; ed.value = d.end; ed.min = d.start;
    ed.onchange = () => { if (ed.value && ed.value >= d.start) { d.end = ed.value; redraw(); } };
    r.append(ed);
    paceKids.push(r);
  }
  const paceField = (d.pace === 'perDay' ? 'Read ahead to finish sooner' : d.pace === 'perWeek' ? 'Shared across your reading days each week · read ahead to finish sooner' : 'Adjusts if you read ahead or miss a day');
  const paceCard = stepCard(3, 'Pace', paceField, ...paceKids);

  if (kind !== 'bible') {
    const sp = h('div', 'set-row pf-toggle solo', `<div><b>Even daily portions</b><span>Split long messages at their own section headings, so each day is about the same length</span></div><button class="toggle${d.split ? ' on' : ''}" aria-label="Even daily portions"></button>`);
    $('.toggle', sp).onclick = () => { d.split = !d.split; redraw(); };
    paceCard.append(sp);
  }
  wrap.append(paceCard);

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
  wrap.append(stepCard(4, 'Start', null, startRow));

  // more options
  const more = h('details', 'pf-more');
  more.open = !!pv.more;
  more.addEventListener('toggle', () => { pv.more = more.open; });
  const moreSum = () => `<span>More options</span><i>${esc(cap1(weekText(d.week)))}</i>`;
  more.append(h('summary', null, moreSum()));

  const wk = h('div', 'pf-week');
  WEEK.forEach((l, i) => {
    const b = h('button', d.week.includes(i) ? 'on' : '', l);
    b.setAttribute('aria-label', WEEK_LONG[i]);
    b.onclick = () => {
      const on = d.week.includes(i);
      if (on && d.week.length === 1) return;
      d.week = on ? d.week.filter((x) => x !== i) : [...d.week, i].sort();
      b.classList.toggle('on', !on);
      $('summary', more).innerHTML = moreSum();
      paintSum();
    };
    wk.append(b);
  });
  more.append(field('Reading days', cap1(weekText(d.week)), wk));

  const hasBoth = kind !== 'ls' && (d.books || []).some((id) => getBook(id)?.t === 'OT') && (d.books || []).some((id) => getBook(id)?.t === 'NT');
  if (kind !== 'ls') {
    const opts = [['canonical', 'Bible order']];
    if (hasBoth) opts.push(['parallel', 'OT & NT together']);
    opts.push(['chrono', 'Chronological']);
    if (!opts.some(([k]) => k === d.order)) d.order = 'canonical';
    const sub = { canonical: 'From the first book to the last', parallel: 'Some Old and some New Testament each day', chrono: 'Whole books, in the order each was written' };
    more.append(field('Order', sub[d.order] || sub.canonical, seg(opts, d.order, (k) => { d.order = k; redraw(); })));
  }


  const cp = h('div', 'set-row pf-toggle', `<div><b>Count earlier reading</b><span>Readings marked before this plan was made count as done</span></div><button class="toggle${d.countPrior ? ' on' : ''}" aria-label="Count earlier reading"></button>`);
  $('.toggle', cp).onclick = (e) => { d.countPrior = !d.countPrior; e.currentTarget.classList.toggle('on', d.countPrior); };
  more.append(cp);
  wrap.append(more);

  const acts = h('div', 'pe-bar');
  const save = h('button', 'pill solid pe-save', isNew ? 'Start plan' : 'Save changes');
  save.onclick = async () => {
    if (editorBusy) return; // one tap (on this or the header Done) makes one plan
    editorBusy = true;
    try { await submit(); } finally { editorBusy = false; }
  };
  editorSubmit = () => save.onclick();
  const submit = async () => {
    if (empty()) { ctx.toast(kind === 'ls' ? 'Choose at least one Life-study book' : 'Choose at least one book'); what.open = true; return; }
    const pr = await previewPlan(d);
    if (!pr.chapters && !pr.messages) { ctx.toast('Nothing to read in that selection'); what.open = true; return; }
    d.name = (d.name || '').trim() || (kind === 'ls' ? 'Life-study plan' : 'My reading plan');
    if (d.pace === 'days') d.end = addDays(d.start, d.days - 1);
    if (kind !== 'ls') d.lsBooks = d.ls === 'only' ? d.lsBooks : null;
    // books left with nothing picked drop out of the plan
    const noneB = (d.books || []).filter((id) => noneRanges(d.ranges?.[id]));
    if (noneB.length) { d.books = d.books.filter((id) => !noneB.includes(id)); noneB.forEach((id) => delete d.ranges[id]); if (!d.books.length) d.scope = 'custom'; }
    if (Array.isArray(d.lsBooks)) { const nl = d.lsBooks.filter((s) => noneRanges(d.lsRanges?.[s])); d.lsBooks = d.lsBooks.filter((s) => !nl.includes(s)); nl.forEach((s) => delete d.lsRanges[s]); }
    const fg = isNew && pv.forGroup;
    const p = savePlan(d);
    if (p.group) updateGroupPlan(p.group, p); // a group's plan is changed for everyone in it
    pv = fg ? { mode: 'list' } : { mode: 'detail', id: p.id };
    if (fg) ctx.backToGroup(p.id); else ctx.rerenderPanel();
    ctx.toast(fg ? 'Plan made. Now create the group.' : isNew ? 'Plan started' : 'Plan saved');
    ctx.onPlansChanged?.();
  };
  acts.append(barSum, save);
  if (!isNew) {
    const del = h('button', 'pf-delete', 'Delete this plan');
    del.onclick = () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Tap again to delete (your reading stays in the tracker)'; del.classList.add('warn'); return; }
      const gp = getPlan(pv.id); if (gp?.group) leaveGroup(gp.group); deletePlan(pv.id); pv = { mode: 'list' }; ctx.rerenderPanel(); ctx.toast('Plan deleted'); ctx.onPlansChanged?.();
    };
    wrap.append(del);
  }
  frag.append(acts);
  list.replaceChildren(frag);
  list.scrollTop = keep;
  paintSum();
}
function bookChooser(d, changed) {
  const box = h('div', 'pf-books');
  const set = new Set(d.books || []);
  const commit = () => {
    d.books = getBooks().map((b) => b.id).filter((id) => set.has(id));
    for (const id of Object.keys(d.ranges || {})) if (!set.has(id)) delete d.ranges[id];
    changed(true);
  };
  for (const sec of SECTIONS) {
    const g = h('div', 'pfb-sec');
    g.style.setProperty('--sec', sec.color);
    const head = h('button', 'pfb-head', `<i></i>${esc(sec.name)}<small></small>`);
    const chips = h('div', 'pfb-chips');
    const paint = () => { head.classList.toggle('on', sec.books.every((b) => set.has(b))); $('small', head).textContent = sec.books.every((b) => set.has(b)) ? 'Clear all' : `${sec.books.filter((b) => set.has(b)).length}/${sec.books.length} · Select all`; };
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
// One collapsible row per chosen book: tap circles (like the Tracker) to pick chapters or messages.
// Stored as ranges: null = all, [[-1,-1]] = none picked yet (dropped when the plan is saved).
const secColor = (id) => SECTIONS.find((x) => x.books.includes(id))?.color;
function pickRow(key, name, nums, unit, color, get, set) {
  const row = h('div', 'pfr-row pfc-row');
  if (color) row.style.setProperty('--sec', color);
  const max = nums.length;
  const units = (k) => `${unit}${k === 1 ? '' : 's'}`;
  const chosen = () => { const rs = get(); return noneRanges(rs) ? new Set() : new Set(nums.filter((n) => inRanges(rs, n))); };
  const head = h('button', 'pfc-head', `<b>${esc(name)}</b><span></span><i class="pfc-chev"></i>`);
  head.setAttribute('aria-expanded', 'false');
  const body = h('div', 'pfc-body');
  const paintHead = () => {
    const k = chosen().size;
    $('span', head).textContent = k === max ? `All ${max} ${units(max)}` : k ? `${k} of ${max} ${units(max)}` : `None chosen`;
    row.classList.toggle('some', k < max);
    row.classList.toggle('none', !k);
  };
  const store = (on) => {
    const list = nums.filter((n) => on.has(n));
    if (list.length === max) set(null);
    else if (!list.length) set([[-1, -1]]);
    else {
      const r = [];
      for (const x of list) { const l = r[r.length - 1]; if (l && x === l[1] + 1) l[1] = x; else r.push([x, x]); }
      set(r);
    }
    paintHead();
  };
  const readGrid = () => { const on = new Set(); body.querySelectorAll('.trk-c.done').forEach((c) => on.add(+c.dataset.n)); return on; };
  const build = () => {
    if (body.childElementCount) return;
    const on = chosen();
    const tools = h('div', 'pfc-tools', `<button data-a="all">All</button><button data-a="none">None</button><span>Tap, or hold and slide</span>`);
    const grid = h('div', 'trk-grid pfc-grid');
    for (const n of nums) {
      const c = h('button', 'trk-c' + (on.has(n) ? ' done' : ''), String(n));
      c.dataset.n = n;
      c.setAttribute('aria-label', `${unit} ${n}`);
      grid.append(c);
    }
    tools.querySelectorAll('[data-a]').forEach((b) => {
      b.onclick = () => { const all = b.dataset.a === 'all'; grid.querySelectorAll('.trk-c').forEach((c) => c.classList.toggle('done', all)); store(readGrid()); };
    });
    // tap toggles one; hold (about a quarter second) then slide paints several the same way
    let drag = null, timer = null, sx = 0, sy = 0, eat = false;
    const paint = (c) => { if (c && grid.contains(c) && c.classList.contains('done') !== drag) c.classList.toggle('done', drag); };
    grid.addEventListener('touchstart', (e) => {
      const c = e.target.closest('.trk-c');
      if (!c || e.touches.length > 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      clearTimeout(timer);
      timer = setTimeout(() => { drag = !c.classList.contains('done'); navigator.vibrate?.(8); paint(c); store(readGrid()); }, 260);
    }, { passive: true });
    grid.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (drag === null) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 8) clearTimeout(timer); return; }
      e.preventDefault();
      paint(document.elementFromPoint(t.clientX, t.clientY)?.closest?.('.trk-c'));
    }, { passive: false });
    const end = () => {
      clearTimeout(timer);
      if (drag !== null) { drag = null; eat = true; setTimeout(() => { eat = false; }, 450); store(readGrid()); }
    };
    grid.addEventListener('touchend', end);
    grid.addEventListener('touchcancel', end);
    grid.addEventListener('contextmenu', (e) => e.preventDefault());
    grid.addEventListener('click', (e) => {
      const c = e.target.closest('.trk-c');
      if (!c) return;
      if (eat) { eat = false; return; }
      c.classList.toggle('done');
      store(readGrid());
    });
    body.append(tools, grid);
  };
  const setOpen = (o) => {
    if (o) build();
    row.classList.toggle('open', o);
    head.setAttribute('aria-expanded', String(o));
    pv.rows ||= {};
    if (o) pv.rows[key] = true; else delete pv.rows[key];
  };
  head.onclick = () => setOpen(!row.classList.contains('open'));
  paintHead();
  row.append(head, body);
  if (pv.rows?.[key]) setOpen(true);
  return row;
}
// A collapsible section inside "What to read" (Chapters, Messages); remembers open/closed while editing.
function pickSection(key, title, note, custom) {
  const f = h('details', 'pfr');
  pv.secs ||= {};
  f.open = pv.secs[key] ?? custom;
  f.addEventListener('toggle', () => { pv.secs[key] = f.open; });
  const sm = h('summary', null, `<span>${esc(title)}</span><i></i>`);
  f.append(sm);
  f.setNote = (t) => { $('i', sm).textContent = t; };
  f.setNote(note);
  return f;
}
function chapterRanges(d, changed) {
  const note = () => {
    const ids = Object.keys(d.ranges || {}).filter((id) => d.books.includes(id));
    return ids.length ? `Some chosen in ${plural(ids.length, 'book')}` : 'All chapters';
  };
  const f = pickSection('ch', 'Only some chapters?', note(), Object.keys(d.ranges || {}).length > 0);
  for (const id of d.books) {
    const b = getBook(id);
    const nums = Array.from({ length: b.chapters }, (_, i) => i + 1);
    f.append(pickRow('c:' + id, b.name, nums, 'chapter', secColor(id), () => d.ranges[id], (r) => { if (r) d.ranges[id] = r; else delete d.ranges[id]; f.setNote(note()); changed(); }));
  }
  return f;
}
function lsChooser(d, m, changed) {
  const box = h('div', 'pf-ls');
  if (!m) { box.append(h('div', 'pf-note', 'The Life-study library could not be loaded. Check your connection and try again.')); return box; }
  const books = m.books.filter((b) => b.nums.some((n) => n > 0 || b.titles?.[n]));
  const set = new Set(d.lsBooks || []);
  const rows = h('div', 'pf-msgs');
  const commit = () => {
    d.lsBooks = books.map((b) => b.slug).filter((s) => set.has(s));
    for (const s of Object.keys(d.lsRanges)) if (!set.has(s)) delete d.lsRanges[s];
    paintRows(); changed();
  };
  const ix = (slug) => m.books.findIndex((b) => b.slug === slug);
  const trackOf = (b) => (ix(b.slug) >= ix('matthew') && ix(b.slug) <= ix('revelation') ? 'NT' : 'OT');
  for (const t of ['OT', 'NT']) {
    const g = h('div', 'pfb-sec');
    g.style.setProperty('--sec', 'var(--gold)');
    const list = books.filter((b) => trackOf(b) === t);
    const head = h('button', 'pfb-head', `<i></i>${t === 'OT' ? 'Old Testament' : 'New Testament'}<small></small>`);
    const chips = h('div', 'pfb-chips');
    const paint = () => { head.classList.toggle('on', list.every((b) => set.has(b.slug))); $('small', head).textContent = list.every((b) => set.has(b.slug)) ? 'Clear all' : `${list.filter((b) => set.has(b.slug)).length}/${list.length} · Select all`; };
    for (const b of list) {
      const c = h('button', set.has(b.slug) ? 'on' : '', `${esc(lsShort(b.title))}<small>${b.nums.length}</small>`);
      c.onclick = () => { set.has(b.slug) ? set.delete(b.slug) : set.add(b.slug); c.classList.toggle('on', set.has(b.slug)); paint(); commit(); };
      chips.append(c);
    }
    head.onclick = () => {
      const all = list.every((b) => set.has(b.slug));
      list.forEach((b) => (all ? set.delete(b.slug) : set.add(b.slug)));
      chips.querySelectorAll('button').forEach((c, i) => c.classList.toggle('on', set.has(list[i].slug)));
      paint(); commit();
    };
    paint();
    g.append(head, chips);
    box.append(g);
  }
  function paintRows() {
    rows.replaceChildren();
    const chosen = books.filter((b) => set.has(b.slug));
    if (!chosen.length) return;
    const note = () => {
      const n = chosen.filter((b) => d.lsRanges[b.slug]).length;
      return n ? `Some chosen in ${plural(n, 'book')}` : 'All messages';
    };
    const sec = pickSection('msg', 'Messages', note(), chosen.some((b) => d.lsRanges[b.slug]));
    for (const b of chosen) {
      const fid = m.rng?.[b.slug]?.[String(b.nums[0])]?.[0]?.[0];
      sec.append(pickRow('m:' + b.slug, lsShort(b.title), b.nums, 'message', (fid && secColor(fid)) || 'var(--gold)', () => d.lsRanges[b.slug], (r) => {
        if (r) d.lsRanges[b.slug] = r; else delete d.lsRanges[b.slug];
        sec.setNote(note());
        changed();
      }));
    }
    rows.append(sec);
  }
  paintRows();
  box.append(rows);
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
// For the reader: the next unread reading in today's plans (or a plan's first day) after this chapter or message.
const sameUnit = (u, x) => (x.t === 'c' ? (u.t === 'c' || u.t === 'v') && u.book === x.book && u.ch === x.ch : u.t !== 'c' && u.t !== 'v' && u.slug === x.slug && u.n === x.n);
export async function nextInPlan(book, ch, ls) {
  const x = ls ? { t: 'm', slug: ls.slug, n: ls.n } : { t: 'c', book, ch };
  for (const p of plansList()) {
    const s = await planStatus(p);
    if (s.finished) continue;
    const us = s.notStarted ? (s.schedule.find((d) => d.units.length)?.units || []) : [...s.catchUp, ...(s.today?.units || [])];
    const i = us.findIndex((u) => sameUnit(u, x));
    if (i < 0) continue;
    const nx = us.slice(i + 1).find((u) => !unitDone(p, u) && !sameUnit(u, x)) || us.find((u) => !unitDone(p, u) && !sameUnit(u, x));
    const thisDone = unitDone(p, us[i]);
    return { plan: p, next: nx || null, thisDone, inPlan: true, unit: us[i] };
  }
  return null;
}
export const unitText = (u) => (u.t === 'c' ? `${getBook(u.book).name} ${u.ch}` : u.t === 'v' ? verseLabel(u) : `Life-study of ${lsShort(u.lsTitle)} · Message ${u.n}${u.t === 'p' ? ` · ${partLabel(u)}` : ''}`);
export { openUnit };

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
  ['bright', 'Bright', 'linear-gradient(135deg,#58cc02 0 34%,#ffc800 34% 67%,#1cb0f6 67%)', '#fff'],
  ['bright-dark', 'Bright Dark', 'linear-gradient(90deg,#58cc02 0 34%,#ffc800 34% 67%,#1cb0f6 67%) bottom / 100% 9px no-repeat, #131f24', '#f1f7fb'],
];
export const FONTS = [
  ['garamond', 'Garamond', "'EB Garamond', Georgia, serif"],
  ['literata', 'Literata', "'Literata', Georgia, serif"],
  ['newyork', 'New York', "ui-serif, 'New York', Georgia, serif"],
  ['sans', 'Sans', "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif"],
];
export const SPACING = [['1.45', 'Snug'], ['1.62', 'Cozy'], ['1.8', 'Airy'], ['2', 'Open']];
export const MARGINS = [['narrow', 'Narrow'], ['medium', 'Medium'], ['wide', 'Wide']];

// Notifications: a master switch, a weekly reminder schedule, then each other kind on its own toggle.
const WD = [['Mon', 'M', 1], ['Tue', 'T', 2], ['Wed', 'W', 3], ['Thu', 'T', 4], ['Fri', 'F', 5], ['Sat', 'S', 6], ['Sun', 'S', 0]]; // [name, letter, JS weekday]
function notifySettings(body) {
  const g = h('div', 'set-group'); g.append(h('div', 'set-gt', 'Notifications'));
  const c = h('div', 'set-card'); g.append(c);
  const sup = pushSupport();
  if (sup !== 'ok') {
    c.append(row('Notifications', sup === 'ios-install' ? 'Add the app to your Home Screen (Share › Add to Home Screen), then open it from there.' : 'This browser can’t receive notifications.', null));
    return g;
  }
  const P = pushPrefs();
  const msg = h('div', 'set-note', '');
  const fail = (m) => { msg.textContent = m; msg.hidden = !m; };
  fail(pushDenied() ? 'Notifications are blocked. Allow them in iPhone Settings › Notifications › Bible.' : '');
  const min2t = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const t2min = (t) => { const [a2, b2] = (t || '08:00').split(':').map(Number); return Math.max(180, a2 * 60 + b2); }; // the app's day begins at 3 AM
  const sub = h('div', 'set-subs');
  const toggle = (label, sup2, on, onTap) => {
    const r = row(label, sup2, null); r.classList.add('tap');
    const b = h('button', 'toggle' + (on ? ' on' : '')); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label); b.setAttribute('aria-checked', on);
    r.onclick = async () => { b.disabled = true; const v = !b.classList.contains('on'); const m = await onTap(v); b.disabled = false; if (m) { fail(m); return; } fail(''); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); };
    r.append(b); return r;
  };
  const flag = (k) => async (v) => enablePush({ [k]: v });
  const rt = h('input', 'set-time'); rt.type = 'time'; rt.value = min2t(P.riskMin ?? 1230);
  const riskRow = row('Alert time', 'Your phone’s local time', rt);
  riskRow.classList.toggle('off', !P.risk);
  rt.onchange = async () => { const m = t2min(rt.value); rt.value = min2t(m); fail(await enablePush({ riskMin: m })); };

  // ---- weekly reminder schedule: D[weekday 0=Sun..6] = minutes after midnight | null ----
  const D = (P.days || Array(7).fill(null)).slice();
  let lastT = D.find((x) => x != null) ?? 480;
  const sch = h('div', 'sch');
  const commit = async () => { fail(await enablePush({ days: D.slice() })); };
  const paint = () => {
    sch.replaceChildren();
    const pre = h('div', 'sch-pre');
    const preset = (label, set) => {
      const on = JSON.stringify(D.map((x) => x != null)) === JSON.stringify([0, 1, 2, 3, 4, 5, 6].map((d) => set.includes(d)));
      const b = h('button', 'sch-p' + (on ? ' on' : ''), label);
      b.onclick = () => { for (let d = 0; d < 7; d++) D[d] = set.includes(d) ? (D[d] ?? lastT) : null; paint(); commit(); };
      pre.append(b);
    };
    preset('Every day', [0, 1, 2, 3, 4, 5, 6]); preset('Weekdays', [1, 2, 3, 4, 5]); preset('Weekends', [0, 6]); preset('Off', []);
    const chips = h('div', 'sch-days');
    for (const [name, letter, d] of WD) {
      const b = h('button', 'sch-d' + (D[d] != null ? ' on' : ''), letter); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', D[d] != null);
      b.onclick = () => { D[d] = D[d] != null ? null : lastT; paint(); commit(); };
      chips.append(b);
    }
    sch.append(pre, chips);
    const list = h('div', 'sch-list');
    for (const [name, , d] of WD) {
      if (D[d] == null) continue;
      const t = h('input', 'set-time'); t.type = 'time'; t.value = min2t(D[d]);
      t.onchange = () => { D[d] = t2min(t.value); t.value = min2t(D[d]); lastT = D[d]; commit(); };
      const r = h('div', 'sch-row'); r.append(h('span', 'sch-n', name), t); list.append(r);
    }
    if (!list.children.length) list.append(h('div', 'sch-none', 'No reminders'));
    sch.append(list);
  };
  paint();
  sub.append(
    h('div', 'sch-t', 'Reading reminder'),
    sch,
    toggle('Streak alert', 'A heads-up if your streak is at risk', !!P.risk, async (v) => { const m = await flag('risk')(v); if (!m) riskRow.classList.toggle('off', !v); return m; }),
    riskRow,
    toggle('Verse of the day', 'The verse, with “tap to open”, at 3 AM', !!P.votd, flag('votd')),
    toggle('Nudges and congratulations', 'When a friend or group member nudges or congratulates you', !!P.nudges, flag('nudges')),
    toggle('Last one to read', 'When everyone in your group has read but you', !!P.last, flag('last')),
    toggle('When others read', 'Friends and group members who read today', !!P.friends, flag('friends')));
  sub.classList.toggle('off', !P.on);
  c.append(toggle('Notifications', 'Turn all on or off', !!P.on, async (v) => {
    if (!v) { await disablePush(); D.fill(null); paint(); riskRow.classList.add('off'); sub.classList.add('off'); sub.querySelectorAll('.toggle').forEach((t) => { t.classList.remove('on'); t.setAttribute('aria-checked', false); }); return ''; }
    D.fill(lastT); const m = await enablePush({ days: D.slice(), risk: true, votd: true, friends: true, nudges: true, last: true });
    if (m) { D.fill(null); return m; }
    paint(); riskRow.classList.remove('off'); sub.classList.remove('off');
    sub.querySelectorAll('.toggle').forEach((t) => { t.classList.add('on'); t.setAttribute('aria-checked', true); });
    return '';
  }), sub);
  const tr = row('Send a test notification', 'Pushes to this phone right now', null); tr.classList.add('tap');
  tr.onclick = async () => { fail('Sending…'); fail(await testPush()); };
  c.append(tr, msg);
  return g;
}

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
  const tsv = () => Math.round((S.ts || 1) * 100);
  const tsz = h('div', 'set-slider', `<span class="ss-a sm">A</span><input type="range" min="80" max="150" step="5" value="${tsv()}" aria-label="App text size"><span class="ss-a lg">A</span><output>${tsv()}%</output>`);
  const trng = $('input', tsz);
  const tfill = () => trng.style.setProperty('--p', ((trng.value - 80) / 70) * 100 + '%');
  tfill();
  trng.oninput = () => { S.ts = +trng.value / 100; $('output', tsz).textContent = trng.value + '%'; tfill(); apply(); };
  frag.append(group('Text',
    row('Font', null, fonts, true),
    row('Size', 'Bible and Life-study text', size, true),
    row('App text size', 'Menus, notes, chat, plans, pop-ups', tsz, true),
    row('Line spacing', null, spacing, true),
    row('Margins', null, margins, true),
    row('Alignment', null, align, true)));

  // reading
  const tog = (k, label, sub, on, rerender) => {
    const r = row(label, sub, null);
    const b = h('button', 'toggle' + (on ? ' on' : ''));
    b.setAttribute('aria-label', label); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on);
    r.onclick = () => {
      S[k] = k === 'fn' || k === 'votd' || k === 'outline' || k === 'tapOrig' ? S[k] === false : !S[k];
      const v = k === 'fn' || k === 'votd' || k === 'outline' || k === 'tapOrig' ? S[k] !== false : !!S[k];
      b.classList.toggle('on', v); b.setAttribute('aria-checked', v);
      apply(); if (rerender) ctx.rerenderReader();
      if (k === 'tapOrig') hintRow.classList.toggle('off', !v);
    };
    r.classList.add('tap');
    r.append(b);
    return r;
  };
  const hintRow = tog('hints', 'Underline tappable words', 'A faint line under words with Greek or Hebrew', !!S.hints);
  hintRow.classList.toggle('off', S.tapOrig === false);
  frag.append(group('While reading',
    tog('outline', 'Outline headings', 'The book outline (I. A. 1. a.) between the verses', S.outline !== false, true),
    tog('fn', 'Footnotes & cross references', 'Small letters in the text; tap one to open it', S.fn !== false, true),
    hintRow,
    tog('tapOrig', 'Tap to see Greek & Hebrew equivalent', 'Tap a word or verse to open the interlinear', S.tapOrig !== false),
    tog('inline', 'Greek & Hebrew under each verse', 'The original text beneath the English', !!S.inline, true),
    tog('votd', 'Verse of the day', 'A gentle card when you open the app', S.votd !== false)));

  frag.append(notifySettings(body));
  frag.append(chatSettings());

  // offline
  const off = row('Offline reading', 'Checking…', null);
  off.classList.add('tap', 'nav');
  off.append(h('span', 'chev', I.chev));
  off.onclick = () => { setView = 'offline'; renderSettings(body); body.scrollTop = 0; };
  offlineSummary().then((t) => { $('.sr-sub', off).textContent = t; });
  frag.append(group('Offline', off));

  // data
  const data = h('div', 'set-data', `<p>Save or upload a backup of your device’s highlights, notes, topics, prayers, plans, bookmarks, Together, streaks, settings, and reading tracker</p><div class="sd-btns"><button class="pill" data-x="export">Save</button><button class="pill" data-x="import">Upload</button></div><input type="file" accept=".json,application/json" hidden>`);
  $('[data-x="export"]', data).onclick = async () => {
    const file = new File([exportAll()], `bible-backup-${ymd()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Bible backup' }); } catch {} return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  };
  const fileIn = $('input', data);
  $('[data-x="import"]', data).onclick = () => fileIn.click();
  // Upload asks first: it replaces everything on this phone. Undo puts back what was here before.
  fileIn.onchange = async (e) => {
    const f = e.target.files[0]; fileIn.value = ''; if (!f) return;
    let text = '', d = null;
    try { text = await f.text(); d = JSON.parse(text); } catch {}
    if (!d || d.app !== 'holy-bible') { ctx.toast('That is not a backup file from this app'); return; }
    $('.sd-confirm', data)?.remove();
    const when = d.exported ? new Date(d.exported).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const box = h('div', 'sd-confirm', `<p>Replace everything on this phone with the backup${when ? ` from <b>${esc(when)}</b>` : ''}? Your highlights, notes, topics, prayers, plans, reading tracker, bookmarks, Together groups and settings here will be swapped for the ones in the file.</p><div class="sd-btns"><button class="pill solid" data-x="yes">Replace</button><button class="pill" data-x="no">Cancel</button></div>`);
    $('[data-x="no"]', box).onclick = () => box.remove();
    $('[data-x="yes"]', box).onclick = () => {
      const before = exportAll();
      try { importAll(text); } catch { ctx.toast('That is not a backup file from this app'); return; }
      box.remove();
      ctx.rerenderReader();
      ctx.toast('Backup restored', { label: 'Undo', fn: () => { importAll(before); ctx.rerenderReader(); ctx.toast('Your data is back as it was'); } });
    };
    data.append(box);
  };
  frag.append(group('Your data', data));

  const verEl = h('div', 'set-version', `<span>Version</span><b>${esc(VERSION)}</b>`);
  { // hold the version line to open the private study-themes sheet
    let t = 0;
    const stop = () => clearTimeout(t);
    verEl.addEventListener('pointerdown', () => { stop(); t = setTimeout(() => openThemeSheet(ctx.toast), 800); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => verEl.addEventListener(ev, stop));
    verEl.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  frag.append(verEl);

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
const pct = () => (sync.totalBytes ? Math.min(99, Math.floor((sync.bytes / sync.totalBytes) * 100)) : 0);
async function offlineSummary() {
  try {
    if (sync.phase === 'running') return `Saving for offline in the background · ${pct()}%`;
    if (sync.phase === 'paused' && sync.total) return `${sync.why} · ${pct()}% saved`;
    const [shell, st] = await Promise.all([appShell(), checkAll()]);
    if (!st) return 'Not available until the app is installed';
    if (!shell.ok) return 'App not saved for offline yet';
    const left = GROUPS.reduce((a, [k]) => a + st[k].missingBytes, 0);
    if (!left) return 'Everything is on this phone';
    return `Saving automatically · ${mb(left)} to go`;
  } catch { return 'Tap to check'; }
}
let offUnsub = null;
async function renderOffline(body) {
  offUnsub?.();
  const frag = document.createDocumentFragment();
  frag.append(backBtn('Settings', () => { offUnsub?.(); offUnsub = null; setView = 'main'; renderSettings(body); }));
  frag.append(h('div', 'off-hero', `${I.cloud}<b>Offline reading</b><span>The Bible, notes, Greek and Hebrew, and Life-study save to this phone automatically in the background, so everything opens without a connection.</span>`));
  const status = h('div', 'off-status');
  frag.append(status);
  const listEl = h('div', 'set-card off-list');
  const shellRow = h('div', 'off-row', '<i class="st"></i><div><b>App</b><span>Checking…</span></div>');
  listEl.append(shellRow);
  const rows = {};
  for (const [k, n, sub] of GROUPS) {
    rows[k] = h('div', 'off-row', `<i class="st"></i><div><b>${esc(n)}</b><span>${esc(sub)}</span><div class="off-bar"><i></i></div></div>`);
    listEl.append(rows[k]);
  }
  frag.append(listEl);
  const now = h('button', 'pill solid wide off-all', 'Download now');
  now.hidden = true;
  now.onclick = () => { startSync({ force: true }); ctx.toast('Downloading everything that’s missing'); };
  frag.append(now);
  const store = h('div', 'off-store');
  frag.append(store);
  body.replaceChildren(frag);

  let st = null, seq = 0;
  const paintStatus = () => {
    const p = sync.phase;
    status.className = 'off-status ' + p;
    status.innerHTML = p === 'running' ? `<i class="spin"></i><span>Saving in the background · ${sync.done.toLocaleString()} of ${sync.total.toLocaleString()} files (${pct()}%). Keep reading, it won’t get in the way.</span>`
      : p === 'paused' ? `<i></i><span>${esc(sync.why)}. It picks up again on its own.</span>`
      : p === 'error' ? `<i></i><span>${esc(sync.why)}</span>`
      : p === 'waiting' ? '<i class="spin"></i><span>Getting ready to save for offline…</span>'
      : '';
    now.hidden = !st || p === 'running' || p === 'waiting' || !GROUPS.some(([k]) => st[k].missing.length);
    if (!now.hidden) now.textContent = `Download now · ${mb(GROUPS.reduce((a, [k]) => a + st[k].missingBytes, 0))}`;
  };
  const paint = async () => {
    const my = ++seq;
    {
      const [shell, fresh] = await Promise.all([appShell(), checkAll()]);
      if (my !== seq) return; // a newer check is on its way
      st = fresh;
      shellRow.classList.toggle('ok', shell.ok);
      shellRow.classList.toggle('bad', !shell.ok);
      $('span', shellRow).textContent = shell.ok ? 'Saved · opens without a connection' : shell.why || (shell.ctl ? 'Still saving… open the app again in a minute' : 'Add to Home Screen and open it once while online');
      if (!st) { for (const k in rows) $('span', rows[k]).textContent = 'Can’t check here'; paintStatus(); return; }
      if (!GROUPS.some(([k]) => st[k].missing.length)) { status.className = 'off-status done'; }
      for (const [k, , sub] of GROUPS) {
        const r = rows[k], s = st[k];
        const have = s.files.length - s.missing.length;
        r.classList.toggle('ok', !s.missing.length);
        r.classList.toggle('part', !!s.missing.length && have > 0);
        r.classList.toggle('bad', !!s.missing.length && !have);
        r.classList.toggle('busy', !!s.missing.length && sync.phase === 'running' && sync.group === k);
        $('span', r).textContent = !s.missing.length ? `${sub} · ${mb(s.bytes)} saved` : `${have.toLocaleString()} of ${s.files.length.toLocaleString()} files · ${mb(s.missingBytes)} to go`;
        $('.off-bar i', r).style.width = (have / s.files.length) * 100 + '%';
      }
      paintStatus();
      const est = await navigator.storage?.estimate?.().catch(() => null);
      const persisted = await navigator.storage?.persisted?.().catch(() => false);
      store.innerHTML = `${est ? `<p>Using ${mb(est.usage || 0)} on this device.</p>` : ''}<p>${persisted ? 'Your saved data is protected from automatic clean-up.' : 'The browser may clear saved files if storage runs low. Opening the app from the Home Screen helps keep them.'}</p>`;
    }
  };
  // Live progress while the screen is open (re-check the cache at most every ~1.5 s).
  let last = 0, t = 0;
  offUnsub = onSync(() => {
    if (!body.isConnected || !body.contains(status)) { offUnsub?.(); offUnsub = null; return; }
    paintStatus();
    const wait = 1500 - (Date.now() - last);
    clearTimeout(t);
    t = setTimeout(() => { last = Date.now(); paint(); }, Math.max(0, wait));
  });
  paintStatus();
  await paint();
  if (sync.phase === 'idle' || sync.phase === 'error' || (sync.phase === 'done' && GROUPS.some(([k]) => st?.[k].missing.length))) startSync();
}
