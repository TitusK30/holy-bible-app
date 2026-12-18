// The Together page: reading groups that follow one shared plan. See together.js for what is shared.
import {
  connected, me, setMe, groupsList, getGroup, createGroup, previewGroup, joinGroup, leaveGroup, sendNudge,
  nudgesForMe, refresh, watch, onTogether, syncState, myMarks, cleanCode, validCode, fmtCode, COLORS, kick,
  friendsList, getFriend, friendOther, friendMe, friendStreak, friendNudgesForMe, inviteFriend, previewFriend, acceptFriend,
  removeFriend, sendFriendNudge, refreshFriend, watchFriend, sharingReads, setSharingReads, readsByDay, readLabels,
  newFriendCode, friendCodeCopied, dropUnusedFriendCode,
  isFriendId, friendRequested, requestFriend,
  renameCircle,
  inviteFriendsTo, invitedFriends, invitationsForMe, dismissInvitation,
  getReactions, sendReaction, REACTIONS,
  circlesList, getCircle, circleMe, circleOthers, circleStreak, createCircle, previewCircle, joinCircle, leaveCircle, refreshCircle, watchCircle,
  milestones, cardsForMe, sendCard, dismissCard,
  challengesList, getChallenge, challengeMe, challengeStatus, challengeTitle, createChallenge, joinChallenge, leaveChallenge, refreshChallenge, watchChallenge,
} from './together.js';
import { getBooks, getBook } from './data.js';
import { swipeCard } from './views.js';
import { plansList, getPlan, savePlan, deletePlan, planLayout, scopeLabel, ymd, fmtDay, dayDiff, addDays } from './plans.js';
import { FLAME, flameSvg, streakToday } from './streak.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  people: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><circle cx="16.6" cy="9.3" r="2.6"/><path d="M15.4 13.9c2.6-.2 4.5 1.5 5.1 4.6"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11v8.5h12V11"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.5 3.8 3.8 0 0 1 17.5 18z"/></svg>',
};
const SHARED_NOTE = 'Anyone with the invite code can see this group’s names, colors, streaks, and which days each person read. Notes, highlights, prayers, and anything you write are never shared.';

let ctx;
let tv = { mode: 'home' }; // home | create | join {code, found} | group {code}
let stopWatch = null;
export function initTogether(c) { ctx = c; onTogether(() => { if (ctx.isOpen() && !togetherEditing()) ctx.rerender(); }); }
export const resetTogetherView = () => { if (tv.mode !== 'create' && tv.mode !== 'join' && tv.mode !== 'friendJoin' && tv.mode !== 'circleJoin' && tv.mode !== 'circleNew' && tv.mode !== 'challengeNew') tv = { mode: 'home' }; kick(150); };
// Back from making a new plan for a group: that plan is picked, and its name is the group name.
export function createWithPlan(id) { tv = { mode: 'create', planId: id || null }; }
export function openJoin(code) { tv = { mode: 'join', kind: 'group', code: cleanCode(code), found: null }; }
export const togetherEditing = () => tv.mode === 'create' || tv.mode === 'join' || tv.mode === 'friendJoin' || tv.mode === 'circleJoin' || tv.mode === 'circleNew' || tv.mode === 'challengeNew' || !!document.activeElement?.closest?.('.tg-form');
export function stopTogether() { stopWatch?.(); stopWatch = null; }

const avatar = (m, cls = '') => `<span class="tg-av ${cls}" style="--c:${esc(m.color)}">${esc((m.name || '?').trim().charAt(0).toUpperCase())}</span>`;
let connectOpen = false;
const go = (next) => { tv = next; ctx.rerender(); };
function back(label, fn) { const b = h('button', 'ls-back', `${I.back}${esc(label)}`); b.onclick = fn; return b; }

export async function renderTogether(list) {
  if (tv.mode !== 'group' && tv.mode !== 'friend' && tv.mode !== 'friendplan' && tv.mode !== 'circle' && tv.mode !== 'challenge') stopTogether();
  if (!connected()) return list.replaceChildren(notConnected());
  if (tv.mode === 'group' && !getGroup(tv.code)) tv = { mode: 'home' };
  if (tv.mode === 'friend' && !getFriend(tv.code)) tv = { mode: 'home' };
  if (tv.mode === 'friendplan' && !getFriend(tv.code)) tv = { mode: 'home' };
  if (tv.mode === 'circle' && !getCircle(tv.code)) tv = { mode: 'home' };
  if (tv.mode === 'challenge' && !getChallenge(tv.code)) tv = { mode: 'home' };
  if (tv.mode === 'challenge') return renderChallenge(list, getChallenge(tv.code));
  if (tv.mode === 'challengeNew') return renderChallengeNew(list);
  if (tv.mode === 'circle') return renderCircle(list, getCircle(tv.code));
  if (tv.mode === 'circleJoin') return renderCircleJoin(list);
  if (tv.mode === 'circleNew') return renderCircleNew(list);
  if (tv.mode === 'friendplan') return renderFriendPlan(list, getFriend(tv.code), tv.id);
  if (tv.mode === 'friend') return renderFriend(list, getFriend(tv.code));
  if (tv.mode === 'friendJoin') return renderFriendJoin(list);
  if (tv.mode === 'create') return renderCreate(list);
  if (tv.mode === 'join') return renderJoin(list);
  if (tv.mode === 'group') return renderGroup(list, getGroup(tv.code));
  return renderHome(list);
}

function notConnected() {
  const box = h('div', 'tg-empty');
  box.innerHTML = `${I.people}<p>Read together</p>
    <p class="sub">Follow one reading plan with family or friends, Bible or Life-study, and see each other’s progress as a simple grid of dots.</p>
    <div class="tg-soon">${I.cloud}<div><b>Not connected yet</b><span>Groups need a small online service that hasn’t been set up for this app yet. Everything else works as usual, and your streak is on the Plans page.</span></div></div>`;
  return box;
}

function syncLine() {
  if (syncState.offline) return h('div', 'tg-sync off', 'Offline · your reading will sync when you’re back online');
  return null;
}

function profileForm(onDone, compact) {
  const m = me();
  let color = m?.color || COLORS[Math.floor(Math.random() * COLORS.length)];
  const f = h('div', 'tg-form tg-profile' + (compact ? ' compact' : ''));
  f.innerHTML = `${compact ? '' : '<div class="tg-lbl">Your name in groups</div>'}
    <input class="pf-input" maxlength="30" placeholder="First name or nickname" value="${esc(m?.name || '')}" autocomplete="given-name">
    <div class="tg-colors">${COLORS.map((c) => `<button class="${c === color ? 'on' : ''}" data-c="${c}" style="--c:${c}" aria-label="Color"></button>`).join('')}</div>
    <button class="pill solid wide tg-save">${m ? 'Save' : 'Continue'}</button>`;
  const inp = $('input', f);
  f.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { color = b.dataset.c; f.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); }; });
  $('.tg-save', f).onclick = () => {
    if (!inp.value.trim()) { inp.focus(); inp.classList.add('bad'); return; }
    inp.blur();
    setMe({ name: inp.value, color });
    onDone();
  };
  inp.onkeydown = (e) => { if (e.key === 'Enter') $('.tg-save', f).click(); };
  return f;
}

async function renderHome(list) {
  const frag = document.createDocumentFragment();
  const m = me();
  if (!m) {
    frag.append(profileForm(() => ctx.rerender()));
    list.replaceChildren(frag);
    return;
  }
  const you = h('button', 'tg-you', `${avatar(m)}<span><b>${esc(m.name)}</b><small>How you appear in groups</small></span><i>Edit</i>`);
  you.onclick = () => { const f = profileForm(() => ctx.closeSheet(), true); ctx.openSheet(wrapSheet('Your name and color', f), 'half'); };
  frag.append(you);
  const sh = h('button', 'tg-you tg-share', `<span><b>Share what I read</b><small>Chapters and messages</small></span><i class="tg-sw${sharingReads() ? ' on' : ''}"></i>`);
  sh.onclick = () => { setSharingReads(!sharingReads()); $('.tg-sw', sh).classList.toggle('on', sharingReads()); };
  frag.append(sh);
  const sl = syncLine(); if (sl) frag.append(sl);
  const glance = todayGlance();
  if (glance) frag.append(glance);
  for (const k of cardsForMe()) frag.append(verseCard(k));
  for (const iv of invitationsForMe()) {
    const card = h('div', 'pl-card tg-invcard', `<div class="tg-fl">${avatar(iv.from)}<div><div class="pl-name">${esc(iv.from.name)}</div><div class="pl-meta"><span>${iv.kind === 'circle' ? (iv.name ? `invited you to ${esc(iv.name)}` : 'invited you to a streak circle') : iv.kind === 'challenge' ? `invited you to read ${esc(iv.name || 'a book')} this week` : `invited you to ${esc(iv.name || 'a group')}`}</span></div></div></div>
      <div class="tg-invb"><button class="pill solid">Join</button><button class="pill">Not now</button></div>`);
    const [yes, no] = card.querySelectorAll('button');
    yes.onclick = async () => {
      yes.disabled = true; yes.textContent = 'Joining…';
      try {
        const r = iv.kind === 'circle' ? await joinCircle(iv.code) : iv.kind === 'challenge' ? await joinChallenge(iv.code) : await joinGroup(iv.code);
        if (!r) { dismissInvitation(iv.id); ctx.toast('That invitation is no longer open'); return; }
        go({ mode: iv.kind, code: iv.code });
      } catch (e) { yes.disabled = false; yes.textContent = 'Join'; ctx.toast(e.offline ? 'You’re offline' : 'Couldn’t join'); }
    };
    no.onclick = () => { dismissInvitation(iv.id); };
    frag.append(card);
  }
  const fs = friendsList().filter((f) => friendOther(f) || f.gone); // an unused invite code stays out of sight
  if (fs.length) frag.append(h('div', 'pl-sec', 'Friends'));
  for (const f of fs) frag.append(swipeCard(friendCard(f), () => dropFriend(f)));
  const addF = h('button', 'pl-add', `${I.plus}Add friend`);
  addF.onclick = () => go({ mode: 'join', kind: 'friend', code: '', found: null, mine: null });
  const cs = circlesList();
  if (cs.length) frag.append(h('div', 'pl-sec', 'Circles'));
  for (const c of cs) frag.append(swipeCard(circleCard(c), () => dropCircle(c)));
  const newC = h('button', 'pl-add', `${I.plus}Start a streak circle`);
  newC.onclick = () => go({ mode: 'circleNew', picked: [] });
  const joinC = h('button', 'pl-add', 'Join a circle (enter code)');
  joinC.onclick = () => go({ mode: 'join', kind: 'circle', code: '', found: null });
  const chs = challengesList();
  if (chs.length) frag.append(h('div', 'pl-sec', 'Challenges'));
  for (const c of chs) frag.append(swipeCard(challengeCard(c), () => { leaveChallenge(c.code); ctx.rerender(); ctx.toast('Left the challenge'); }));
  const newH = h('button', 'pl-add', `${I.plus}Start a challenge`);
  newH.onclick = () => go({ mode: 'challengeNew', picked: [], book: 'Php' });
  const gs = groupsList();
  if (gs.length) frag.append(h('div', 'pl-sec', 'Reading groups'));
  for (const g of gs) frag.append(swipeCard(await groupCard(g), () => removeGroup(g)));
  const btns = h('div', 'tg-btns');
  const start = h('button', 'pl-add', `${I.plus}Join a reading plan with others`);
  start.onclick = () => go({ mode: 'create' });
  const join = h('button', 'pl-add', 'Join a group (enter code)');
  join.onclick = () => go({ mode: 'join', kind: 'group', code: '', found: null });
  btns.append(addF, newC, newH, start);
  const open = connectOpen;
  const wrap = h('div', 'tg-connect' + (open ? ' open' : ''));
  const tog = h('button', 'tg-conn-t', `<span>Connect with friends and form groups</span>${I.chev}`);
  tog.setAttribute('aria-expanded', String(open));
  const body = h('div', 'tg-conn-b'); const inner = h('div', 'tg-conn-i'); inner.append(btns); body.append(inner);
  tog.onclick = () => { connectOpen = !connectOpen; wrap.classList.toggle('open', connectOpen); tog.setAttribute('aria-expanded', String(connectOpen)); };
  wrap.append(tog, body);
  frag.append(wrap);
  list.replaceChildren(frag);
}
// Compact "who read today" row: friends first, then other circle members. Read / not read only.
function todayGlance() {
  const t = streakToday(), seen = new Set([me()?.id]), cells = [];
  const add = (x, go_) => {
    if (!x || seen.has(x.id)) return; seen.add(x.id);
    const b = h('button', 'tg-gl' + ((x.days || []).includes(t) ? ' read' : ''), `${avatar(x, 'lg')}<span>${esc(x.name)}</span>`);
    b.onclick = () => go(go_); cells.push(b);
  };
  for (const f of friendsList()) { const o = friendOther(f); if (o && !f.gone) add(o, { mode: 'friend', code: f.code }); }
  for (const c of circlesList()) for (const x of circleOthers(c)) if (!c.gone) add(x, { mode: 'circle', code: c.code });
  if (!cells.length) return null;
  const row = h('div', 'tg-glance'); row.append(...cells);
  return row;
}
function wrapSheet(title, el) { const w = h('div', 'tg-sheet'); w.append(h('div', 'tg-sh-t', esc(title)), el); return w; }

function removeGroup(g) {
  const p = getPlan(g.planId);
  const was = p && structuredClone(p), code = g.group.code;
  leaveGroup(code);
  if (p) deletePlan(p.id);
  ctx.onPlansChanged?.();
  ctx.rerender();
  ctx.toast(`Deleted “${g.group.name}”`, { label: 'Undo', fn: async () => {
    if (was) savePlan(was);
    try { await joinGroup(code); } catch {}
    ctx.onPlansChanged?.(); ctx.rerender();
  } });
}
async function groupCard(g) {
  const card = h('button', 'pl-card tg-card');
  const p = getPlan(g.planId);
  const today = await todayRow(g);
  const people = g.members || [];
  const doneN = today ? people.filter((x) => today.state(x.id) === 'full').length : 0;
  const nudged = nudgesForMe(g).length;
  card.innerHTML = `<div class="tg-ch"><div><div class="pl-name">${esc(g.group.name)}</div><div class="pl-meta"><span>${esc(p ? scopeLabel(p) : '')}</span></div></div>${I.chev}</div>
    <div class="tg-cf"><span class="tg-avs">${people.slice(0, 8).map((x) => avatar(x, 'sm')).join('')}</span><span>${today ? `${doneN} of ${people.length} read today` : p && ymd() < p.start ? `Starts ${esc(fmtDay(p.start))}` : 'Nothing due today'}</span></div>
    ${nudged ? `<div class="tg-nudged">${esc(nudgeText(g))}</div>` : ''}${g.gone ? '<div class="tg-err">This group no longer exists.</div>' : ''}`;
  card.onclick = () => go({ mode: 'group', code: g.group.code });
  return card;
}
function nudgeText(g) {
  const from = [...new Set(nudgesForMe(g).map((n) => n.from))].map((id) => g.members.find((x) => x.id === id)?.name).filter(Boolean);
  if (!from.length) return '';
  return `${from.join(' and ')} ${from.length > 1 ? 'are' : 'is'} cheering you on`;
}

// The group's reading days up to today, newest first, with each member's status
async function groupDays(g) {
  const p = getPlan(g.planId);
  if (!p) return { days: [], total: 0, p };
  const all = await planLayout(p);
  const t = ymd();
  const marks = { ...(g.marks || {}) };
  const my = me();
  if (my) marks[my.id] = await myMarks(g);
  const total = all.reduce((a, d) => a + d.atoms.length, 0);
  const days = all.filter((d) => d.date <= t && d.atoms.length).reverse().map((d) => ({
    date: d.date,
    state(id) {
      const mk = marks[id] || {};
      const n = d.atoms.filter((a) => mk[a.key]).length;
      return n === d.atoms.length ? 'full' : n ? 'part' : 'none';
    },
  }));
  return { days, all, total, marks, p };
}
async function todayRow(g) { const { days } = await groupDays(g); return days[0]?.date === ymd() ? days[0] : null; }

async function renderGroup(list, g) {
  const code = g.group.code;
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(back('Together', () => { stopTogether(); go({ mode: 'home' }); }));
  frag.append(top);
  const { days, all, total, marks, p } = await groupDays(g);
  frag.append(h('div', 'tg-head', `<div class="pl-name big">${esc(g.group.name)}</div><div class="pl-meta"><span>${esc(p ? scopeLabel(p) : '')}${p ? ` · ${esc(fmtDay(p.start, { month: 'short', day: 'numeric' }))} to ${esc(fmtDay(all[all.length - 1]?.date || p.end, { month: 'short', day: 'numeric', year: 'numeric' }))}` : ''}</span></div>`));
  const nt = nudgeText(g); if (nt) frag.append(h('div', 'tg-nudged big', esc(nt)));
  if (g.gone) frag.append(h('div', 'tg-err', 'This group no longer exists on the server.'));
  const sl = syncLine(); if (sl) frag.append(sl);

  // the grid: members across, days down
  const people = g.members || [];
  const grid = h('div', 'tg-grid');
  grid.style.setProperty('--n', people.length);
  const head = h('div', 'tg-row tg-gh', '<span class="tg-d"></span>' + people.map((x) => `<button class="tg-m" data-id="${esc(x.id)}">${avatar(x)}<small>${esc(x.name)}</small></button>`).join(''));
  grid.append(head);
  if (!days.length) grid.append(h('div', 'tg-first', p && ymd() < p.start ? `The plan starts ${esc(fmtDay(p.start))}.` : 'Nothing to show yet.'));
  let shown = 14;
  const rowsBox = h('div');
  const paintRows = () => {
    rowsBox.replaceChildren(...days.slice(0, shown).map((d) => {
      const r = h('div', 'tg-row' + (d.date === ymd() ? ' today' : ''));
      r.innerHTML = `<span class="tg-d">${d.date === ymd() ? 'Today' : esc(fmtDay(d.date, { weekday: 'short', month: 'short', day: 'numeric' }))}</span>` +
        people.map((x) => `<span class="tg-c"><i class="tg-dot ${d.state(x.id)}" style="--c:${esc(x.color)}"></i></span>`).join('');
      return r;
    }));
    more.hidden = days.length <= shown;
  };
  const more = h('button', 'pl-more', 'Show earlier days');
  more.onclick = () => { shown += 28; paintRows(); };
  grid.append(rowsBox, more);
  paintRows();
  frag.append(grid);
  grid.querySelectorAll('.tg-m').forEach((b) => { b.onclick = () => memberSheet(g, people.find((x) => x.id === b.dataset.id), { all, total, marks }); });


  const ib = inviteButton('group', code, g.group.name);
  if (ib) frag.append(ib);
  const openPlan = h('button', 'pl-add subtle', 'Open this plan');
  openPlan.onclick = () => ctx.openPlan(g.planId);
  const editPlan = h('button', 'pl-add subtle', 'Edit this plan');
  editPlan.onclick = () => ctx.editPlan(g.planId);
  const leave = h('button', 'tg-leave', 'Leave group');
  leave.onclick = () => {
    if (leave.dataset.sure) { leaveGroup(code); stopTogether(); go({ mode: 'home' }); return; }
    leave.dataset.sure = '1'; leave.textContent = 'Tap again to leave · the plan stays in your Plans';
    setTimeout(() => { delete leave.dataset.sure; leave.textContent = 'Leave group'; }, 4000);
  };
  frag.append(openPlan, editPlan, leave);
  list.replaceChildren(frag);

  if (!stopWatch) {
    stopWatch = watch(code, () => {});
    refresh(code);
  }
}

function memberSheet(g, m, { all, total, marks }) {
  if (!m) return;
  const my = me();
  const mk = marks[m.id] || {};
  const t = ymd();
  const done = all.reduce((a, d) => a + d.atoms.filter((x) => mk[x.key]).length, 0);
  const due = all.filter((d) => d.date <= t && d.atoms.length);
  const full = due.filter((d) => d.atoms.every((x) => mk[x.key])).length;
  const pct = total ? Math.round((done / total) * 1000) / 10 : 0;
  const stale = m.streakDay && dayDiff(m.streakDay, t) > 1;
  const box = h('div', 'tg-msheet');
  box.innerHTML = `<div class="tg-mh">${avatar(m, 'lg')}<div><b>${esc(m.name)}${m.id === my?.id ? ' <small>(you)</small>' : ''}</b>
      <span class="tg-streak">${FLAME}${m.streak || 0}-day streak${stale ? ` <small>as of ${esc(fmtDay(m.streakDay))}</small>` : ''}</span></div></div>
    <div class="pl-prog"><div class="pl-bar"><i style="width:${pct}%;background:${esc(m.color)}"></i></div><span>${pct}%</span></div>
    <div class="tg-mstats"><div><b>${full}<small>/${due.length}</small></b><span>days read so far</span></div><div><b>${done}<small>/${total}</small></b><span>readings done</span></div></div>
    ${m.seen ? `<p class="tg-note">Last synced ${esc(fmtDay(m.seen.slice(0, 10)))}</p>` : ''}`;
  if (my && m.id !== my.id) {
    const sent = (g.nudges || []).some((n) => n.from === my.id && n.to === m.id && n.day === t);
    const b = h('button', 'pill wide tg-nudge', sent ? 'Nudge sent today' : 'Send a quiet nudge');
    b.disabled = sent;
    b.onclick = async () => {
      b.disabled = true;
      try { await sendNudge(g.group.code, m.id); b.textContent = 'Nudge sent today'; } catch (e) { b.disabled = false; ctx.toast(e.offline ? 'You’re offline' : 'Couldn’t send'); }
    };
    box.append(b, h('p', 'tg-note', `${esc(m.name)} will see a small note on their Together page. No notifications.`));
    const af = addFriendBtn('group', g.group.code, m, true);
    if (af) box.append(af);
  }
  ctx.openSheet(box, 'half');
}

// ---------- Start a group ----------
function renderCreate(list) {
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => go({ mode: 'home' })));
  frag.append(h('div', 'pl-step', '<b>Join a reading plan with others</b><span>Everyone follows the same plan on the same days.</span>'));
  if (!me()) { frag.append(profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  const plans = plansList().filter((p) => !p.group);
  if (!plans.length) {
    frag.append(h('div', 'tg-none', 'First make the reading plan you want to share (Bible, Life-study, or both). Then come back here.'));
    const b = h('button', 'pill solid wide', 'Make a reading plan');
    b.onclick = () => ctx.newPlanForGroup();
    frag.append(b);
    list.replaceChildren(frag); return;
  }
  const f = h('div', 'tg-form');
  let pick = plans.find((p) => p.id === tv.planId) || plans[plans.length - 1];
  f.append(h('div', 'tg-lbl', 'Plan to share'));
  const opts = h('div', 'tg-plans');
  for (const p of plans) {
    const b = h('button', 'pf-radio' + (p === pick ? ' on' : ''), `<i></i><span><b>${esc(p.name)}</b><small>${esc(scopeLabel(p))} · starts ${esc(fmtDay(p.start))}</small></span>`);
    b.onclick = () => { pick = p; tv.planId = p.id; opts.querySelectorAll('.pf-radio').forEach((x) => x.classList.toggle('on', x === b)); if (!name.dataset.edited) name.value = p.name; };
    opts.append(b);
  }
  const mk = h('button', 'pl-add tg-newplan', `${I.plus}Create a new plan`);
  mk.onclick = () => ctx.newPlanForGroup();
  opts.append(mk);
  f.append(opts);
  f.append(h('div', 'tg-lbl', 'Group name'));
  const name = h('input', 'pf-input'); name.maxLength = 60; name.value = pick.name; name.oninput = () => { name.dataset.edited = '1'; };
  f.append(name);
  const picked = new Set();
  const fs = friendsList().filter((x) => friendOther(x) && !x.gone);
  if (fs.length) {
    f.append(h('div', 'tg-lbl', 'Invite friends'));
    const pk = h('div', 'tg-picks');
    for (const x of fs) {
      const o = friendOther(x);
      const r = h('button', 'tg-invrow', `${avatar(o)}<b>${esc(o.name)}</b><em class="st">Add</em>`);
      r.onclick = () => { picked.has(x.code) ? picked.delete(x.code) : picked.add(x.code); r.classList.toggle('sent', picked.has(x.code)); $('.st', r).textContent = picked.has(x.code) ? 'Added' : 'Add'; };
      pk.append(r);
    }
    f.append(pk);
  }
  const err = h('div', 'tg-err'); err.hidden = true;
  const go2 = h('button', 'pill solid wide', 'Start reading together');
  go2.onclick = async () => {
    go2.disabled = true; go2.textContent = 'Creating…'; err.hidden = true;
    try {
      const g = await createGroup(name.value, pick);
      if (picked.size) await inviteFriendsTo('group', g.group.code, g.group.name, [...picked]).catch(() => ctx.toast('Couldn’t send every invite'));
      tv = { mode: 'group', code: g.group.code };
      ctx.rerender();
    } catch (e) {
      err.hidden = false; err.textContent = e.offline ? 'You’re offline. Starting a group needs a connection.' : e.message || 'Something went wrong.';
      go2.disabled = false; go2.textContent = 'Start reading together';
    }
  };
  f.append(err, go2);
  frag.append(f);
  list.replaceChildren(frag);
}

// ---------- Join with a code ----------
function renderJoin(list) {
  const isF = tv.kind === 'friend', isC = tv.kind === 'circle';
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => { if (isF && tv.mine) dropUnusedFriendCode(tv.mine); go({ mode: 'home' }); }));
  if (!isF) frag.append(h('div', 'pl-step', `<b>${isF ? 'Add a friend' : isC ? 'Join a circle' : 'Join a group'}</b><span>${isF ? 'Enter the code your friend sent you.' : isC ? 'Enter the circle code.' : 'Enter the group code.'}</span>`));
  if (!me()) { frag.append(profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  if (isF) {
    frag.append(h('div', 'pl-sec', 'Your invite code'));
    const bar = h('div', 'tg-mycode', `<div><small>Share this with your friend</small><b>${tv.mine ? esc(fmtCode(tv.mine)) : '····-····'}</b></div><button class="tg-copy" aria-label="Copy my code">${I.copy}</button>`);
    const cp = $('.tg-copy', bar), shown = $('b', bar);
    const fill = (c) => { shown.textContent = fmtCode(c); };
    if (!tv.mine) newFriendCode().then((c) => { tv.mine = c; fill(c); }).catch((e) => { shown.textContent = e.offline ? 'Offline' : 'Unavailable'; });
    cp.onclick = async () => {
      if (!tv.mine) return;
      try { await navigator.clipboard.writeText(fmtCode(tv.mine)); } catch {}
      friendCodeCopied(tv.mine); cp.classList.add('done'); ctx.toast('Code copied');
      setTimeout(() => cp.classList.remove('done'), 1500);
    };
    frag.append(bar);
    frag.append(h('div', 'tg-or', '<i></i><span>Or</span><i></i>'), h('div', 'pl-sec', 'Enter a friend’s code'));
  }
  const f = h('div', 'tg-form');
  const inp = h('input', 'pf-input tg-code-in');
  inp.placeholder = 'ABCD-EFGH'; inp.autocapitalize = 'characters'; inp.autocomplete = 'off'; inp.spellcheck = false; 
  inp.value = tv.code ? fmtCode(tv.code.padEnd(8, ' ')).trim() : '';
  const err = h('div', 'tg-err'); err.hidden = true;
  const find = h('button', 'pill solid wide', isF ? 'Add friend' : isC ? 'Find circle' : 'Find group');
  const result = h('div');
  inp.oninput = () => {
    const c = cleanCode(inp.value).slice(0, 8);
    const v = c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
    if (inp.value !== v) inp.value = v;
    tv.code = c; tv.found = null; result.replaceChildren(); err.hidden = true;
  };
  inp.onkeydown = (e) => { if (e.key === 'Enter') find.click(); };
  find.onclick = async () => {
    const c = cleanCode(inp.value);
    err.hidden = true; result.replaceChildren();
    if (!validCode(c)) { err.hidden = false; err.textContent = 'Codes have 8 letters and numbers, like K7QF-M2PX.'; return; }
    if (getGroup(c)) { go({ mode: 'group', code: c }); return; }
    find.disabled = true; find.textContent = 'Looking…';
    try {
      if (isC) {
        const cr = await previewCircle(c).catch((e) => { if (e.offline) throw e; return null; });
        if (cr?.members?.length) { go({ mode: 'circleJoin', code: c }); return; }
        err.hidden = false; err.textContent = 'No circle has that code. Check it and try again.';
        find.disabled = false; find.textContent = 'Find circle'; return;
      }
      if (isF) {
        const fr = await previewFriend(c).catch(() => null);
        if (fr?.members?.length) { go({ mode: 'friendJoin', code: c, found: null }); return; }
        const g = await previewGroup(c).catch(() => null);
        err.hidden = false; err.textContent = g ? 'That is a group code. Use Join a group instead.' : 'No friend has that code. Check it and try again.';
        find.disabled = false; find.textContent = 'Add friend'; return;
      }
      const st = await previewGroup(c);
      if (!st) {
        const fr = await previewFriend(c).catch(() => null);
        err.hidden = false; err.textContent = fr?.members?.length ? 'That is a friend code. Use Add a friend instead.' : 'No group has that code. Check it and try again.';
      }
      else { tv.found = st; showFound(st, c); }
    } catch (e) { err.hidden = false; err.textContent = e.offline ? 'You’re offline. Joining needs a connection.' : e.message; }
    find.disabled = false; find.textContent = isF ? 'Add friend' : 'Find group';
  };
  const showFound = (st, c) => {
    const card = h('div', 'pl-card tg-found');
    const plan = st.group.plan || {};
    card.innerHTML = `<div class="tg-ch"><div><div class="pl-name">${esc(st.group.name)}</div><div class="pl-meta"><span>${esc([...new Set([plan.name, scopeLabel({ ...plan, books: plan.books || [] })].filter((x) => x && x !== st.group.name))].join(' · '))}</span></div></div></div>
      <div class="tg-cf"><span class="tg-avs">${st.members.slice(0, 8).map((x) => avatar(x, 'sm')).join('')}</span><span>${st.members.length} ${st.members.length === 1 ? 'person' : 'people'}</span></div>
      <p class="tg-note">${esc(SHARED_NOTE)} The plan will be added to your Plans.</p>`;
    const j = h('button', 'pill solid wide', 'Join this group');
    j.onclick = async () => {
      j.disabled = true; j.textContent = 'Joining…';
      try { const g = await joinGroup(c); if (!g) throw new Error('No group has that code.'); tv = { mode: 'group', code: c }; ctx.rerender(); }
      catch (e) { j.disabled = false; j.textContent = 'Join this group'; err.hidden = false; err.textContent = e.offline ? 'You’re offline. Joining needs a connection.' : e.message; }
    };
    card.append(j);
    result.replaceChildren(card);
  };
  f.append(inp, err, find, result);
  frag.append(f);
  list.replaceChildren(frag);
  if (tv.found && validCode(tv.code)) showFound(tv.found, tv.code);
  else if (validCode(tv.code)) find.click();
  else setTimeout(() => inp.focus(), 250);
}

// ---------- Who read what, day by day ----------
// people: [{ id, name, color, days: [dates], reads: {date: [keys]} | null, mine }]. My own reading always comes
// from this phone; other people's details show only when they chose to share them.
function openDaySheet(people, scope, code, day = streakToday(), host = null) {
  const t = streakToday();
  const you = me();
  people = people.map((p) => p.mine || p.id === you?.id ? { ...p, mine: true, reads: readsByDay(), days: [...new Set([...(p.days || []), ...Object.keys(readsByDay())])] } : p);
  const box = h('div', 'tg-day');
  const days = Array.from({ length: 30 }, (_, i) => { const [y, m, d] = t.split('-').map(Number); return ymd(new Date(y, m - 1, d - i)); });
  const strip = h('div', 'tg-dstrip');
  const body = h('div', 'tg-dbody');
  let reacts = [], reactErr = '';
  const myId = you?.id;
  const reload = async () => { try { reacts = (await getReactions(scope, code)) || []; } catch { reacts = null; } };
  const react = async (to, emoji) => {
    const prev = reacts;
    reacts = [...(reacts || []).filter((x) => !(x.from === myId && x.to === to && x.day === day)), ...(emoji ? [{ from: myId, to, day, emoji }] : [])];
    paint();
    try { await sendReaction(scope, code, to, day, emoji); }
    catch (e) { reacts = prev; paint(); ctx.toast(e.offline ? 'You’re offline' : e.status === 404 ? 'Needs the latest SQL' : 'Couldn’t send'); }
  };
  const paint = async () => {
    strip.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.d === day));
    const rows = await Promise.all(people.map(async (p) => {
      const read = (p.days || []).includes(day), keys = p.reads?.[day];
      const lines = keys?.length ? await readLabels(keys) : [];
      const got = (reacts || []).filter((x) => x.to === p.id && x.day === day);
      const mineR = got.find((x) => x.from === myId)?.emoji;
      const who = (id) => people.find((q) => q.id === id)?.name || '';
      const canReact = reacts && !p.mine && read && p.id;
      const chips = got.length ? `<div class="tg-rx">${got.map((x) => `<span title="${esc(x.from === myId ? 'You' : who(x.from))}">${x.emoji}</span>`).join('')}</div>` : '';
      return `<div class="tg-drow" data-id="${esc(p.id || '')}">${avatar(p)}<div class="tg-dmain"><b>${esc(p.mine ? 'You' : p.name)}</b>${lines.length
        ? lines.map((l) => `<span>${esc(l)}</span>`).join('')
        : `<em>${read ? (p.mine || p.reads ? 'Read' : 'Read · details not shared') : 'Did not read'}</em>`}${chips}</div>${canReact ? `<button class="tg-rxb${mineR ? ' on' : ''}" aria-label="React">${mineR || '♡'}</button>` : ''}</div>`;
    }));
    body.innerHTML = rows.join('');
    body.querySelectorAll('.tg-rxb').forEach((b) => {
      const to = b.closest('.tg-drow').dataset.id;
      b.onclick = () => {
        const cur = (reacts || []).find((x) => x.from === myId && x.to === to && x.day === day)?.emoji;
        const bar = h('div', 'tg-rxbar');
        for (const e of REACTIONS) {
          const o = h('button', e === cur ? 'on' : '', e);
          o.onclick = () => react(to, e === cur ? null : e);
          bar.append(o);
        }
        b.replaceWith(bar);
      };
    });
  };
  for (const d of days) {
    const [, mm, dd] = d.split('-').map(Number);
    const wd = fmtDay(d, { weekday: 'narrow' });
    const b = h('button', '', `<small>${esc(wd)}</small><b>${dd}</b><i class="${people.every((p) => (p.days || []).includes(d)) ? 'all' : people.some((p) => (p.days || []).includes(d)) ? 'some' : ''}"></i>`);
    b.dataset.d = d;
    b.onclick = () => { day = d; paint(); };
    strip.append(b);
  }
  box.append(h('div', 'tg-sh-t', 'Day by day'), strip, body);
  if (host) host.append(box); else ctx.openSheet(box, 'half');
  paint();
  strip.scrollLeft = 0;
  if (scope && code) reload().then(paint);
}

// ---------- Add a friend from a circle or group ----------
// Small "+ Add friend" for someone you share a circle/group with but aren't friends with yet.
function addFriendBtn(kind, scope, m, big) {
  const my = me();
  if (!my || !m || m.id === my.id || isFriendId(m.id)) return null;
  const asked = friendRequested(m.id);
  const b = h('button', big ? 'pill wide tg-addf' : 'tg-addf sm', asked ? 'Friend request sent' : `${I.plus}Add friend`);
  b.disabled = asked;
  b.onclick = async (e) => {
    e.stopPropagation();
    b.disabled = true;
    try { await requestFriend(kind, scope, m.id); b.textContent = 'Friend request sent'; }
    catch (err) { b.disabled = false; ctx.toast(err.offline ? 'You’re offline' : err.status === 404 ? 'Needs the latest SQL' : 'Couldn’t add'); }
  };
  return b;
}

// ---------- Invite friends from inside the app ----------
function inviteButton(kind, code, name) {
  const fs = friendsList().filter((f) => friendOther(f) && !f.gone);
  if (!fs.length) return null;
  const b = h('button', 'pill solid wide', `${I.plus} Invite friends`);
  b.onclick = () => {
    const box = h('div', 'tg-sheet');
    box.append(h('div', 'tg-sh-t', 'Invite friends'));
    const sent = new Set(invitedFriends(kind, code));
    for (const f of fs) {
      const o = friendOther(f);
      const r = h('button', 'tg-invrow', `${avatar(o)}<b>${esc(o.name)}</b><em class="st">${sent.has(f.code) ? 'Invited' : 'Invite'}</em>`);
      if (sent.has(f.code)) r.classList.add('sent');
      r.onclick = async () => {
        if (r.classList.contains('sent')) return;
        r.classList.add('sent'); $('.st', r).textContent = 'Sending…';
        try { await inviteFriendsTo(kind, code, name, [f.code]); $('.st', r).textContent = 'Invited'; }
        catch (e) { r.classList.remove('sent'); $('.st', r).textContent = 'Invite'; ctx.toast(e.offline ? 'You’re offline' : e.status === 404 ? 'Needs the latest SQL' : 'Couldn’t send'); }
      };
      box.append(r);
    }
    ctx.openSheet(box, 'half');
  };
  return b;
}

// ---------- Streak circles ----------
async function shareCircleCode(code) {
  const text = `Join my streak circle in Holy Bible: Together > Join a circle (enter code).\nCode: ${fmtCode(code)}`;
  if (navigator.share) { try { await navigator.share({ text }); return true; } catch { return false; } }
  try { await navigator.clipboard.writeText(text); ctx.toast('Code copied'); return true; } catch { return false; }
}
const nameList = (ms) => ms.length <= 3 ? ms.map((x) => x.name).join(', ') : `${ms.slice(0, 2).map((x) => x.name).join(', ')} +${ms.length - 2}`;
const cWord = (st, c) => {
  const others = circleOthers(c);
  if (st.pending) return 'Waiting for others to join';
  const waiting = st.who.filter((x) => !x.today);
  if (!waiting.length) return 'Everyone read today';
  const mine = !st.who.find((x) => x.id === circleMe(c)?.id)?.today;
  if (mine) return waiting.length === 1 ? 'Your turn' : `Your turn · ${waiting.length - 1} more waiting`;
  return waiting.length === 1 ? `Waiting on ${waiting[0].name}` : `Waiting on ${waiting.length} people`;
};
function circleCard(c) {
  const st = circleStreak(c), others = circleOthers(c);
  const card = h('button', 'pl-card tg-card tg-fcard');
  card.innerHTML = `<div class="tg-ch"><div class="tg-fl"><span class="tg-avs">${(c.members || []).slice(0, 4).map((x) => avatar(x, 'sm')).join('')}</span><div><div class="pl-name">${esc(c.name || (others.length ? nameList(others) : 'Circle'))}</div><div class="pl-meta"><span>${esc(c.name && others.length ? nameList(others) + ' · ' : '')}${esc(cWord(st, c))}</span></div></div></div>
    <span class="tg-flame">${flameSvg(st.count, st.today)}</span></div>${c.gone ? '<div class="tg-err">You are no longer in this circle.</div>' : ''}`;
  card.onclick = () => go({ mode: 'circle', code: c.code });
  return card;
}
function dropCircle(c) { leaveCircle(c.code); ctx.rerender(); ctx.toast('Left the circle'); }
// Quiet 7-day glance: one row per person (days read, last 7 days, today last) plus the days everyone read.
function recapCard(members, myId) {
  const today = streakToday(), days = [];
  for (let i = 6; i >= 0; i--) days.push(addDays(today, -i));
  const sets = members.map((m) => new Set(m.days || []));
  const dots = (has, cls = '') => `<span class="tg-rd ${cls}">${days.map((d, i) => `<i class="${has(d) ? 'on' : ''}${i === 6 ? ' td' : ''}"></i>`).join('')}</span>`;
  const rows = members.map((m, i) => {
    const n = days.filter((d) => sets[i].has(d)).length;
    return `<div class="tg-rr">${avatar(m)}<span class="tg-rn">${esc(m.id === myId ? 'You' : m.name)}</span>${dots((d) => sets[i].has(d))}<span class="tg-rc">${n}/7</span></div>`;
  });
  const card = h('div', 'tg-recap', `<div class="tg-rh"><span>Last 7 days</span><span class="tg-rt">Today</span></div>${rows.join('')}`);
  return card;
}
function renderCircle(list, c) {
  const code = c.code, st = circleStreak(c), my = circleMe(c);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(back('Together', () => { stopTogether(); go({ mode: 'home' }); }));
  frag.append(top);
  const sl = syncLine(); if (sl) frag.append(sl);
  if (c.gone) frag.append(h('div', 'tg-err', 'You are no longer in this circle.'));
  const hero = h('div', 'tg-fhero', `<button class="tg-fflame" aria-label="See what was read">${flameSvg(st.count, st.today)}</button>
    <div class="pl-name big">${esc(c.name || (st.pending ? 'Streak circle' : `You${circleOthers(c).length ? ' and ' + nameList(circleOthers(c)) : ''}`))}</div>
    <div class="pl-meta"><span>${esc(cWord(st, c))}</span></div>${st.longest > st.count ? `<div class="pl-meta"><span>Longest: ${st.longest} ${st.longest === 1 ? 'day' : 'days'}</span></div>` : ''}`);
  frag.append(hero);
  const open = () => openDaySheet((c.members || []).map((x) => x.id === my?.id ? { ...x, mine: true } : x), 'circle', code);
  $('.tg-fflame', hero).onclick = open;
  const row = h('div', 'tg-crow');
  for (const x of st.who) {
    const cell = h('div', 'tg-cm' + (x.today ? ' read' : ''), `${avatar(x, 'lg')}<span>${esc(x.id === my?.id ? 'You' : x.name)}</span>`);
    const af = addFriendBtn('circle', code, x);
    if (af) cell.append(af);
    row.append(cell);
  }
  frag.append(row);
  frag.append(recapCard(c.members || [], my?.id));
  const bd = badgesRow((c.members || []).map((x) => x.days || [])); if (bd) frag.append(bd);
  const dayBtn = h('button', 'pl-add subtle', 'Day by day');
  dayBtn.onclick = open;
  frag.append(dayBtn);
  const ib = inviteButton('circle', code, c.name || '');
  if (ib) frag.append(ib);
  const ren = h('button', 'pl-add subtle', c.name ? 'Rename circle' : 'Name this circle');
  ren.onclick = () => {
    const f = h('div', 'tg-form');
    f.innerHTML = `<input class="pf-input" maxlength="60" placeholder="Circle name" value="${esc(c.name || '')}"><button class="pill solid wide tg-save">Save</button>`;
    const inp = $('input', f), btn = $('.tg-save', f);
    const save = async () => {
      btn.disabled = true;
      try { await renameCircle(code, inp.value); ctx.closeSheet(); ctx.rerender(); }
      catch (e) { btn.disabled = false; ctx.toast(e.offline ? 'You’re offline' : e.status === 404 ? 'Needs the latest SQL' : 'Couldn’t save'); }
    };
    btn.onclick = save; inp.onkeydown = (e) => { if (e.key === 'Enter') save(); };
    ctx.openSheet(wrapSheet('Circle name', f), 'half');
    setTimeout(() => inp.focus(), 300);
  };
  frag.append(ren);
  const leave = h('button', 'tg-leave', 'Leave circle');
  leave.onclick = () => {
    if (leave.dataset.sure) { leaveCircle(code); stopTogether(); go({ mode: 'home' }); return; }
    leave.dataset.sure = '1'; leave.textContent = 'Tap again to leave';
    setTimeout(() => { delete leave.dataset.sure; leave.textContent = 'Leave circle'; }, 4000);
  };
  frag.append(leave);
  list.replaceChildren(frag);
  if (!stopWatch) { stopWatch = watchCircle(code, () => {}); refreshCircle(code); }
}
function renderCircleNew(list) {
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => go({ mode: 'home' })));
  if (!me()) { frag.append(h('div', 'pl-step', '<b>Streak circle</b><span>Choose a name the others will see.</span>'), profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  frag.append(h('div', 'pl-step', '<b>Start a streak circle</b><span>A day counts when everyone reads.</span>'));
  const fs = friendsList().filter((f) => friendOther(f) && !f.gone);
  const picked = new Set(tv.picked || []);
  const box = h('div', 'tg-sheet');
  for (const f of fs) {
    const o = friendOther(f);
    const r = h('button', 'tg-invrow' + (picked.has(f.code) ? ' sent' : ''), `${avatar(o)}<b>${esc(o.name)}</b><em class="st">${picked.has(f.code) ? 'Added' : 'Add'}</em>`);
    r.onclick = () => { picked.has(f.code) ? picked.delete(f.code) : picked.add(f.code); tv.picked = [...picked]; r.classList.toggle('sent', picked.has(f.code)); $('.st', r).textContent = picked.has(f.code) ? 'Added' : 'Add'; };
    box.append(r);
  }
  const nm = h('input', 'pf-input'); nm.maxLength = 60; nm.placeholder = 'Circle name'; nm.value = tv.title || ''; nm.oninput = () => { tv.title = nm.value; };
  frag.append(nm);
  const err = h('div', 'tg-err'); err.hidden = true;
  const go2 = h('button', 'pill solid wide', 'Start the circle');
  go2.onclick = async () => {
    go2.disabled = true; go2.textContent = 'Starting…'; err.hidden = true;
    let code = null;
    try {
      code = await createCircle(nm.value);
      if (picked.size) await inviteFriendsTo('circle', code, nm.value.trim(), [...picked]).catch(() => ctx.toast('Couldn’t send every invite'));
      go({ mode: 'circle', code });
    } catch (e) { go2.disabled = false; go2.textContent = 'Start the circle'; err.hidden = false; err.textContent = e.offline ? 'You’re offline.' : e.status === 404 ? 'Circles aren’t set up yet.' : 'Couldn’t start the circle.'; }
  };
  frag.append(box, err, go2);
  list.replaceChildren(frag);
}
function renderCircleJoin(list) {
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => go({ mode: 'home' })));
  if (!me()) { frag.append(h('div', 'pl-step', '<b>Join a circle</b><span>Choose a name the others will see.</span>'), profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  const code = tv.code;
  if (getCircle(code)) { go({ mode: 'circle', code }); return; }
  const box = h('div', 'tg-form'), err = h('div', 'tg-err'); err.hidden = true;
  const msg = h('div', 'tg-first', 'Looking…');
  box.append(msg, err);
  frag.append(box);
  list.replaceChildren(frag);
  previewCircle(code).then((st) => {
    const ms = st?.members || [];
    if (!ms.length) { msg.remove(); err.hidden = false; err.textContent = 'This circle no longer exists.'; return; }
    msg.replaceWith(h('div', 'tg-fhero', `<span class="tg-avs">${ms.slice(0, 6).map((x) => avatar(x, 'lg')).join('')}</span><div class="pl-name big">${esc(nameList(ms))}</div><div class="pl-meta"><span>A day counts when everyone reads</span></div>`));
    const b = h('button', 'pill solid wide', 'Join');
    b.onclick = async () => {
      b.disabled = true; b.textContent = 'Joining…';
      try { const x = await joinCircle(code); if (!x) throw new Error('This circle no longer exists.'); go({ mode: 'circle', code }); }
      catch (e) { b.disabled = false; b.textContent = 'Join'; err.hidden = false; err.textContent = e.offline ? 'You’re offline. Joining needs a connection.' : e.message; }
    };
    box.insertBefore(b, err);
  }).catch((e) => { msg.remove(); err.hidden = false; err.textContent = e.offline ? 'You’re offline. Joining needs a connection.' : e.message; });
}

// ---------- Friends ----------
async function shareFriendLink(code) {
  try { await navigator.clipboard.writeText(fmtCode(code)); ctx.toast('Code copied'); return true; } catch { ctx.toast(fmtCode(code)); return false; }
}
const fWord = (st, o) => st.pending ? 'Waiting for them to enter the code'
  : st.today === 'done' ? 'Both read today'
  : st.mine ? `Waiting on ${o.name}`
  : st.theirs ? `${o.name} has read · your turn`
  : st.today === 'risk' ? 'Both read today to keep it' : 'Neither has read yet today';
function friendCard(f) {
  const o = friendOther(f), st = friendStreak(f);
  const card = h('button', 'pl-card tg-card tg-fcard');
  card.innerHTML = `<div class="tg-ch"><div class="tg-fl">${o ? avatar(o) : '<span class="tg-av pend">?</span>'}<div><div class="pl-name">${esc(o ? o.name : 'Invite sent')}</div><div class="pl-meta"><span>${esc(fWord(st, o))}</span></div></div></div>
    <span class="tg-flame">${flameSvg(st.count, st.today)}</span></div>
    ${friendNudgesForMe(f).length ? `<div class="tg-nudged">${esc(o?.name || 'A friend')} is thinking of you. Read today?</div>` : ''}${f.gone ? '<div class="tg-err">This friendship was removed.</div>' : ''}`;
  card.onclick = () => go({ mode: 'friend', code: f.code });
  return card;
}
function dropFriend(f) {
  const o = friendOther(f);
  removeFriend(f.code);
  ctx.rerender();
  ctx.toast(o ? `Removed ${o.name}` : 'Invite removed');
}
const TODAY = { done: 'read today', due: 'not yet today', rest: 'nothing due', soon: 'not started', finished: 'finished' };
async function renderFriend(list, f) {
  const code = f.code, o = friendOther(f), my = friendMe(f), st = friendStreak(f);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(back('Together', () => { stopTogether(); go({ mode: 'home' }); }));
  frag.append(top);
  const sl = syncLine(); if (sl) frag.append(sl);
  if (f.gone) frag.append(h('div', 'tg-err', 'This friendship was removed.'));
  const nudged = friendNudgesForMe(f).length && o;
  frag.append(h('div', 'tg-fhero', `<div class="tg-fav">${my ? avatar(my, 'lg') : ''}${o ? avatar(o, 'lg') : '<span class="tg-av lg pend">?</span>'}</div>
    <button class="tg-fflame" aria-label="See what was read">${flameSvg(st.count, st.today)}</button>
    <div class="pl-name big">${esc(o ? `You and ${o.name}` : 'Waiting for a friend')}</div>
    <div class="pl-meta"><span>${esc(fWord(st, o))}</span></div>${st.longest > st.count ? `<div class="pl-meta"><span>Longest: ${st.longest} ${st.longest === 1 ? 'day' : 'days'}</span></div>` : ''}`));
  $('.tg-fflame', frag).onclick = () => openDaySheet([my && { ...my, mine: true }, o].filter(Boolean), 'friend', code);
  if (nudged) frag.append(h('div', 'tg-nudged big', `${esc(o.name)} is thinking of you. Read today?`));
  if (!o) {
    const b = h('button', 'pill solid wide', `${I.share} Copy the code again`);
    b.onclick = () => shareFriendLink(code);
    frag.append(b);
  } else {
    const myT = (f.nudges || []).some((n) => n.from === my?.id && n.to === o.id && n.day === ymd());
    if (!st.theirs) {
      const b = h('button', 'pill wide tg-nudge', myT ? 'Nudge sent today' : 'Send a quiet nudge');
      b.disabled = myT;
      b.onclick = async () => {
        b.disabled = true;
        try { await sendFriendNudge(code, o.id); b.textContent = 'Nudge sent today'; } catch (e) { b.disabled = false; ctx.toast(e.offline ? 'You’re offline' : 'Couldn’t send'); }
      };
      frag.append(b);
    }
    frag.append(recapCard([my, o].filter(Boolean), my?.id));
    const bd = badgesRow([my?.days || [], o.days || []]); if (bd) frag.append(bd);
    const sendV = h('button', 'pill wide tg-sendv', 'Send a verse');
    sendV.onclick = () => openSendVerse(ctx.votd(), code);
    frag.append(sendV);
    const dayHost = h('div', 'tg-dinline');
    frag.append(dayHost);
    openDaySheet([my && { ...my, mine: true }, o].filter(Boolean), 'friend', code, streakToday(), dayHost);
    const plans = o.plans || [];
    if (plans.length) frag.append(h('div', 'pl-sec', `${esc(o.name)}’s plans`));
    for (const p of plans) {
      const pct = Math.round(p.pct * 1000) / 10;
      const card = h('button', 'pl-card tg-fplan', `<div class="tg-ch"><div class="pl-name">${esc(p.name)}</div><span class="tg-ft ${esc(p.today)}">${esc(TODAY[p.today] || '')}</span></div>
        <div class="pl-prog"><div class="pl-bar"><i style="width:${pct}%;background:${esc(o.color)}"></i></div><span>${pct}%</span></div>`);
      card.onclick = () => go({ mode: 'friendplan', code, id: p.id });
      frag.append(card);
    }
  }
  const leave = h('button', 'tg-leave', o ? 'Remove friend' : 'Cancel invite');
  leave.onclick = () => {
    if (leave.dataset.sure) { removeFriend(code); stopTogether(); go({ mode: 'home' }); return; }
    leave.dataset.sure = '1'; leave.textContent = 'Tap again to remove';
    setTimeout(() => { delete leave.dataset.sure; leave.textContent = o ? 'Remove friend' : 'Cancel invite'; }, 4000);
  };
  frag.append(leave);
  list.replaceChildren(frag);
  if (!stopWatch) { stopWatch = watchFriend(code, () => {}); refreshFriend(code); }
}
function renderFriendPlan(list, f, id) {
  const o = friendOther(f), p = (o?.plans || []).find((x) => x.id === id);
  if (!o || !p) { tv = { mode: 'friend', code: f.code }; return renderFriend(list, f); }
  const d = p.d || {}, pct = Math.round(p.pct * 1000) / 10;
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(back(o.name, () => go({ mode: 'friend', code: f.code })));
  frag.append(top);
  const r = 46, c = 2 * Math.PI * r;
  frag.append(h('div', 'pl-hero', `<div class="pl-ring"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" class="track"/><circle cx="55" cy="55" r="${r}" class="fill${p.pct ? '' : ' zero'}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p.pct)}" style="stroke:${esc(o.color)}"/></svg><div><b>${Math.round(pct)}<small>%</small></b></div></div>
    <div class="pl-hero-t"><div class="pl-name big">${esc(p.name)}</div><div class="pl-meta"><span>${esc(o.name)} · ${esc(TODAY[p.today] || '')}</span></div></div>`));
  const [cD, cT] = d.ch || [0, 0], [mD, mT] = d.msg || [0, 0];
  const done = cT && mT ? `<b>${cD}<small>/${cT}</small></b><span>chapters · ${mD}/${mT} msgs</span>`
    : mT ? `<b>${mD}<small>/${mT}</small></b><span>messages done</span>`
    : cT ? `<b>${cD.toLocaleString()}<small>/${cT.toLocaleString()}</small></b><span>chapters done</span>`
    : `<b>${pct}<small>%</small></b><span>done</span>`;
  const fin = d.end ? `<b>${esc(fmtDay(d.end, { month: 'short', day: 'numeric' }))}</b><span>${esc(d.end.slice(0, 4))} · finish</span>` : '';
  frag.append(h('div', 'pl-stats', `<div>${done}</div>${d.pace ? `<div><b>${esc(d.pace.split(' ')[0])}</b><span>${esc(d.pace.split(' ').slice(1).join(' '))}</span></div>` : ''}${fin ? `<div>${fin}</div>` : ''}`));
  const rows = [];
  if (d.scope) rows.push(['Includes', d.scope + (d.ls === 'paired' ? ' + Life-study' : '')]);
  if (d.start) rows.push(['Started', fmtDay(d.start)]);
  if (d.week) rows.push(['Reading days', d.week >= 7 ? 'Every day' : `${d.week} days a week`]);
  if (d.ahead) rows.push(['Pace', `${d.ahead} ${d.ahead === 1 ? 'day' : 'days'} ahead`]);
  else if (d.behind) rows.push(['Pace', `${d.behind} ${d.behind === 1 ? 'day' : 'days'} behind`]);
  const days = new Set(o.days || []);
  if (d.start) { const n = [...days].filter((x) => x >= d.start).length; rows.push(['Days read since start', String(n)]); }
  if (rows.length) frag.append(h('div', 'pl-card tg-fdetail', rows.map(([k, v]) => `<div class="tg-fd"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')));
  if (!p.d) frag.append(h('p', 'tg-note pad', `More details will show once ${esc(o.name)} opens the app again.`));
  list.replaceChildren(frag);
}
function renderFriendJoin(list) {
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => go({ mode: 'home' })));
  if (!me()) { frag.append(h('div', 'pl-step', '<b>Add a friend</b><span>Choose a name your friend will see.</span>'), profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  const code = tv.code;
  if (!validCode(code)) { frag.append(h('div', 'tg-err', 'That code doesn’t look right.')); list.replaceChildren(frag); return; }
  if (getFriend(code)) { go({ mode: 'friend', code }); return; }
  const box = h('div', 'tg-form'), err = h('div', 'tg-err'); err.hidden = true;
  const msg = h('div', 'tg-first', 'Looking…');
  box.append(msg, err);
  frag.append(box);
  list.replaceChildren(frag);
  previewFriend(code).then((st) => {
    const o = st?.members?.[0];
    if (!st || !o) { msg.remove(); err.hidden = false; err.textContent = 'This invite no longer exists.'; return; }
    if (st.members.length >= 2) { msg.remove(); err.hidden = false; err.textContent = 'This invite was already used.'; return; }
    msg.replaceWith(h('div', 'tg-fhero', `${avatar(o, 'lg')}<div class="pl-name big">${esc(o.name)} wants to read with you</div><div class="pl-meta"><span>Keep a streak together by both reading each day.</span></div>`));
    const b = h('button', 'pill solid wide', 'Accept');
    b.onclick = async () => {
      b.disabled = true; b.textContent = 'Adding…';
      try { const f = await acceptFriend(code); if (!f) throw new Error('This invite no longer exists.'); go({ mode: 'friend', code }); }
      catch (e) { b.disabled = false; b.textContent = 'Accept'; err.hidden = false; err.textContent = e.offline ? 'You’re offline. Adding a friend needs a connection.' : e.message; }
    };
    box.insertBefore(b, err);
  }).catch((e) => { msg.remove(); err.hidden = false; err.textContent = e.offline ? 'You’re offline. Adding a friend needs a connection.' : e.message; });
}
export { kick };


// ---------- Milestones (quiet badges, nothing to rank) ----------
function badgesRow(lists) {
  const { earned } = milestones(lists);
  if (!earned.length) return null;
  const row = h('div', 'tg-badges');
  for (const n of earned) row.append(h('div', 'tg-badge', `<b>${n}</b><span>days together</span>`));
  return row;
}

// ---------- Verse cards ----------
const keyRef = (key) => { const [b, c, v] = String(key).split('.'); return `${getBook(b)?.name || b} ${c}:${v}`; };
function verseCard(k) {
  const card = h('div', 'pl-card tg-vcard');
  card.innerHTML = `<div class="tg-fl">${avatar({ name: k.name, color: k.color })}<div><div class="pl-name">${esc(k.name)}</div><div class="pl-meta"><span>sent you a verse</span></div></div></div>
    <div class="tg-vt"></div><div class="tg-vr">${esc(keyRef(k.ref))}</div>${k.note ? `<div class="tg-vn">${esc(k.note)}</div>` : ''}
    <div class="tg-invb"><button class="pill solid">Read</button><button class="pill">Dismiss</button></div>`;
  ctx.verseText(k.ref).then((t) => { $('.tg-vt', card).innerHTML = t; }).catch(() => {});
  const [open, no] = card.querySelectorAll('button');
  open.onclick = () => ctx.openVerse(k.ref);
  no.onclick = () => dismissCard(k.id);
  return card;
}
// Sheet: preview the verse, pick a friend, add a short note, send. friendCode preselects a friend.
export function openSendVerse(key, friendCode) {
  const fs = friendsList().filter((f) => friendOther(f) && !f.gone);
  if (!fs.length) { ctx.toast('Add a friend first'); return; }
  let pick = fs.find((f) => f.code === friendCode)?.code || (fs.length === 1 ? fs[0].code : null);
  const box = h('div', 'tg-sheet tg-send');
  box.append(h('div', 'tg-sh-t', 'Send a verse'));
  const prev = h('div', 'tg-vprev', `<div class="tg-vt"></div><div class="tg-vr">${esc(keyRef(key))}</div>`);
  ctx.verseText(key).then((t) => { $('.tg-vt', prev).innerHTML = t; }).catch(() => {});
  box.append(prev);
  if (fs.length > 1 || !friendCode) {
    for (const f of fs) {
      const o = friendOther(f);
      const r = h('button', 'tg-invrow' + (pick === f.code ? ' sent' : ''), `${avatar(o)}<b>${esc(o.name)}</b><em class="st">${pick === f.code ? 'To' : ''}</em>`);
      r.onclick = () => { pick = f.code; box.querySelectorAll('.tg-invrow').forEach((x) => { x.classList.remove('sent'); $('.st', x).textContent = ''; }); r.classList.add('sent'); $('.st', r).textContent = 'To'; send.disabled = false; };
      box.append(r);
    }
  }
  const note = h('input', 'pf-input'); note.maxLength = 140; note.placeholder = 'Add a note';
  const send = h('button', 'pill solid wide', 'Send');
  send.disabled = !pick;
  send.onclick = async () => {
    const f = getFriend(pick), o = f && friendOther(f); if (!o) return;
    send.disabled = true; send.textContent = 'Sending…';
    try { await sendCard(f.code, o.id, key, note.value); ctx.closeSheet(); ctx.toast(`Sent to ${o.name}`); }
    catch (e) { send.disabled = false; send.textContent = 'Send'; ctx.toast(e.offline ? 'You’re offline' : e.status === 404 ? 'Needs the latest SQL' : e.status === 429 ? 'Too many today' : 'Couldn’t send'); }
  };
  box.append(note, send);
  ctx.openSheet(box, 'half');
}

// ---------- Challenges ----------
function ring(pct, done, size = 120) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return `<svg class="tg-ring${done ? ' done' : ''}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fg" stroke-dasharray="${(c * Math.min(1, pct)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${done ? `<path d="M${size * 0.36} ${size * 0.52}l${size * 0.1} ${size * 0.1} ${size * 0.18}-${size * 0.2}" class="ck"/>` : ''}</svg>`;
}
const chWord = (st) => st.all ? 'Finished together' : st.over ? 'Ended' : `${st.daysLeft} ${st.daysLeft === 1 ? 'day' : 'days'} left`;
function challengeCard(c) {
  const st = challengeStatus(c), others = (c.members || []).filter((x) => x.id !== challengeMe(c)?.id);
  const card = h('button', 'pl-card tg-card tg-fcard');
  card.innerHTML = `<div class="tg-ch"><div class="tg-fl"><span class="tg-avs">${(c.members || []).slice(0, 4).map((x) => avatar(x, 'sm')).join('')}</span><div><div class="pl-name">${esc(challengeTitle(c))}</div><div class="pl-meta"><span>${esc(others.length ? nameList(others) + ' · ' : '')}${esc(chWord(st))}</span></div></div></div>
    <span class="tg-flame">${ring(st.pct, st.all, 44)}</span></div>${c.gone ? '<div class="tg-err">You are no longer in this challenge.</div>' : ''}`;
  card.onclick = () => go({ mode: 'challenge', code: c.code });
  return card;
}
function renderChallenge(list, c) {
  const code = c.code, st = challengeStatus(c), my = challengeMe(c);
  const frag = document.createDocumentFragment();
  const top = h('div', 'pl-topbar');
  top.append(back('Together', () => { stopTogether(); go({ mode: 'home' }); }));
  frag.append(top);
  const sl = syncLine(); if (sl) frag.append(sl);
  if (c.gone) frag.append(h('div', 'tg-err', 'You are no longer in this challenge.'));
  frag.append(h('div', 'tg-fhero', `<div class="tg-chring">${ring(st.pct, st.all)}<b>${Math.round(st.pct * 100)}%</b></div>
    <div class="pl-name big">${esc(challengeTitle(c))}</div><div class="pl-meta"><span>${esc(chWord(st))}</span></div>`));
  const rows = h('div', 'tg-chrows');
  for (const x of st.who) {
    const w = st.total ? Math.min(100, Math.round((x.n / st.total) * 100)) : 0;
    rows.append(h('div', 'tg-chr', `${avatar(x)}<span class="tg-rn">${esc(x.id === my?.id ? 'You' : x.name)}</span><span class="pl-bar"><i style="width:${w}%;background:${esc(x.color)}"></i></span><span class="tg-rc">${x.full ? '✓' : `${Math.min(x.n, st.total)}/${st.total}`}</span>`));
  }
  frag.append(rows);
  if (!st.over) { const ib = inviteButton('challenge', code, challengeTitle(c)); if (ib) frag.append(ib); }
  const leave = h('button', 'tg-leave', 'Leave challenge');
  leave.onclick = () => {
    if (leave.dataset.sure) { leaveChallenge(code); stopTogether(); go({ mode: 'home' }); return; }
    leave.dataset.sure = '1'; leave.textContent = 'Tap again to leave';
    setTimeout(() => { delete leave.dataset.sure; leave.textContent = 'Leave challenge'; }, 4000);
  };
  frag.append(leave);
  list.replaceChildren(frag);
  if (!stopWatch) { stopWatch = watchChallenge(code, () => {}); refreshChallenge(code); }
}
function renderChallengeNew(list) {
  const frag = document.createDocumentFragment();
  frag.append(back('Together', () => go({ mode: 'home' })));
  if (!me()) { frag.append(h('div', 'pl-step', '<b>Challenge</b><span>Choose a name the others will see.</span>'), profileForm(() => ctx.rerender())); list.replaceChildren(frag); return; }
  frag.append(h('div', 'pl-step', '<b>Start a challenge</b><span>One week, one book.</span>'));
  const sel = h('select', 'pf-input tg-bsel');
  for (const b of getBooks()) { const o = h('option', '', esc(b.name)); o.value = b.id; sel.append(o); }
  sel.value = tv.book || 'Php'; sel.onchange = () => { tv.book = sel.value; };
  const fs = friendsList().filter((f) => friendOther(f) && !f.gone);
  const picked = new Set(tv.picked || []);
  const box = h('div', 'tg-sheet');
  for (const f of fs) {
    const o = friendOther(f);
    const r = h('button', 'tg-invrow' + (picked.has(f.code) ? ' sent' : ''), `${avatar(o)}<b>${esc(o.name)}</b><em class="st">${picked.has(f.code) ? 'Added' : 'Add'}</em>`);
    r.onclick = () => { picked.has(f.code) ? picked.delete(f.code) : picked.add(f.code); tv.picked = [...picked]; r.classList.toggle('sent', picked.has(f.code)); $('.st', r).textContent = picked.has(f.code) ? 'Added' : 'Add'; };
    box.append(r);
  }
  const err = h('div', 'tg-err'); err.hidden = true;
  const go2 = h('button', 'pill solid wide', 'Start');
  go2.onclick = async () => {
    go2.disabled = true; go2.textContent = 'Starting…'; err.hidden = true;
    try {
      const code = await createChallenge(sel.value);
      if (picked.size) await inviteFriendsTo('challenge', code, getBook(sel.value)?.name || '', [...picked]).catch(() => ctx.toast('Couldn’t send every invite'));
      go({ mode: 'challenge', code });
    } catch (e) { go2.disabled = false; go2.textContent = 'Start'; err.hidden = false; err.textContent = e.offline ? 'You’re offline.' : e.status === 404 ? 'Needs the latest SQL' : 'Couldn’t start the challenge.'; }
  };
  frag.append(sel, box, err, go2);
  list.replaceChildren(frag);
}
