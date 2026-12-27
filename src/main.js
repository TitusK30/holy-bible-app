import './install.js';
import './gate.js';
import './style.css';
import './theme-bright.css';
import './theme-bright-dark.css';
import './celebrate.js';
import {
  loadBooks, getBooks, getBook, loadText, loadOrig, lookupLex, tokenize, alignTokens,
  safeInline, plainText, approxTokens, hasRV, loadFootnotes, loadOutline, loadContext, loadBookSummary, fmtTranslit, forgetData,
} from './data.js';
import { describeMorph } from './morph.js';
import {
  COLORS, getVerseHL, setVerseHL, migrateVerseHL, getNotes, addNote, editNote, deleteNote, restoreNote, allNotes,
  readDate, toggleRead, setReadMany, setLsReadMany, readCount, lsReadDate, toggleLsRead, lsReadCount, lsReadTotal, getLsHL, setLsHL, migrateLs, remapLs, topicsList, getTopic, createTopic, updateTopic, deleteTopic, restoreTopic, addToTopic, removeFromTopic, exportAll, importAll, onRestore, fmtDate, hasBM, setBM, bookmarksList, lsBMFor, lsBMAt, setLsBM, lsBMList,
  prayersList, getPrayer, addPrayer, editPrayer, toggleAmen, deletePrayer, addPrayerNote, editPrayerNote, deletePrayerNote, onReadChange, lsSecDates, setLsSections, lsPartly,
  fnKey, getFnHL, setFnHL, xnotesList, getXNote, addXNote, editXNote, deleteXNote, restoreXNote, xnotesFor,
} from './user.js';
import {
  initViews, THEMES, renderPlans, resetPlansView, newPlanForGroup, renderSettings as renderSettingsView, resetSettingsView,
  nextInPlan, unitText, openUnit, FONTS, plansEditing, plansDoneSubmit, showPlanDetail, showPlanEdit,
} from './views.js';
import { SECTIONS, sectionOf, verseOfTheDay } from './meta.js';
import { autoSync, dataFetch } from './offline.js';
import { linkRefs } from './reflink.js';
import { getThemes, themeEdited, themeEditState, saveThemeEdit, resetTheme, useNewVersion, useMyEdit, originalTheme, themesUpdateAvailable, openThemeSheet } from './themes.js';
import { lsMap, lsBook, lsForChapter, loadMessage, parseRef, parseMsg, refSpec, renderBlocks, spans, lsSec, secsOf, lsShort, forgetLs } from './ls.js';
import { partLabel, getPlan, listenStops, appDayOf, addDays, dateOf, plansList, planStatus, unitDone } from './plans.js';
import { whereIs } from './story/where.js';
import { streakChips } from './streak.js';
import { startTogether } from './together.js';
import { startPush } from './notify.js';
import { swipeToDelete } from './swipe.js';
import { renderSongs, resetSongs, findSong, queueSong } from './songs.js';
import './songs.css';
import './chat.css';
import { initChat, renderChat, chatEnabled, reloadChatCfg } from './chat.js';
import { initTogether, renderTogether, resetTogetherView, createWithPlan, openJoin, togetherEditing, stopTogether } from './together-view.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- State ----------
const DEFAULTS = { votd: true, fs: 20, theme: 'night', source: 'rcv', hints: false, tapOrig: true, inline: false, lh: 1.62, font: 'garamond', margin: 'medium', align: 'left' };
const settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('settings') || '{}') };
const saveSettings = () => localStorage.setItem('settings', JSON.stringify(settings));
let pos = JSON.parse(localStorage.getItem('pos') || 'null') || { book: 'Jhn', ch: 1 };
const savePos = () => localStorage.setItem('pos', JSON.stringify(pos));
// Resume: remember the verse at the top of the screen (plus how far into it) so the app reopens on the same line.
let listenFrom = null; // where a bookmark/jump landed: audio starts there while it is still on screen
let lsListenFrom = null;
let resumeAt = pos.rv ? { book: pos.book, ch: pos.ch, v: pos.rv, off: pos.ro || 0 } : null;
function saveScroll() {
  if (resumeAt) return; // still restoring
  const pane = panes[1], st = pane.scrollTop;
  let hit = null;
  for (const ve of pane.querySelectorAll('.verse')) { if (ve.offsetTop + ve.offsetHeight > st + 70) { hit = ve; break; } }
  pos = { book: pos.book, ch: pos.ch, rv: hit ? +hit.dataset.v : 0, ro: hit ? Math.round(st - hit.offsetTop) : 0 };
  savePos();
}

// ---------- Theme & type ----------
function applySettings() {
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = settings.theme === 'auto' ? (dark ? 'night' : 'paper') : settings.theme;
  // "Bright Dark" is the Bright theme with dark colours on top (theme-bright-dark.css).
  root.dataset.theme = theme === 'bright-dark' ? 'bright' : theme;
  if (theme === 'bright-dark') root.dataset.shade = 'dark'; else delete root.dataset.shade;
  root.style.setProperty('--fs', settings.fs + 'px');
  root.style.setProperty('--lh', settings.lh);
  root.style.setProperty('--ts', settings.ts || 1);
  root.style.setProperty('--read', (FONTS.find((f) => f[0] === settings.font) || FONTS[0])[2]);
  root.dataset.margin = settings.margin || 'medium';
  root.dataset.align = settings.align || 'left';
  root.dataset.font = settings.font || 'garamond';
  document.body.classList.toggle('hint', settings.hints && settings.tapOrig !== false);
  document.body.classList.toggle('no-tap-orig', settings.tapOrig === false);
  document.body.classList.toggle('no-votd', settings.votd === false);
  setStatusBar();
}
// Status bar (iPhone home-screen app, iOS 26+): iOS paints the strip behind the clock itself,
// taking the colour of the solid full-width fixed element just below it (the top bar or an open
// page). It only looks again when such a layer appears or goes away, so after a theme change a
// thin solid strip (.ts-cover) is put at the very top for a moment: iOS picks up the new colour
// from it, then again from the bar underneath when it is removed. No reload.
let tsTimer = 0, tsBg = '';
function refreshTopStrip() {
  clearTimeout(tsTimer);
  document.querySelectorAll('.ts-cover').forEach((e) => e.remove());
  const el = document.createElement('div');
  el.className = 'ts-cover';
  el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  tsTimer = setTimeout(() => el.remove(), 700);
}
function setStatusBar() {
  const root = document.documentElement;
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  root.style.background = bg;
  const m = document.querySelector('meta[name="theme-color"]');
  if (m && m.content.toLowerCase() !== bg.toLowerCase()) m.content = bg;
  if (bg !== tsBg) { tsBg = bg; refreshTopStrip(); }
}
localStorage.removeItem('topStrip');
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshTopStrip(); });
window.addEventListener('pageshow', () => refreshTopStrip());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);

// ---------- Navigation helpers ----------
function step(book, ch, dir) {
  const b = getBook(book);
  let c = ch + dir;
  if (c >= 1 && c <= b.chapters) return { book, ch: c };
  const nb = getBooks()[b.index + dir];
  if (!nb) return null;
  return { book: nb.id, ch: dir > 0 ? 1 : nb.chapters };
}
const refLabel = (book, ch, v) => `${getBook(book).name} ${ch}${v ? ':' + v : ''}`;

// ---------- Chapter rendering ----------
// One book-outline heading: "I. God's Creation" with its range under it, sized by level.
// An aside (it.x), like Luke's "(Denied by Peter)", has no label and sits in parentheses.
const outlineHead = (it) => {
  const t = esc(it.t).replace(/ — /g, '\u00a0— ');
  const r = it.r ? `<div class="ol-r">${esc(it.r)}</div>` : '';
  return h('div', `ol-head ol-${Math.min(it.l, 4)}${it.x ? ' ol-x' : ''}`, it.x
    ? `<div class="ol-t">(${t})</div>${r}`
    : `<div class="ol-t"><span class="ol-n">${esc(it.n)}</span> ${t}</div>${r}`);
};
const bmFlag = () => h('button', 'bm-flag', '<svg viewBox="0 0 24 24"><path d="M7.5 3h9v18l-4.5-3.6L7.5 21z"/></svg>');
function repaintBM(book, ch, v) {
  for (const ve of document.querySelectorAll(`.chapter[data-book="${book}"][data-ch="${ch}"] .verse[data-v="${v}"]`)) {
    const f = ve.querySelector('.bm-flag');
    if (hasBM(book, ch, v) && !f) ve.append(bmFlag());
    else if (!hasBM(book, ch, v) && f) f.remove();
  }
}
async function renderChapter(book, ch) {
  const el = h('article', 'chapter');
  el.dataset.book = book;
  el.dataset.ch = ch;
  const b = getBook(book);
  const wantFn = settings.source === 'rcv' && settings.fn !== false;
  const wantOl = settings.outline !== false;
  const [text, orig, kjv, lsList, fns, outline, ctx] = await Promise.all([
    loadText(settings.source, book), loadOrig(book).catch(() => null),
    settings.source === 'kjv' ? null : loadText('kjv', book),
    lsForChapter(book, ch).catch(() => []),
    wantFn ? loadFootnotes(book) : null,
    wantOl ? loadOutline(book) : null,
    loadContext(book, ch),
  ]);
  const verses = text.chapters[ch - 1] || [];
  const kjvVerses = kjv?.chapters[ch - 1] || [];
  const words = orig?.chapters[ch - 1] || [];
  const title = ch === 1 && text.title ? text.title : b.name;
  el.append(verseStrip(verses.length));
  const head = h('div', 'chap-head', `<div class="book">${esc(title)}</div><div class="num">${ch}</div><div class="rule"></div>`);
  el.append(head);
  if (ch === 1 && text.info?.length) el.append(h('div', 'book-info', text.info.map((x) => `<p>${linkRefs(safeInline(x), book)}</p>`).join('')));
  // Context (a short overview of the chapter) sits beside the Life-study pill, in one centered row
  const pills = h('div', 'chap-pills');
  if (ctx) {
    const cp = h('button', 'ctx-pill', `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2l-1.7 3.9-3.9 1.7 1.7-3.9z"/></svg>Context`);
    cp.onclick = () => openContext(book, ch, ctx);
    pills.append(cp);
  }
  if (lsList.length) {
    const pill = h('button', 'ls-pill', `<svg viewBox="0 0 24 24"><path d="M5 5.5C7.5 4.5 10 4.7 12 6.2c2-1.5 4.5-1.7 7-.7V18c-2.5-1-5-.8-7 .7-2-1.5-4.5-1.7-7-.7z M12 6.2V18.7"/></svg>Life-study · ${lsList.length === 1 ? 'Message ' + lsList[0].n : lsList.length + ' messages'}`);
    pill.onclick = () => openLsList(book, ch, lsList);
    pills.append(pill);
  }
  if (pills.children.length) el.append(pills);
  const headings = text.headings || {};
  const notes = text.notes || {};
  // a subject shared by two books ("Subject of 1 & 2 Samuel:") gets its label above it
  if (ch === 1 && text.subject) el.append(h('div', 'subject', (text.subjectLabel ? `<span class="subject-of">${esc(text.subjectLabel)}</span>` : '') + safeInline(text.subject)));
  if (text.subjects?.[ch]) el.append(h('div', 'subject', safeInline(text.subjects[ch])));
  const isHeb = b.t === 'OT';
  const olAt = {};
  for (const it of outline?.items || []) if (it.c === ch) (olAt[it.v] ||= []).push(it);
  verses.forEach((vt, i) => {
    const v = i + 1;
    for (const it of olAt[v] || []) el.append(outlineHead(it));
    const heads = headings[`${ch}:${v}`] || [];
    // a Psalm's title carries its own footnotes (stored as verse 0); Psalm 119 has only the "Aleph" note
    const fn0 = v === 1 ? fns?.[`${ch}:0`] : null;
    if (fn0?.length) el.append(psalmTitle(heads[0] ?? fn0[0].w, fn0));
    for (const line of fn0?.length ? heads.slice(1) : heads) el.append(h('div', 'outline', safeInline(line)));
    const ve = h('p', 'verse');
    ve.dataset.v = v;
    const vn = h('span', 'vn', String(v));
    ve.append(vn);
    if (hasBM(book, ch, v)) ve.append(bmFlag());
    const tagged = /\[[GH]\d+\]/.test(vt);
    const toks = tagged ? alignTokens(tokenize(vt), words[i]) : approxTokens(vt, kjvVerses[i], words[i]);
    let html = '';
    const fnAt = fns ? placeFootnotes(toks, fns[`${ch}:${v}`]) : null;
    toks.forEach((t, ti) => {
      for (const k of fnAt?.get(ti) || []) html += fnMark(fns[`${ch}:${v}`][k], k);
      const inner = safeInline(t.text);
      if (t.strongs?.length) html += `<span class="w" data-t="${ti}">${inner}</span>`;
      else html += inner;
    });
    for (const k of fnAt?.get(-1) || []) html += fnMark(fns[`${ch}:${v}`][k], k);
    const span = h('span', 'vt', html);
    span._tokens = toks;
    ve.append(span);
    for (const n of notes[`${ch}:${v}`] || []) {
      const m = h('span', 'nt', esc(n.k));
      m._note = n;
      ve.append(m);
    }
    if (settings.inline && words[i]?.length) {
      ve.append(h('span', 'inline-orig' + (isHeb ? ' heb' : ''), esc(words[i].filter((w) => w[5] !== 2).map((w) => w[0]).join(' '))));
    }
    decorateVerse(ve, book, ch, v);
    el.append(ve);
  });
  chapSetup(el, book, ch);
  const nx = step(book, ch, 1);
  const mark = h('button', 'mark-read');
  mark.dataset.book = book; mark.dataset.ch = ch;
  paintMark(mark);
  el.append(mark);
  const planSlot = h('div', 'plan-slot');
  el.append(planSlot);
  paintPlanSlot(planSlot, mark, book, ch);
  el.append(chapNav(book, ch));
  return el;
}

// "1 • • • 5 • • • • 10 …": one marker per verse, a number on 1 and every 5th. Tap to jump.
function verseStrip(n) {
  const s = h('nav', 'vstrip');
  s.setAttribute('aria-label', 'Verses');
  let html = '';
  for (let v = 1; v <= n; v++) {
    html += v === 1 || v % 5 === 0
      ? `<button class="vs-n" data-jump="${v}" aria-label="Verse ${v}">${v}</button>`
      : `<button class="vs-d" data-jump="${v}" aria-label="Verse ${v}"><i></i></button>`;
  }
  s.innerHTML = html;
  return s;
}

// End of chapter:  ‹ (3) James (5) ›
function chapNav(book, ch) {
  const pv = step(book, ch, -1), nx = step(book, ch, 1);
  const chev = (d, t) => `<button class="cn-chev" data-go="${d}" aria-label="${d < 0 ? 'Previous' : 'Next'} chapter"${t ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
  const circ = (d, t) => t
    ? `<button class="cn-num" data-go="${d}" aria-label="${esc(refLabel(t.book, t.ch))}">${t.ch}${t.book !== book ? `<small>${esc(getBook(t.book).name)}</small>` : ''}</button>`
    : '<span class="cn-num ghost"></span>';
  const name = getBook(book).name;
  return h('nav', 'chap-nav', `${chev(-1, pv)}${circ(-1, pv)}<span class="cn-book${name.length > 9 ? ' long' : ''}">${esc(name)}</span>${circ(1, nx)}${chev(1, nx)}`);
}

// Put each footnote / cross-reference letter just before the word it belongs to.
const fnNorm = (x) => plainText(x).toLowerCase().replace(/[^a-z0-9]/g, '');
function placeFootnotes(toks, list) {
  const at = new Map();
  if (!list?.length) return at;
  const add = (i, k) => { if (!at.has(i)) at.set(i, []); at.get(i).push(k); };
  let from = 0;
  list.forEach((n, k) => {
    const target = fnNorm((n.w || '').split(/\s+/)[0] || '');
    let found = -1;
    if (target) {
      for (let i = from; i < toks.length && found < 0; i++) if (fnNorm(toks[i].text) === target) found = i;
      if (found < 0) for (let i = from; i < toks.length && found < 0; i++) if (fnNorm(toks[i].text).startsWith(target)) found = i;
    }
    if (found < 0) add(-1, k); else { add(found, k); from = found; }
  });
  return at;
}
// A Psalm title line with its footnote letters placed before their words, like a verse.
function psalmTitle(line, list) {
  const toks = String(line).split(/\s+/).filter(Boolean).map((text) => ({ text }));
  const at = placeFootnotes(toks, list);
  // a note whose word isn't found (Psalm 119's "א (Aleph)") goes at the start of the line
  let html = (at.get(-1) || []).map((k) => fnMark(list[k], k)).join('');
  toks.forEach((t, i) => { html += (i ? ' ' : '') + (at.get(i) || []).map((k) => fnMark(list[k], k)).join('') + safeInline(t.text); });
  return h('div', 'outline ps-title', html);
}
const fnMark = (n, k) => `<sup class="fn${n.t ? '' : ' ref-only'}" data-k="${k}">${esc(n.m)}</sup>`;

async function openFootnote(book, ch, v, k, opts = {}) {
  const list = (await loadFootnotes(book))[`${ch}:${v}`] || [];
  if (!list.length) return;
  if (opts.mark != null) k = Math.max(0, list.findIndex((n) => n.m === opts.mark));
  const box = h('div', 'fn-sheet');
  box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, v))}</span><span class="lang">Footnotes</span>`));
  let focus = null;
  list.forEach((n, i) => {
    const item = h('div', 'fn-item' + (i === k ? ' on' : ''));
    item.append(h('div', 'fn-head', `<span class="fn-m">${esc(n.m)}</span><span class="fn-w">${esc(n.w)}</span>`));
    if (n.r) item.append(h('div', 'fn-refs', n.r));
    if (n.t) item.append(h('div', 'fn-text', n.t));
    if (i === k) focus = item;
    box.append(item);
    fnSetup(item, { book, ch, v, m: n.m });
  });
  box.addEventListener('click', fnLinkClick);
  fnSelectable(box);
  openSheet(box);
  if (focus && k > 0) requestAnimationFrame(() => { sheetBody.scrollTop = focus.offsetTop - 12; });
  if (focus && opts.flash) fnFlash(focus, opts.flash[0], opts.flash[1]);
}

// ---------- Peek: a small card that slides up over the sheet for a reference or a footnote ----------
const peeks = [];
let peekScrim = null;
// After a tap on a gray background closes a pop-up, the phone still sends a click to whatever was
// underneath (a word, verse or footnote). Swallow that follow-up tap so the background only closes.
let ghostUntil = 0;
const swallowGhost = () => { ghostUntil = performance.now() + 500; };
for (const ev of ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchend']) {
  addEventListener(ev, (e) => {
    if (performance.now() < ghostUntil && !e.target.closest?.('.peek-scrim.on, #scrim.on, #drawer-scrim.on, .tp-scrim, #pl-scrim.on')) {
      e.preventDefault(); e.stopPropagation();
      if (ev === 'click') ghostUntil = 0;
    }
  }, { capture: true, passive: false });
}
function closePeek(all = false) {
  if (fnSel && fnSel.item.closest('.peek')) fnClearSel();
  do {
    const p = peeks.pop();
    if (!p) break;
    p.classList.remove('on');
    setTimeout(() => p.remove(), 380);
  } while (all);
  if (!peeks.length && peekScrim) peekScrim.classList.remove('on');
  // the gray layer drops back under the pop-up that is now on top, so that one can be tapped again
  else if (peekScrim) peekScrim.style.zIndex = 60 + (peeks.length - 1) * 2;
}
function openPeek(content, foot) {
  if (!peekScrim) {
    peekScrim = h('div', 'peek-scrim', '<i class="scrim-cap"></i>');
    peekScrim.addEventListener('pointerup', (e) => { e.preventDefault(); swallowGhost(); closePeek(); });
    document.body.append(peekScrim);
  }
  const p = h('section', 'peek');
  p.style.zIndex = 61 + peeks.length * 2;
  peekScrim.style.zIndex = 60 + peeks.length * 2;
  const grab = h('div', 'peek-grab', '<span></span>');
  const body = h('div', 'peek-body');
  body.append(content);
  p.append(grab, body);
  if (foot) p.append(foot);
  // cross-reference trail: a peek opened over another peek gets a back arrow that retraces one step
  const prev = peeks[peeks.length - 1];
  if (prev) {
    const pt = prev.querySelector('.peek-title, .peek-kicker');
    const label = (pt?.firstChild?.textContent || pt?.textContent || '').trim();
    const back = h('button', 'peek-back', `<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg><span>${esc(label || 'Back')}</span><b>${peeks.length + 1}</b>`);
    back.setAttribute('aria-label', 'Back' + (label ? ' to ' + label : ''));
    back.addEventListener('click', (e) => { e.stopPropagation(); closePeek(); });
    p.append(back);
  }
  // drag the handle down (or tap it) to close
  let y0 = null, dy = 0;
  grab.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; p.classList.add('dragging'); }, { passive: true });
  grab.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); p.style.transform = `translateY(${dy}px)`; }, { passive: true });
  grab.addEventListener('touchend', () => { p.classList.remove('dragging'); p.style.transform = ''; if (dy > 60) closePeek(); y0 = null; });
  grab.addEventListener('click', () => { if (dy < 5) closePeek(); });
  // scrolling the content (either way, even past the top) only scrolls it: only the handle closes
  body.addEventListener('click', fnLinkClick);
  document.body.append(p);
  peeks.push(p);
  requestAnimationFrame(() => { peekScrim.classList.add('on'); p.classList.add('on'); });
  return p;
}

// ---------- Context: a short overview of the chapter, in a pop-up over the reader ----------
// Text comes from public/data/context.json: **bold** and {c:v} / {c:v-w} links (same book, tap = verse peek).
function ctxInline(t, book) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\{(\d+):(\d+)(?:-(\d+))?\}/g, (_, c, v, w) => `<a class="ctx-ref" data-r="${book}.${c}.${v}">${c}:${v}${w ? '-' + w : ''}</a>`);
}
function openContext(book, ch, ctx) {
  const box = h('div', 'ctx');
  box.append(h('div', 'peek-kicker', `${esc(refLabel(book, ch))} · Context`));
  box.append(h('div', 'ctx-theme', esc(ctx.theme)));
  box.append(h('p', 'ctx-intro', ctxInline(ctx.intro, book)));
  const ul = h('ul', 'ctx-points');
  ctx.points.forEach((pt, i) => { const li = h('li', '', ctxInline(pt, book)); li.style.setProperty('--i', i); ul.append(li); });
  box.append(ul);
  if (ctx.keys?.length) box.append(ctxKeys(ctx.keys, book));
  if (ctx.watch) box.append(h('div', 'ctx-watch', `<div class="ctx-h">As you read</div><p>${ctxInline(ctx.watch, book)}</p>`));
  const foot = h('div', 'peek-foot');
  const go = h('button', 'peek-go', `Start reading <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`);
  go.onclick = () => closePeek(true);
  foot.append(go);
  openPeek(box, foot);
  peeks[peeks.length - 1].classList.add('peek-tall', 'ctx-peek');
}

function ctxKeys(list, book) {
  const keys = h('div', 'ctx-keys', '<div class="ctx-h">Key verses</div>');
  const row = h('div', 'ctx-key-row');
  for (const k of list) row.insertAdjacentHTML('beforeend', ctxInline(`{${k}}`, book).replace('class="ctx-ref"', 'class="ctx-key"'));
  keys.append(row);
  return keys;
}
// Whole-book Summary (from the Bible page): facts, the situation, why it matters, the chapters' flow
function openBookSummary(book, sm) {
  const box = h('div', 'ctx bsum');
  box.append(h('div', 'peek-kicker', `${esc(getBook(book).name)} · Summary`));
  box.append(h('div', 'ctx-theme', esc(sm.subject)));
  box.append(h('div', 'bs-facts', sm.facts.map(([k, v]) => `<div class="bs-k">${esc(k)}</div><div class="bs-v">${ctxInline(v, book)}</div>`).join('')));
  box.append(h('div', 'ctx-h', 'The situation'));
  const ul = h('ul', 'ctx-points');
  sm.situation.forEach((pt, i) => { const li = h('li', '', ctxInline(pt, book)); li.style.setProperty('--i', i); ul.append(li); });
  box.append(ul);
  box.append(h('div', 'ctx-watch bs-why', `<div class="ctx-h">Why it matters</div><p>${ctxInline(sm.why, book)}</p>`));
  if (sm.flow?.length) {
    const fl = h('div', 'bs-flow bs-collapsed', '<button class="ctx-h bs-flow-h" aria-expanded="false">The flow<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>');
    const fh = fl.firstChild;
    fh.onclick = () => { const c = fl.classList.toggle('bs-collapsed'); fh.setAttribute('aria-expanded', String(!c)); };
    sm.flow.forEach((t, i) => {
      const r = h('button', 'bs-ch', `<i>${i + 1}</i><span>${esc(t)}</span><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`);
      r.onclick = () => { closePeek(true); closePanel(booksPanel); show(book, i + 1); };
      fl.append(r);
    });
    box.append(fl);
  }
  if (sm.keys?.length) box.append(ctxKeys(sm.keys, book));
  const foot = h('div', 'peek-foot');
  const go = h('button', 'peek-go', `Start reading <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`);
  go.onclick = () => { closePeek(true); closePanel(booksPanel); show(book, 1); };
  foot.append(go);
  openPeek(box, foot);
  peeks[peeks.length - 1].classList.add('peek-tall', 'ctx-peek');
}

// Verse range from a reference label like "John 2:1-11", "vv. 32-33" or "21"
function refRange(label, v) {
  const t = label.replace(/\u00a0/g, ' ').trim();
  if (/\d+:\d+\s*[-–—]\s*\d+:\d+/.test(t)) return [v, v + 29];
  const m = /(\d+)\s*[-–]\s*(\d+)\s*[a-z]?$/.exec(t);
  return m && +m[2] > v ? [v, Math.min(+m[2], v + 59)] : [v, v];
}

async function peekVerses(b, c, v1, v2) {
  const text = await loadText(settings.source, b);
  const verses = text.chapters[c - 1] || [];
  v2 = Math.min(v2, verses.length);
  const box = h('div', 'peek-verses');
  box.append(h('div', 'peek-title', esc(refLabel(b, c, v1) + (v2 > v1 ? '-' + v2 : ''))));
  for (let v = v1; v <= v2; v++) {
    const vt = verses[v - 1];
    if (vt == null) continue;
    box.append(h('p', 'peek-verse', `${v2 > v1 ? `<span class="pv-n">${v}</span>` : ''}${safeInline(vt.replace(/\[[GH]\d+\]/g, ''))}`));
  }
  if (!verses[v1 - 1]) box.append(h('p', 'peek-verse', 'This verse could not be found.'));
  const foot = h('div', 'peek-foot');
  const go = h('button', 'peek-go', `Go to verse${v2 > v1 ? 's' : ''} <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`);
  go.onclick = () => { if (storyPanel.classList.contains('on')) return storyGo(b, c, v1); closePeek(true); setSheet('closed'); if (chatPanel.classList.contains('on')) closePanel(chatPanel); show(b, c, v1); };
  foot.append(go);
  openPeek(box, foot);
}

async function peekNote(b, c, v, mark) {
  const list = (await loadFootnotes(b))[`${c}:${v}`] || [];
  const n = list.find((x) => x.m === mark) || list.find((x) => x.m.replace(/[a-z]+$/, '') === mark.replace(/[a-z]+$/, ''));
  const box = h('div', 'peek-note fn-sheet');
  box.append(h('div', 'peek-title', `${esc(refLabel(b, c, v))} <span class="peek-sub">Note ${esc(n?.m || mark)}</span>`));
  if (!n) box.append(h('p', 'peek-verse', 'This note could not be found.'));
  else {
    const item = h('div', 'fn-item');
    item.append(h('div', 'fn-head', `<span class="fn-w">${esc(n.w)}</span>`));
    if (n.r) item.append(h('div', 'fn-refs', n.r));
    if (n.t) item.append(h('div', 'fn-text', n.t));
    box.append(item);
    fnSetup(item, { book: b, ch: c, v, m: n.m });
    fnSelectable(box);
  }
  const foot = h('div', 'peek-foot');
  const go = h('button', 'peek-go', `Go to verse <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`);
  go.onclick = () => { if (storyPanel.classList.contains('on')) return storyGo(b, c, v); closePeek(true); setSheet('closed'); if (chatPanel.classList.contains('on')) closePanel(chatPanel); show(b, c, v); };
  foot.append(go);
  openPeek(box, foot);
}

function fnLinkClick(e) {
  const a = e.target.closest('a[data-r], a[data-n]');
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  if (a.dataset.r) {
    const [b, c, vv] = a.dataset.r.split('.');
    if (!getBook(b)) return;
    const [v1, v2] = vv ? refRange(a.textContent, +vv) : [1, 999]; // no verse: the whole chapter
    peekVerses(b, +c, v1, v2);
  } else {
    const [b, , anc] = a.dataset.n.split('.');
    const m = /^(\d+)_(\d+)_(\w+)$/.exec(anc || '');
    if (!m || !getBook(b)) return;
    peekNote(b, +m[1], +m[2], m[3]);
  }
}

// ---------- Footnotes: hold and drag over the words to highlight, note, or save to a topic ----------
// Each footnote's text is split into word spans (.fw). A selection lives in one footnote at a time.
function fnSetup(item, src) {
  const tx = $('.fn-text', item);
  if (!tx) return;
  const key = fnKey(src.book, src.ch, src.v, src.m);
  item._fn = {
    tx, words: splitWords(tx),
    getHL: () => getFnHL(key), setHL: (a, b, c) => setFnHL(key, a, b, c), notes: () => xnotesFor('fn', key),
    src: (a, b) => ({ type: 'fn', book: src.book, ch: src.ch, v: src.v, m: src.m, a, b }),
    cite: () => `${refLabel(src.book, src.ch, src.v)}, note ${src.m}`,
  };
  item.classList.add('fn-sel-ok');
  paintFn(item);
}
// Wrap every word under el in a span (.fw) numbered in reading order; returns the spans.
function splitWords(el) {
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  let i = 0;
  for (const tn of nodes) {
    if (!tn.nodeValue.trim()) continue;
    const frag = document.createDocumentFragment();
    // a word keeps the space after it, so a highlight runs on without gaps
    for (const part of tn.nodeValue.match(/\S+\s*|\s+/g)) {
      if (!part.trim()) { frag.append(part); continue; }
      const w = h('span', 'fw'); w.dataset.i = i++; w.textContent = part;
      frag.append(w);
    }
    tn.replaceWith(frag);
  }
  return [...el.querySelectorAll('.fw')];
}
function paintFn(item) {
  const f = item._fn;
  if (!f) return;
  const hl = f.getHL(), brk = f.brk; // brk: words that start a new paragraph (a verse)
  f.words.forEach((el, i) => {
    COLORS.forEach((c) => el.classList.remove('hl-' + c));
    if (hl[i]) el.classList.add('hl-' + hl[i]);
    // round only the two ends of a highlighted run, so it reads as one smooth stroke
    el.classList.toggle('hl-s', !!hl[i] && (hl[i - 1] !== hl[i] || !!brk?.has(i)));
    el.classList.toggle('hl-e', !!hl[i] && (hl[i + 1] !== hl[i] || !!brk?.has(i + 1)));
  });
  // the spaces between two words of the same color take that color too
  f.gaps?.forEach((g) => {
    const c = hl[g.p] && hl[g.p] === hl[g.n] ? hl[g.p] : null;
    COLORS.forEach((x) => g.el.classList.toggle('hl-' + x, x === c));
  });
  paintXNotes(f.words, f.notes(), f.tx);
  paintLsBM(item);
}
// Life-study bookmarks: a small ribbon after the marked words; tap removes it (with Undo)
function paintLsBM(item) {
  const f = item._fn;
  item.querySelectorAll('.lsbm-flag').forEach((x) => x.remove());
  if (!f?.bm) return;
  for (const m of f.bm.list()) {
    const last = f.words[Math.min(m.b, f.words.length - 1)];
    if (!last) continue;
    const btn = h('button', 'lsbm-flag', '<svg viewBox="0 0 24 24"><path d="M7.5 3h9v18l-4.5-3.6L7.5 21z"/></svg>');
    btn.setAttribute('aria-label', 'Remove bookmark');
    btn.onclick = (e) => {
      e.preventDefault(); e.stopPropagation();
      setLsBM(m.slug, m.n, m.a, m.b, '', '', false); paintLsBM(item);
      toast('Bookmark removed', { label: 'Undo', fn: () => { setLsBM(m.slug, m.n, m.a, m.b, m.quote, m.title, true); paintLsBM(item); if (panelTab === 'bookmarks') renderBookmarks(); } });
    };
    last.after(btn);
  }
}
const paintLsBM_all = () => { if (lsArt?.isConnected) paintLsBM(lsArt); };
function fnFlash(item, a, b) {
  const ws = item._fn?.words || [];
  for (let i = a; i <= b; i++) ws[i]?.classList.add('flash');
  requestAnimationFrame(() => ws[a]?.scrollIntoView({ block: 'center' }));
  setTimeout(() => ws.forEach((x) => x.classList.remove('flash')), 2200);
}
// repaint every footnote on screen (after a highlight or note changes)
const repaintFns = () => document.querySelectorAll('.fn-sel-ok').forEach(paintFn);
let fnSel = null; // { item, a, b }
// drag: null | { mode: 'ext' | 'a' | 'b', anchor, off } while a finger is moving a selection end
let fnDrag = null, fnHoldDone = false, fnJustDragged = 0;
const fnBar = h('div', 'sel-bar', `<div class="fb-colors"></div><div class="fb-actions">
  <button data-a="note"><svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/></svg>Note</button>
  <button data-a="bm"><svg viewBox="0 0 24 24"><path d="M6 21V3.5M6 4.5h12l-3 4.2 3 4.3H6"/></svg>Mark</button>
  <button data-a="topic"><svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg>Topic</button>
  <button data-a="copy"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg><span>Copy</span></button>
  <button data-a="share"><svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11v8.5h12V11"/></svg>Share</button>
  <button data-a="done" class="fb-x" aria-label="Done"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`);
fnBar.id = 'fn-bar';
document.body.append(fnBar);
// two selection handles (a line with a round knob), like the phone's own text selection
const fnHandles = ['a', 'b'].map((end) => { const x = h('div', 'fn-h fn-h-' + end, '<i></i>'); x.dataset.end = end; return x; });
// lines = true keeps the layout of what was picked (for Copy / Share): a heading, the Scripture
// Reading line and each paragraph stand apart with a blank line between them; a line break stays one.
function fnSelText(lines = false) {
  const { words, tx, text } = fnSel.item._fn;
  if (text) return text(fnSel.a, fnSel.b); // Bible text: its own spacing between verses
  const ws = words.slice(fnSel.a, fnSel.b + 1);
  if (!lines) return ws.map((w) => w.textContent).join('').replace(/\s+/g, ' ').trim();
  const blockOf = (w) => w.closest('p,h1,h2,h3,h4,h5,h6,li,blockquote,div,section') || tx;
  const out = [];
  let cur = '', prev = null;
  for (const w of ws) {
    if (prev) {
      if (blockOf(w) !== blockOf(prev)) { out.push(cur); cur = ''; }
      else {
        const r = document.createRange();
        r.setStartAfter(prev); r.setEndBefore(w);
        if (r.cloneContents().querySelector('br')) cur += '\n';
      }
    }
    cur += w.textContent;
    prev = w;
  }
  out.push(cur);
  return out.map((b) => b.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
}
// the quote, then its source; a quote of several paragraphs gets a blank line before the source
const fnCiteSep = (t) => (t.includes('\n') ? '\n\n' : '\n');
let fnPainted = [];
function fnPaintSel() {
  fnPainted.forEach((x) => x.classList.remove('sel', 'sel-s', 'sel-e'));
  fnPainted = [];
  if (!fnSel) { fnHandles.forEach((x) => x.remove()); return; }
  const ws = fnSel.item._fn.words;
  for (let i = fnSel.a; i <= fnSel.b; i++) if (ws[i]) { ws[i].classList.add('sel'); fnPainted.push(ws[i]); }
  for (const g of fnSel.item._fn.gaps || []) if (g.p >= fnSel.a && g.n <= fnSel.b) { g.el.classList.add('sel'); fnPainted.push(g.el); }
  ws[fnSel.a]?.classList.add('sel-s');
  ws[fnSel.b]?.classList.add('sel-e');
  fnPlaceHandles();
}
// put the handles at the start of the first selected word and the end of the last one
function fnPlaceHandles() {
  const { tx, words } = fnSel.item._fn;
  if (fnHandles[0].parentNode !== tx) tx.append(...fnHandles);
  const base = tx.getBoundingClientRect();
  const ra = [...words[fnSel.a].getClientRects()][0];
  const rbs = [...words[fnSel.b].getClientRects()], rb = rbs[rbs.length - 1];
  if (!ra || !rb) return;
  // the last word keeps its trailing space: end the handle at the end of its letters instead
  const endX = fnWordEnd(words[fnSel.b]) ?? rb.right;
  const set = (el, x, r) => { el.style.transform = `translate(${x - base.left}px, ${r.top - base.top}px)`; el.style.height = r.height + 'px'; };
  set(fnHandles[0], ra.left, ra);
  set(fnHandles[1], endX, rb);
}
function fnWordEnd(w) {
  const t = w.firstChild;
  if (!t || t.nodeType !== 3) return null;
  const n = t.nodeValue.replace(/\s+$/, '').length;
  if (!n) return null;
  const r = document.createRange();
  r.setStart(t, n - 1); r.setEnd(t, n);
  const rs = r.getClientRects();
  return rs.length ? rs[rs.length - 1].right : null;
}
// the word closest to a point; staying on the same line matters more than being near sideways,
// so a finger between lines or past the end of a line still picks a sensible word
function fnNearest(f, x, y) {
  let best = -1, bestD = Infinity;
  f.words.forEach((w, i) => {
    for (const r of w.getClientRects()) {
      const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const d = dy * 6 + dx;
      if (d < bestD) { bestD = d; best = i; }
    }
  });
  return best;
}
function fnClearSel() {
  fnSel = null; fnDrag = null;
  fnPaintSel();
  fnBar.classList.remove('on');
}
function fnShowBar() {
  const f = fnSel.item._fn;
  const hl = f.getHL();
  const cur = new Set();
  for (let i = fnSel.a; i <= fnSel.b; i++) cur.add(hl[i] || '');
  const only = cur.size === 1 ? [...cur][0] : null;
  const box = $('.fb-colors', fnBar);
  box.innerHTML = COLORS.map((c) => `<button class="dot c-${c}${only === c ? ' on' : ''}" data-c="${c}" aria-label="${c}"></button>`).join('') + `<span class="fb-sep"></span><button class="dot clear${only === '' ? ' on' : ''}" data-c="" aria-label="No highlight"></button>`;
  box.querySelectorAll('[data-c]').forEach((b) => {
    b.onclick = () => { f.setHL(fnSel.a, fnSel.b, b.dataset.c || null); repaintFns(); fnClearSel(); };
  });
  fnBar.querySelector('[data-a="bm"]').hidden = !f.bm;
  fnPaintSel();
  fnBar.classList.add('on');
  fnPlaceBar();
}
// float the bar just below the selection (or above it when there's no room), never over the words
function fnPlaceBar() {
  if (!fnSel || !fnBar.classList.contains('on')) return;
  const ws = fnSel.item._fn.words;
  const ra = ws[fnSel.a].getClientRects()[0], rbs = ws[fnSel.b].getClientRects(), rb = rbs[rbs.length - 1];
  if (!ra || !rb) return;
  const vh = window.visualViewport?.height || innerHeight, vw = innerWidth;
  const bw = fnBar.offsetWidth, bh = fnBar.offsetHeight, gap = 20;
  const topMin = 64, botMax = vh - 16;
  let top = rb.bottom + gap, flip = false;
  if (top + bh > botMax) { top = ra.top - gap - bh; flip = true; }
  if (top < topMin) { top = botMax - bh; flip = false; } // selection fills the screen: rest at the bottom
  top = Math.max(topMin, Math.min(top, botMax - bh));
  const mid = (Math.min(ra.left, rb.left) + Math.max(ra.right, rb.right)) / 2;
  const left = Math.max(10, Math.min(mid - bw / 2, vw - bw - 10));
  fnBar.style.left = left + 'px';
  fnBar.style.top = top + 'px';
  fnBar.classList.toggle('up', flip);
}
addEventListener('scroll', () => { if (fnSel && !fnDrag) requestAnimationFrame(fnPlaceBar); }, { capture: true, passive: true });
addEventListener('resize', () => { if (fnSel) { fnPaintSel(); fnPlaceBar(); } });
const fnSrc = () => fnSel.item._fn.src(fnSel.a, fnSel.b);
fnBar.querySelector('[data-a="done"]').onclick = fnClearSel;
fnBar.querySelector('[data-a="note"]').onclick = () => {
  const f = fnSel.item._fn, { a, b } = fnSel, src = { ...fnSrc(), quote: fnSelText() };
  fnClearSel();
  if (f.note) f.note(a, b, src); else openXNote(src);
};
fnBar.querySelector('[data-a="bm"]').onclick = () => {
  const item = fnSel.item, f = item._fn, { a, b } = fnSel;
  const q = fnSelText().replace(/\s+/g, ' ').trim();
  const r = f.bm.add(a, b, q);
  fnClearSel(); paintLsBM(item);
  toast(r ? 'Bookmarked' : 'Already bookmarked');
};
fnBar.querySelector('[data-a="topic"]').onclick = () => { openTopicPicker({ ...fnSrc(), text: fnSelText() }, fnClearSel); };
fnBar.querySelector('[data-a="copy"]').onclick = async (e) => {
  const f = fnSel.item._fn, lab = e.currentTarget.querySelector('span');
  try {
    const t = fnSelText(true);
    await navigator.clipboard.writeText(f.fmt ? f.fmt(t, fnSel.a, fnSel.b) : `"${t}"${fnCiteSep(t)}— ${f.cite()}`); // same format as Share
    lab.textContent = 'Copied'; setTimeout(() => { lab.textContent = 'Copy'; }, 900);
  } catch {}
};
// "selected words"\n— Galatians 6:1, note 1a  /  — Life-Study of Genesis, message 2  /  "words" (John 1:4-5)
fnBar.querySelector('[data-a="share"]').onclick = () => {
  const f = fnSel.item._fn, t = fnSelText(true);
  const text = f.fmt ? f.fmt(t, fnSel.a, fnSel.b) : `"${t}"${fnCiteSep(t)}— ${f.cite()}`;
  fnClearSel();
  shareText(text, 'Copied');
};
// Hold a word to start, then drag to extend. Afterwards drag either handle to fine-tune the ends.
let fnPt = null, fnRaf = 0;
function fnStartDrag(mode, anchor, off = 0) {
  fnDrag = { mode, anchor, off };
  fnBar.classList.remove('on');
  document.body.classList.add('fn-dragging');
  const item = fnSel.item, f = item._fn;
  const sc = item.closest('.sheet-body, .peek-body, #ls-body, .pane');
  cancelAnimationFrame(fnRaf);
  const loop = () => {
    if (!fnDrag || !fnSel) return;
    if (sc) {
      // scroll gently when the finger nears the top or bottom of what's on screen (faster the closer it gets)
      const r = sc.getBoundingClientRect();
      const top = Math.max(r.top, 0), bot = Math.min(r.bottom, window.visualViewport?.height || innerHeight);
      const edge = 56;
      if (fnPt.y < top + edge) sc.scrollTop -= Math.ceil(((top + edge - fnPt.y) / edge) * 9);
      else if (fnPt.y > bot - edge) sc.scrollTop += Math.ceil(((fnPt.y - (bot - edge)) / edge) * 9);
    }
    const j = fnNearest(f, fnPt.x, fnPt.y - fnDrag.off);
    if (j >= 0) {
      const a = Math.min(fnDrag.anchor, j), b = Math.max(fnDrag.anchor, j);
      if (a !== fnSel.a || b !== fnSel.b) { fnSel.a = a; fnSel.b = b; fnPaintSel(); }
      else fnPlaceHandles();
    }
    fnRaf = requestAnimationFrame(loop);
  };
  fnRaf = requestAnimationFrame(loop);
}
function fnEndDrag() {
  if (!fnDrag) return;
  fnDrag = null; fnJustDragged = performance.now();
  cancelAnimationFrame(fnRaf);
  document.body.classList.remove('fn-dragging');
  if (fnSel) fnShowBar();
}
// a handle can be grabbed anywhere in its (larger than it looks) touch area
document.addEventListener('pointerdown', (e) => {
  const hd = e.target.closest?.('.fn-h');
  if (!hd || !fnSel) return;
  e.preventDefault(); e.stopPropagation();
  fnPt = { x: e.clientX, y: e.clientY };
  const r = hd.getBoundingClientRect();
  const start = hd.dataset.end === 'a';
  // aim at the middle of the line the handle sits on, not at the fingertip below or above it
  fnStartDrag(start ? 'a' : 'b', start ? fnSel.b : fnSel.a, e.clientY - (r.top + r.height / 2));
}, { capture: true });
addEventListener('pointermove', (e) => { if (fnDrag) fnPt = { x: e.clientX, y: e.clientY }; }, { passive: true });
['pointerup', 'pointercancel'].forEach((ev) => addEventListener(ev, fnEndDrag));
document.addEventListener('touchmove', (e) => { if (fnDrag) e.preventDefault(); }, { passive: false });
// a tap anywhere else ends the selection
document.addEventListener('click', (e) => {
  if (!fnSel || fnDrag || performance.now() - fnJustDragged < 350) return;
  if (e.target.closest?.('#fn-bar, .fn-h, .tp-scrim, .fn-sel-ok')) return;
  fnClearSel();
}, true);
function fnSelectable(box) {
  if (box._fnSel) return;
  box._fnSel = true;
  let timer = null, start = null;
  // a hold or tap on the space (or footnote letter) between two words of the Bible text counts as a word next to it
  const fwOf = (t) => {
    const w = t?.closest?.('.fw');
    if (w) return w;
    const g = t?.closest?.('.fsp, .fn[data-p]');
    return g ? g.closest('.fn-sel-ok')?._fn?.words[+g.dataset.p] || null : null;
  };
  box.addEventListener('pointerdown', (e) => {
    const w = fwOf(e.target);
    if (!w || fnDrag) return;
    const item = w.closest('.fn-sel-ok');
    if (!item) return;
    start = fnPt = { x: e.clientX, y: e.clientY };
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null; fnHoldDone = true;
      setTimeout(() => { fnHoldDone = false; }, 700);
      if (fnSel && fnSel.item !== item) fnClearSel();
      const i = +w.dataset.i;
      fnSel = { item, a: i, b: i };
      box._onHold?.();
      navigator.vibrate?.(8);
      fnPaintSel();
      fnStartDrag('ext', i);
    }, 380);
  });
  box.addEventListener('pointermove', (e) => {
    if (timer && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) { clearTimeout(timer); timer = null; }
  });
  ['pointerup', 'pointercancel'].forEach((ev) => box.addEventListener(ev, () => { clearTimeout(timer); timer = null; }));
  // capture: while words are selected, a tap on a word moves the nearer end there instead of following a link
  box.addEventListener('click', (e) => {
    if (fnHoldDone || performance.now() - fnJustDragged < 350) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (!fnSel || e.target.closest('.xn-badge, .fn-h')) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const t = fwOf(e.target);
    if (!t || t.closest('.fn-sel-ok') !== fnSel.item) { fnClearSel(); return; }
    const j = +t.dataset.i;
    if (j < fnSel.a) fnSel.a = j;
    else if (j > fnSel.b) fnSel.b = j;
    else { fnClearSel(); return; } // a tap inside the selection lets it go
    fnShowBar();
  }, true);
}
// the selection goes away when its pop-up closes
new MutationObserver(() => { if (fnSel && !fnSel.item.isConnected) fnClearSel(); }).observe(document.body, { childList: true, subtree: true });

// ---------- Bible text: hold and drag over the words, the same way as footnotes and Life-study ----------
// Each verse's words become .fw spans numbered through the whole chapter; the spaces between them
// become .fsp spans, so a highlight runs on as one band. Highlights are kept per verse and word
// (u.vhl), so a verse keeps its marks however the chapter around it is laid out.
function splitVerse(vt, words, gaps) {
  const first = words.length;
  const tw = document.createTreeWalker(vt, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentNode.closest('.fn, .nt') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (tw.nextNode()) nodes.push(tw.currentNode);
  const gap = (txt) => {
    const g = h('span', 'fsp'); g.textContent = txt;
    if (words.length > first) { g.dataset.p = words.length - 1; words[words.length - 1]._sp = true; gaps.push({ el: g, p: words.length - 1, n: words.length }); }
    return g;
  };
  for (const tn of nodes) {
    if (!tn.nodeValue) continue;
    const frag = document.createDocumentFragment();
    for (const part of tn.nodeValue.match(/\S+\s*|\s+/g) || []) {
      if (!part.trim()) { frag.append(gap(part)); continue; }
      const w = h('span', 'fw'); w.dataset.i = words.length; w.textContent = part;
      if (/\s$/.test(part)) w._sp = true;
      words.push(w);
      frag.append(w);
    }
    tn.replaceWith(frag);
  }
  // a space at the very end of a verse joins nothing
  while (gaps.length && gaps[gaps.length - 1].n >= words.length) gaps.pop();
  // a footnote letter between two marked words is colored with them, so the band doesn't break there
  let last = -1;
  for (const el of vt.querySelectorAll('.fw, .fn')) {
    if (el.classList.contains('fw')) { last = +el.dataset.i; continue; }
    if (last >= first && last + 1 < words.length) gaps.push({ el, p: last, n: last + 1 });
    // holding a footnote letter picks the word next to it
    if (words.length > first) el.dataset.p = last >= first ? last : first;
  }
}
function chapSetup(el, book, ch) {
  const words = [], gaps = [], vs = {}, brk = new Set();
  for (const ve of el.querySelectorAll('.verse')) {
    const v = +ve.dataset.v, vt = $('.vt', ve), first = words.length;
    if (vt) splitVerse(vt, words, gaps);
    vs[v] = [first, words.length - first];
    brk.add(first);
    migrateVerseHL(book, ch, v, words.length - first);
  }
  const order = Object.keys(vs).map(Number).sort((a, b) => a - b);
  // word number in the chapter <-> [verse, word number in the verse]
  const loc = (i) => { let v = order[0]; for (const x of order) { if (vs[x][0] <= i && vs[x][1]) v = x; else if (vs[x][0] > i) break; } return [v, i - vs[v][0]]; };
  const gi = (v, i) => { const e = vs[v] || vs[order[order.length - 1]]; return e[0] + Math.max(0, Math.min(i, e[1] - 1)); };
  const parts = (a, b) => order.filter((v) => vs[v][1] && vs[v][0] <= b && vs[v][0] + vs[v][1] - 1 >= a)
    .map((v) => ({ v, n: vs[v][1], a: Math.max(a, vs[v][0]) - vs[v][0], b: Math.min(b, vs[v][0] + vs[v][1] - 1) - vs[v][0] }));
  const whole = (a, b) => { const [v, wa] = loc(a), [v2, wb] = loc(b); return v === v2 && wa === 0 && wb === vs[v][1] - 1 ? v : 0; };
  const cite = (a, b) => { const v = loc(a)[0], v2 = loc(b)[0]; return refLabel(book, ch, v) + (v2 > v ? '-' + v2 : ''); };
  el._fn = {
    tx: el, words, gaps, brk, vs, gi,
    getHL: () => {
      const m = {};
      for (const v of order) { const [f, n] = vs[v]; if (!n) continue; const hv = getVerseHL(book, ch, v, n); for (const k in hv) if (+k < n) m[f + +k] = hv[k]; }
      return m;
    },
    setHL: (a, b, c) => setVerseHL(book, ch, parts(a, b), c),
    notes: () => xnotesFor('v', `${book}.${ch}`).map((x) => ({ ...x, a: gi(x.v, x.wa), b: gi(x.v2 ?? x.v, x.wb) })),
    // exactly one whole verse is saved the way a verse always was; anything else keeps its words
    src: (a, b) => {
      const wv = whole(a, b);
      if (wv) return { type: 'v', book, ch, v: wv };
      const [v, wa] = loc(a), [v2, wb] = loc(b);
      return { type: 'v', book, ch, v, v2, wa, wb };
    },
    note: (a, b, src) => { const wv = whole(a, b); if (wv) openNotes(book, ch, wv, true); else openXNote(src); },
    cite: () => cite(fnSel.a, fnSel.b),
    // words of the selection, with a space where a verse ends and the next begins
    text: (a, b) => {
      let out = '', pv = null;
      for (let i = a; i <= b; i++) {
        const v = loc(i)[0];
        if (pv != null && v !== pv && !/\s$/.test(out)) out += ' ';
        out += words[i].textContent + (words[i]._sp && i < b && !/\s$/.test(words[i].textContent) ? ' ' : '');
        pv = v;
      }
      return out.replace(/\s+/g, ' ').trim();
    },
    // "selected words" (John 3:16)  /  (John 3:16-17)
    fmt: (t, a, b) => `"${t}" (${cite(a, b)})`,
  };
  el.classList.add('fn-sel-ok');
  paintFn(el);
}
// after "Go to" from a note or topic: flash the words on the chapter now on screen
function flashWords(it) {
  const art = [...panes[1].querySelectorAll('.chapter')].find((x) => x.dataset.book === it.book && +x.dataset.ch === it.ch);
  const f = art?._fn;
  if (f) fnFlash(art, f.gi(it.v, it.wa), f.gi(it.v2 ?? it.v, it.wb));
}

// ---------- Notes on part of a footnote or a Life-study message (a card over the page) ----------
// src: where a new note goes; id: an existing note. opts.go adds a button to open its footnote or message.
function openXNote(src, id, opts = {}) {
  const n = id ? getXNote(id) : null;
  const s = n || src;
  if (!s) return;
  const box = h('div', 'xn-peek');
  box.append(h('div', 'peek-title', `${esc(xLabel(s))} <span class="peek-sub">${xKind(s)}</span>`));
  if (s.quote) box.append(h('blockquote', 'xn-quote', esc(s.quote)));
  if (n) box.append(h('div', 'nc-date', `${esc(fmtDate(n.at, true))}${n.edited ? ' · edited' : ''}`));
  const ta = h('textarea', 'xn-ta');
  ta.rows = 4; ta.placeholder = 'Write a note, a prayer, a thought…'; ta.value = n?.text || '';
  box.append(ta);
  const foot = h('div', 'peek-foot xn-foot');
  const changed = () => { repaintFns(); if (lsCur) paintLsHL(); if (booksPanel.classList.contains('on') && panelTab === 'notes') renderAllNotes(); };
  if (n) {
    const del = h('button', 'pill ghost', 'Delete');
    del.onclick = () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Tap again to delete'; del.classList.add('warn'); return; }
      deleteXNote(n.id); closePeek(); changed();
    };
    foot.append(del);
  }
  if (n && opts.go) {
    const go = h('button', 'pill', s.type === 'fn' ? 'Go to footnote' : s.type === 'v' ? 'Go to verse' : 'Open message');
    go.onclick = () => goToSource(n, { label: 'Notes', go: backToPage('notes', $('#book-list').scrollTop) });
    foot.append(go);
  }
  const save = h('button', 'pill solid', n ? 'Save changes' : 'Save note');
  save.onclick = () => {
    const t = ta.value.trim();
    if (!t) { ta.focus(); return; }
    if (n) editXNote(n.id, t); else addXNote(s, t);
    closePeek(); changed();
    if (!n) toast('Note saved');
  };
  foot.append(save);
  openPeek(box, foot);
  if (!n) setTimeout(() => ta.focus(), 320);
}

function decorateVerse(ve, book, ch, v) {
  ve.querySelector('.note-badge')?.remove();
  const n = getNotes(book, ch, v).length;
  if (n) {
    const b = h('button', 'note-badge', `<svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/></svg>${n > 1 ? `<span>${n}</span>` : ''}`);
    b.setAttribute('aria-label', `${n} note${n > 1 ? 's' : ''}`);
    const inl = ve.querySelector('.inline-orig');
    inl ? inl.before(b) : ve.append(b);
  }
}
function refreshVerse(book, ch, v) {
  document.querySelectorAll(`.chapter[data-book="${book}"][data-ch="${ch}"] .verse[data-v="${v}"]`).forEach((ve) => decorateVerse(ve, book, ch, v));
}
function paintMark(btn) {
  const d = readDate(btn.dataset.book, +btn.dataset.ch);
  btn.classList.toggle('done', !!d);
  btn.innerHTML = d
    ? `<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Read`
    : '<span class="ring"></span>Mark chapter as read';
}

// ---------- Pager (chapters change only with the arrow buttons; no swiping) ----------
const pager = $('#pager');
const panes = [...pager.children];
let rendering = 0;

async function show(book, ch, verse, opts = {}) {
  // never open a chapter the book doesn't have (e.g. a bad link to "Jude 6")
  const bk = getBook(book);
  if (bk && (ch > bk.chapters || ch < 1)) {
    if (bk.chapters === 1 && ch > 1 && !verse) verse = ch;
    ch = Math.min(Math.max(1, ch), bk.chapters);
  }
  listenFrom = verse && opts.bm ? { book, ch, v: +verse } : null; // only a tap on a bookmark sets it
  const token = ++rendering;
  pos = { book, ch };
  if (!(resumeAt && !verse && resumeAt.book === book && resumeAt.ch === ch)) savePos();
  history.replaceState(null, '', `#/${book}/${ch}${verse ? '/' + verse : ''}`);
  setTitle(book, ch);
  const prev = step(book, ch, -1);
  const next = step(book, ch, 1);
  const cur = await renderChapter(book, ch);
  if (token !== rendering) return;
  panes[1].replaceChildren(cur);
  panes[1].scrollTop = 0;
  if (resumeAt && !verse && resumeAt.book === book && resumeAt.ch === ch) {
    // fonts and images can still shift the layout, so settle on the spot again until the reader touches the page
    const ra = resumeAt, pane = panes[1];
    const put = () => { const ve = pane.querySelector(`.verse[data-v="${ra.v}"]`); if (ve) pane.scrollTop = Math.max(0, ve.offsetTop + ra.off); };
    put();
    let moved = false;
    const stop = () => { moved = true; };
    pane.addEventListener('pointerdown', stop, { once: true, passive: true });
    pane.addEventListener('wheel', stop, { once: true, passive: true });
    const again = () => { if (!moved && pane.firstChild?.dataset?.ch == ch) put(); };
    document.fonts?.ready.then(again);
    setTimeout(again, 350); setTimeout(again, 900);
  }
  resumeAt = null;
  pager.scrollLeft = pager.clientWidth;
  if (opts.fromRight != null) panes[1].animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  showBar(true);
  if (verse) requestAnimationFrame(() => focusVerse(verse));
  // neighbours render after the current chapter is on screen
  const [pe, ne] = await Promise.all([
    prev ? renderChapter(prev.book, prev.ch) : Promise.resolve(h('div', 'edge', 'In the beginning')),
    next ? renderChapter(next.book, next.ch) : Promise.resolve(h('div', 'edge', 'Amen.')),
  ]);
  if (token !== rendering) return;
  panes[0].replaceChildren(pe);
  panes[2].replaceChildren(ne);
  panes[0].scrollTop = 0;
  panes[2].scrollTop = 0;
}

function setTitle(book, ch) {
  const t = $('#title');
  t.textContent = refLabel(book, ch);
  t.classList.toggle('long', t.textContent.length > 12);
  centerTitle();
}

// Keep the ‹ 🔈 Title › group centered on the screen (the right-side buttons are
// wider than the ≡ button), sliding left only as far as a long name needs.
function centerTitle() {
  const wrap = $('#topbar .title-wrap');
  if (!wrap) return;
  wrap.style.paddingLeft = '0px';
  // Shrink a long name a little at a time (down to 16px) so it fits whole instead of "…"
  const t = $('#title');
  t.style.fontSize = '';
  const rng = document.createRange();
  rng.selectNodeContents(t);
  const room = () => {
    const cs = getComputedStyle(t), kids = [...wrap.children];
    const others = kids.reduce((s, k) => s + (k === t ? 0 : k.getBoundingClientRect().width), 0);
    const gap = parseFloat(getComputedStyle(wrap).columnGap) || 0;
    return wrap.getBoundingClientRect().width - others - gap * (kids.length - 1) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  };
  // the text's true (sub-pixel) width; scrollWidth rounds and can hide a "…"
  const need = () => { t.style.textOverflow = 'clip'; const w = rng.getBoundingClientRect().width; t.style.textOverflow = ''; return w; };
  for (let fs = parseFloat(getComputedStyle(t).fontSize); need() > room() - 2 && fs > 16; ) {
    fs -= 0.5; t.style.fontSize = fs + 'px';
  }
  const kids = [...wrap.children];
  const gap = parseFloat(getComputedStyle(wrap).columnGap) || 0;
  const tcs = getComputedStyle(t);
  const tw = Math.ceil(need() + parseFloat(tcs.paddingLeft) + parseFloat(tcs.paddingRight)) + 1;
  const w = kids.reduce((s, k) => s + (k === t ? tw : k.getBoundingClientRect().width), 0) + gap * (kids.length - 1);
  const r = wrap.getBoundingClientRect();
  const want = (innerWidth - w) / 2 - r.left;
  wrap.style.paddingLeft = Math.floor(Math.max(0, Math.min(want, r.width - w))) + 'px';
}
addEventListener('resize', centerTitle);
document.fonts?.ready.then(centerTitle);
document.fonts?.addEventListener?.('loadingdone', centerTitle);

function focusVerse(v, pane = panes[1], smooth) {
  const ve = pane.querySelector(`.verse[data-v="${v}"]`);
  if (!ve) return;
  pane.scrollTo({ top: ve.offsetTop - 110, behavior: smooth ? 'smooth' : 'instant' });
  ve.classList.add('flash');
  setTimeout(() => ve.classList.remove('flash'), 1600);
}

let settleTimer;
function onPagerScroll() {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(settle, 90);
}
function settle() {
  const w = pager.clientWidth;
  const idx = Math.round(pager.scrollLeft / w);
  if (Math.abs(pager.scrollLeft - idx * w) > 2) return;
  if (idx === 1) return;
  const dir = idx === 0 ? -1 : 1;
  const target = step(pos.book, pos.ch, dir);
  if (!target) { pager.scrollTo({ left: w, behavior: 'smooth' }); return; }
  // rotate panes instantly so the new chapter is in the middle with no re-render flash
  const moved = panes[idx].firstChild;
  const curEl = panes[1].firstChild;
  const scrollTop = panes[idx].scrollTop;
  pos = target;
  savePos();
  history.replaceState(null, '', `#/${target.book}/${target.ch}`);
  setTitle(target.book, target.ch);
  panes[1].replaceChildren(moved);
  panes[1].scrollTop = scrollTop;
  panes[idx === 0 ? 2 : 0].replaceChildren(curEl);
  panes[idx === 0 ? 2 : 0].scrollTop = 0;
  pager.scrollLeft = w;
  showBar(true);
  const token = ++rendering;
  const far = step(target.book, target.ch, dir);
  (far ? renderChapter(far.book, far.ch) : Promise.resolve(h('div', 'edge', dir < 0 ? 'In the beginning' : 'Amen.')))
    .then((el) => { if (token === rendering) { panes[idx].replaceChildren(el); panes[idx].scrollTop = 0; } });
}
pager.addEventListener('scroll', onPagerScroll, { passive: true });
{
  let t = 0;
  panes[1].addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(saveScroll, 250); }, { passive: true });
  addEventListener('pagehide', () => { saveScroll(); saveLsPos(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saveScroll(); saveLsPos(); } });
}
if ('onscrollend' in window) pager.addEventListener('scrollend', () => { clearTimeout(settleTimer); settle(); });
addEventListener('resize', () => { pager.scrollLeft = pager.clientWidth; });

// ---------- Top bar: always visible (never hides on scroll) ----------
function showBar() {}

$('#btn-prev').onclick = () => { const t = step(pos.book, pos.ch, -1); if (t) pager.scrollTo({ left: 0, behavior: 'smooth' }); };
$('#btn-next').onclick = () => { const t = step(pos.book, pos.ch, 1); if (t) pager.scrollTo({ left: pager.clientWidth * 2, behavior: 'smooth' }); };

// ---------- Bottom sheet ----------
const sheet = $('#sheet');
const scrim = $('#scrim');
const sheetBody = $('.sheet-body', sheet);
let sheetState = 'closed'; // closed | half | full
const HALF = () => sheet.offsetHeight - Math.min(window.innerHeight * 0.58, 520);
function setSheet(state) {
  sheetState = state;
  if (state === 'closed') queueMicrotask(() => { if (peeks.length) closePeek(true); });
  if (state === 'closed' && fnSel) fnClearSel();
  sheet.style.transform = state === 'closed' ? 'translateY(100%)' : state === 'half' ? `translateY(${HALF()}px)` : 'translateY(0)';
  // at half height, the lower part of the sheet is off screen: pad it so everything can still scroll into view
  sheetBody.style.paddingBottom = state === 'half' ? `calc(${HALF()}px + env(safe-area-inset-bottom) + 28px)` : '';
  sheet.setAttribute('aria-hidden', state === 'closed');
  scrim.classList.toggle('on', state !== 'closed');
  if (state === 'closed') document.querySelectorAll('.w.on, .verse.sel').forEach((e) => e.classList.remove('on', 'sel'));
  if (state === 'closed') { clearTimeout(overTimer); overTimer = setTimeout(() => { if (sheetState === 'closed') document.body.classList.remove('sheet-over'); }, 450); }
}
let overTimer = null;
// Close the sheet by tapping outside it. Use pointerup so iPhone responds right away.
scrim.addEventListener('pointerup', (e) => { e.preventDefault(); swallowGhost(); if (sheetState !== 'closed') setSheet('closed'); if (vmenu.classList.contains('on')) closeVerseMenu(); });
(function dragSheet() {
  let startY = 0, startT = 0, dy = 0, dragging = false, t0 = 0;
  const cur = () => (sheetState === 'half' ? HALF() : 0);
  const begin = (y) => { dragging = true; startY = y; startT = cur(); dy = 0; t0 = performance.now(); sheet.classList.add('dragging'); };
  const move = (y) => {
    if (!dragging) return;
    dy = y - startY;
    const t = startT + dy;
    sheet.style.transform = `translateY(${t < 0 ? t / 4 : t}px)`;
  };
  const end = (allowTap) => {
    if (!dragging) return;
    dragging = false;
    sheet.classList.remove('dragging');
    const ms = performance.now() - t0;
    const v = dy / Math.max(1, ms);
    if (allowTap && Math.abs(dy) < 6 && ms < 350) return setSheet('closed'); // tap on the handle closes
    if (dy > 110 || v > 0.45) setSheet('closed');
    else if (dy < -40 || v < -0.4) setSheet('full');
    else setSheet(sheetState);
  };
  // the handle area (top strip of the sheet) can be tapped or dragged
  const grab = $('.grab', sheet);
  grab.addEventListener('touchstart', (e) => { begin(e.touches[0].clientY); }, { passive: true });
  grab.addEventListener('touchmove', (e) => { e.preventDefault(); move(e.touches[0].clientY); }, { passive: false });
  grab.addEventListener('touchend', (e) => { e.preventDefault(); end(true); });
  grab.addEventListener('mousedown', (e) => {
    begin(e.clientY);
    const mm = (ev) => move(ev.clientY);
    const mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); end(true); };
    addEventListener('mousemove', mm); addEventListener('mouseup', mu);
  });
  // scrolling the content (either way, even past the top) never moves or closes the sheet:
  // only the handle, or a tap outside, does
})();

// over = true: open above a full page (Plans, Tracker, Together) instead of only over the reader
function openSheet(content, state = 'half', over = false) {
  clearTimeout(overTimer);
  document.body.classList.toggle('sheet-over', over);
  sheetBody.replaceChildren(content);
  sheetBody.scrollTop = 0;
  if (sheetState === 'closed' || state === 'full') setSheet(state);
}

// ---------- Interlinear views ----------
const LANG = { G: 'Greek', H: 'Hebrew', A: 'Aramaic' };
const wordLang = (w, isOT) => (isOT ? (w[5] === 3 ? 'A' : 'H') : 'G');
const variantNote = (w, isOT) => (isOT ? '' : w[5] === 1 ? 'Not in the Textus Receptus (KJV source)' : w[5] === 2 ? 'Textus Receptus only — not in NA28' : '');

async function verseContext(book, ch, v) {
  const [text, orig] = await Promise.all([loadText(settings.source, book), loadOrig(book).catch(() => null)]);
  return { verse: text.chapters[ch - 1]?.[v - 1] || '', words: orig?.chapters[ch - 1]?.[v - 1] || [], isOT: getBook(book).t === 'OT' };
}

async function showWord(book, ch, v, wi, strongs, approx) {
  const { verse, words, isOT } = await verseContext(book, ch, v);
  const w = words[wi];
  const strong = w ? w[3] : strongs?.[0];
  const lang = w ? wordLang(w, isOT) : strong?.[0] === 'H' ? 'H' : 'G';
  const lex = strong ? await lookupLex(strong) : null;
  const heb = lang !== 'G';
  const bare = (t) => String(t || '').replace(/[\s.,;:·;!?\u0387\u05C3\u05BE׀]+$/u, '').replace(/^[\s(\[]+/, '');
  const box = h('div');
  box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, v))}</span><span class="lang">${LANG[lang]}</span>`));
  const hero = h('div', 'word-hero');
  hero.innerHTML = w
    ? `<div class="orig${heb ? ' heb' : ''}" lang="${heb ? 'he' : 'grc'}">${esc(bare(w[0]))}</div><div class="tr">${esc(heb ? fmtTranslit(bare(w[1])) : bare(w[1]))}</div><div class="eng">“${esc(bare(w[2]))}”</div>`
    : `<div class="orig${heb ? ' heb' : ''}">${esc(lex?.lemma || strong || '')}</div><div class="tr">${esc(heb ? fmtTranslit(lex?.translit) : lex?.translit || '')}</div>`;
  box.append(hero);
  const facts = h('div', 'facts');
  const fact = (k, v) => { const f = h('div', 'fact', `<div class="k">${k}</div><div class="v">${v}</div>`); facts.append(f); return f; };
  if (lex) fact('Dictionary', `<span class="lemma${heb ? ' heb' : ''}">${esc(lex.lemma)}</span> <span class="sub">${esc(heb ? fmtTranslit(lex.translit) : lex.translit)}</span><br>${esc(lex.gloss)}`);
  if (strong) fact("Strong's", `${esc(strong.replace(/([GH])(\d+)/, '$1$2'))}`);
  if (w?.[4]) fact('Parsing', esc(describeMorph(w[4], lang === 'G' ? 'G' : 'H')));
  const vn = w ? variantNote(w, isOT) : '';
  if (vn) fact('Text', `<span class="badge">${vn}</span>`);
  if (w && approx) fact('Match', '<span class="sub">Matched automatically to this word. Check the whole verse below if it looks off.</span>');
  if (!w) fact('Note', 'This word could not be matched to a single original word, so only the dictionary entry is shown.');
  box.append(facts);
  if (lex?.def) {
    const d = h('div', 'def', lex.def);
    box.append(h('div', 'strip-label', 'Definition'), d);
    requestAnimationFrame(() => {
      if (d.scrollHeight > d.clientHeight + 4) {
        const more = h('button', 'more', 'Read more');
        more.onclick = () => { d.classList.add('open'); more.remove(); setSheet('full'); };
        d.after(more);
      } else d.classList.add('open');
    });
  }
  const actions = h('div', 'actions');
  const b1 = h('button', 'pill', 'Whole verse');
  b1.onclick = () => showVerse(book, ch, v, wi);
  const b2 = h('button', 'pill', 'Every occurrence');
  b2.onclick = () => { setSheet('closed'); openSearch(strong.replace(/[A-Za-z]$/, ''), 'orig'); };
  actions.append(b1);
  if (strong) actions.append(b2);
  box.append(actions);
  if (words.length) {
    box.append(h('div', 'strip-label', 'In this verse'));
    box.append(interlinear(words, isOT, book, ch, v, wi));
  }
  openSheet(box);
}

function interlinear(words, isOT, book, ch, v, active) {
  const il = h('div', 'il' + (isOT ? ' heb' : ''));
  words.forEach((w, i) => {
    const b = h('button', 'il-w' + (i === active ? ' on' : '') + (!isOT && w[5] ? ' var' : ''));
    b.innerHTML = `<div class="o">${esc(w[0].replace(/¶/g, ""))}</div><div class="t">${esc(isOT ? fmtTranslit(w[1]) : w[1])}</div><div class="e">${esc(w[2])}</div><div class="s">${esc(w[3])}</div>`;
    b.onclick = () => showWord(book, ch, v, i);
    il.append(b);
  });
  return il;
}

async function showVerse(book, ch, v, active = -1) {
  const { verse, words, isOT } = await verseContext(book, ch, v);
  const box = h('div');
  box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, v))}</span><span class="lang">${isOT ? 'Hebrew · read right to left' : 'Greek'}</span>`));
  box.append(h('div', 'verse-en', safeInline(plainText(verse))));
  if (words.length) box.append(interlinear(words, isOT, book, ch, v, active));
  else box.append(h('div', 'legend', 'No original-language words are available for this verse.'));
  if (!isOT && words.some((w) => w[5])) box.append(h('div', 'legend', 'Faded words differ between the critical text (NA28) and the Textus Receptus.'));
  const actions = h('div', 'actions');
  const copy = h('button', 'pill', 'Copy verse');
  const shared = verseShareText(verse, book, ch, v); // same format as the verse menu's Share
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(shared); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy failed'; }
  };
  actions.append(copy);
  if (navigator.share) {
    const sh = h('button', 'pill', 'Share');
    sh.onclick = () => navigator.share({ text: shared }).catch(() => {});
    actions.append(sh);
  }
  box.append(actions);
  box.append(h('div', 'legend', 'Original-language data: STEP Bible (stepbible.org), CC BY 4.0.'));
  openSheet(box);
}

// Open a word, footnote / cross-reference marker, or imported note.
function activateTarget(el) {
  if (el.classList.contains('fn') && el.closest('.ps-title')) { // a Psalm title's footnote (verse 0)
    const c = el.closest('.chapter');
    if (c) openFootnote(c.dataset.book, +c.dataset.ch, 0, +el.dataset.k);
    return;
  }
  const verseEl = el.closest('.verse'), chap = el.closest('.chapter');
  if (!verseEl || !chap) return;
  const book = chap.dataset.book, ch = +chap.dataset.ch, v = +verseEl.dataset.v;
  document.querySelectorAll('.w.on, .verse.sel').forEach((x) => x.classList.remove('on', 'sel'));
  if (el.classList.contains('w')) {
    el.classList.add('on');
    const t = $('.vt', verseEl)._tokens[+el.dataset.t];
    showWord(book, ch, v, t.word ?? -1, t.strongs, t.approx);
  } else if (el.classList.contains('fn')) {
    openFootnote(book, ch, v, +el.dataset.k);
  } else if (el._note) {
    const box = h('div');
    box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, v))} · Note ${esc(el._note.k)}</span>`));
    box.append(h('div', 'verse-en', safeInline(el._note.t)));
    openSheet(box);
  }
}

// ---------- Forgiving taps: nearest target wins, preview on touch-down, fire on release ----------
// Markers (footnote letters, notes) get an invisible ~44px circle; words only take taps right on them,
// and give way to a marker close by. Sliding off the target before lifting cancels.
const MARK_R = 22, MARK_FIRST = 10, WORD_R = 4;
let tapSwallowUntil = 0, tapPv = null;
const rectDist = (x, y, el) => {
  let best = Infinity;
  for (const r of el.getClientRects()) {
    const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
};
function resolveTap(chap, x, y) {
  let mk = null, md = Infinity, wd = null, wdd = Infinity;
  for (const el of chap.querySelectorAll('.ps-title .fn')) { const d = rectDist(x, y, el); if (d < md) { md = d; mk = el; } }
  for (const ve of chap.querySelectorAll('.verse')) {
    const r = ve.getBoundingClientRect();
    if (r.bottom < y - MARK_R || r.top > y + MARK_R) continue;
    const vn = ve.querySelector('.vn');
    if (vn && rectDist(x, y, vn) <= 2) return null; // the verse number keeps its own tap
    for (const el of ve.querySelectorAll('.fn, .nt')) { const d = rectDist(x, y, el); if (d < md) { md = d; mk = el; } }
    if (settings.tapOrig !== false) for (const el of ve.querySelectorAll('.w')) { const d = rectDist(x, y, el); if (d < wdd) { wdd = d; wd = el; } }
  }
  if (mk && md <= MARK_FIRST) return mk;      // crowded spot: the marker wins
  if (wd && wdd === 0) return wd;             // right on a word
  if (mk && md <= MARK_R && (!wd || md <= wdd + MARK_FIRST)) return mk;
  if (wd && wdd <= WORD_R) return wd;
  return mk && md <= MARK_R ? mk : null;
}
function endTapPreview() {
  if (!tapPv) return;
  clearTimeout(tapPv.timer);
  tapPv.el.classList.remove('tap-pv');
  tapPv = null;
}
pager.addEventListener('pointerdown', (e) => {
  endTapPreview();
  if (e.button > 0 || !e.isPrimary || fnSel) return;
  const chap = e.target.closest('.chapter');
  if (!chap || e.target.closest('button, a, .note-badge, .verse-strip, .chap-nav, .chap-head')) return;
  const el = resolveTap(chap, e.clientX, e.clientY);
  if (!el) return;
  tapPv = { el, x: e.clientX, y: e.clientY, id: e.pointerId, timer: 0 };
  // a short wait so a flick to scroll doesn't flash a highlight
  tapPv.timer = setTimeout(() => tapPv?.el.classList.add('tap-pv'), e.pointerType === 'touch' ? 45 : 0);
});
pager.addEventListener('pointermove', (e) => {
  if (!tapPv || e.pointerId !== tapPv.id) return;
  const moved = Math.hypot(e.clientX - tapPv.x, e.clientY - tapPv.y);
  const r = tapPv.el.classList.contains('w') ? 8 : MARK_R;
  if (moved > 10 && rectDist(e.clientX, e.clientY, tapPv.el) > r) { endTapPreview(); tapSwallowUntil = performance.now() + 600; }
});
pager.addEventListener('pointerup', (e) => {
  if (!tapPv || e.pointerId !== tapPv.id) return;
  const el = tapPv.el;
  endTapPreview();
  if (suppressClick || vmenu.classList.contains('on')) return; // a hold opened the verse menu
  tapSwallowUntil = performance.now() + 700;
  activateTarget(el);
});
['pointercancel', 'scroll'].forEach((ev) => pager.addEventListener(ev, endTapPreview, true));

// taps in the reader
pager.addEventListener('click', (e) => {
  if (suppressClick) { suppressClick = false; e.preventDefault(); return; }
  if (performance.now() < tapSwallowUntil) { tapSwallowUntil = 0; e.preventDefault(); return; }
  const chap = e.target.closest('.chapter');
  if (!chap) return;
  const book = chap.dataset.book, ch = +chap.dataset.ch;
  // references in a book's introduction peek like the ones in footnotes
  if (e.target.closest('.book-info a[data-r], .book-info a[data-n]')) { fnLinkClick(e); return; }
  const intro = e.target.closest('.book-info a[data-intro]');
  if (intro) { if (getBook(intro.dataset.intro)) show(intro.dataset.intro, 1); return; } // opens at the top, where the intro is
  const jump = e.target.closest('[data-jump]');
  if (jump) { focusVerse(+jump.dataset.jump, jump.closest('.pane'), true); return; }
  const go = e.target.closest('[data-go]');
  if (go) { pager.scrollTo({ left: go.dataset.go < 0 ? 0 : pager.clientWidth * 2, behavior: 'smooth' }); return; }
  const bf = e.target.closest('.bm-flag');
  if (bf) {
    const bv = +bf.closest('.verse').dataset.v;
    setBM(book, ch, bv, false); repaintBM(book, ch, bv);
    toast('Bookmark removed', { label: 'Undo', fn: () => { setBM(book, ch, bv, true); repaintBM(book, ch, bv); } });
    return;
  }
  const mk = e.target.closest('.mark-read');
  const pn = e.target.closest('.plan-next');
  if (pn) { openUnit(pn._unit); return; }
  if (mk) {
    const again = mk.dataset.again;
    delete mk.dataset.again;
    const on = toggleRead(book, ch, again ? true : undefined);
    paintMark(mk);
    if (on) mk.animate([{ transform: 'scale(0.96)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    return;
  }
  const tfn = e.target.closest('.ps-title .fn');
  if (tfn) { activateTarget(tfn); return; }
  const verseEl = e.target.closest('.verse');
  const nb = e.target.closest('.note-badge');
  if (nb && verseEl) { openNotes(book, ch, +verseEl.dataset.v); return; }
  document.querySelectorAll('.w.on, .verse.sel').forEach((x) => x.classList.remove('on', 'sel'));
  const tapOrig = settings.tapOrig !== false;
  const tgt = e.target.closest(tapOrig ? '.w, .fn, .nt' : '.fn, .nt');
  if (tgt && verseEl) { activateTarget(tgt); return; }
  if (verseEl && tapOrig) {
    verseEl.classList.add('sel');
    showVerse(book, ch, +verseEl.dataset.v);
  }
});

// ---------- Long-press verse menu (highlight, note, copy) ----------
let suppressClick = false;
fnSelectable(pager);
// a hold on a word starts picking words: it doesn't also open the word's Greek / Hebrew
pager._onHold = () => { endTapPreview(); clearTimeout(pressTimer); pressTimer = null; tapSwallowUntil = performance.now() + 700; };
const vmenu = h('div', 'vmenu');
document.body.append(vmenu);
let pressTimer = null, pressStart = null;
pager.addEventListener('pointerdown', (e) => {
  const ve = e.target.closest('.verse');
  // holding a word picks words (like footnotes); holding the verse number opens this menu
  if (!ve || fnSel || e.target.closest('.note-badge, .xn-badge, .fw, .fsp, .fn[data-p]')) return;
  pressStart = { x: e.clientX, y: e.clientY };
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    pressTimer = null;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 900);
    openVerseMenu(ve);
  }, 480);
});
const cancelPress = () => { clearTimeout(pressTimer); pressTimer = null; };
pager.addEventListener('pointermove', (e) => {
  if (pressTimer && pressStart && Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 9) cancelPress();
});
['pointerup', 'pointercancel', 'scroll'].forEach((ev) => pager.addEventListener(ev, cancelPress, true));
const isField = (t) => t.closest?.('input, textarea, [contenteditable]');
document.addEventListener('contextmenu', (e) => { if (!isField(e.target)) e.preventDefault(); });
document.addEventListener('selectstart', (e) => { if (!isField(e.target)) e.preventDefault(); });

function openVerseMenu(ve) {
  endTapPreview();
  window.getSelection()?.removeAllRanges();
  const chap = ve.closest('.chapter');
  const book = chap.dataset.book, ch = +chap.dataset.ch, v = +ve.dataset.v;
  document.querySelectorAll('.verse.pressed').forEach((x) => x.classList.remove('pressed'));
  ve.classList.add('pressed');
  const vn = chap._fn?.vs[v]?.[1] || 0;
  const vh = getVerseHL(book, ch, v, vn), vc = new Set(Array.from({ length: vn }, (_, i) => vh[i] || ''));
  const cur = vc.size === 1 ? [...vc][0] || null : null;
  vmenu.innerHTML = `<div class="vm-ref">${esc(refLabel(book, ch, v))}</div>
    <div class="vm-colors">${COLORS.map((c) => `<button class="dot c-${c}${cur === c ? ' on' : ''}" data-c="${c}" aria-label="${c}"></button>`).join('')}
      <button class="dot clear${cur ? '' : ' on'}" data-c="" aria-label="No highlight"></button></div>
    <div class="vm-actions">
      <button data-a="note"><svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/></svg>Note</button>
      <button data-a="bm"><svg viewBox="0 0 24 24"><path d="M6 21V3.5M6 4.5h12l-3 4.2 3 4.3H6"/></svg>${hasBM(book, ch, v) ? 'Unmark' : 'Bookmark'}</button>
      <button data-a="topic"><svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg>Topic</button>
      <button data-a="il"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h7"/></svg>Interlinear</button>
      <button data-a="copy"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>Copy</button>
      <button data-a="share"><svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11v8.5h12V11"/></svg>Share</button>
    </div>`;
  // Load the verse text now, so Share can open the share sheet straight from the tap (iOS needs that).
  let vShare = null;
  const shareReady = verseContext(book, ch, v).then(({ verse }) => (vShare = verseShareText(verse, book, ch, v)));
  const r = ve.getBoundingClientRect();
  const mh = 132;
  const top = r.top > mh + 70 ? r.top - mh - 8 : Math.min(r.bottom + 8, innerHeight - mh - 20);
  vmenu.style.top = top + 'px';
  vmenu.classList.add('on');
  scrim.classList.add('on', 'light');
  vmenu.querySelectorAll('[data-c]').forEach((b) => {
    b.onclick = () => {
      const c = b.dataset.c && b.dataset.c !== cur ? b.dataset.c : null;
      if (vn) { setVerseHL(book, ch, [{ v, n: vn, a: 0, b: vn - 1 }], c); repaintFns(); }
      closeVerseMenu();
    };
  });
  vmenu.querySelector('[data-a="bm"]').onclick = () => {
    const on = !hasBM(book, ch, v);
    setBM(book, ch, v, on); repaintBM(book, ch, v); closeVerseMenu();
    toast(on ? 'Bookmarked' : 'Bookmark removed');
  };
  vmenu.querySelector('[data-a="note"]').onclick = () => { closeVerseMenu(); openNotes(book, ch, v, true); };
  vmenu.querySelector('[data-a="topic"]').onclick = () => { closeVerseMenu(); openTopicPicker({ type: 'v', book, ch, v }); };
  vmenu.querySelector('[data-a="il"]').onclick = () => { closeVerseMenu(); showVerse(book, ch, v); };
  // Copy uses the same format as Share. The text is usually ready already, so the write stays in the tap.
  const copyBtn = vmenu.querySelector('[data-a="copy"]');
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(vShare ?? await shareReady);
      copyBtn.lastChild.textContent = 'Copied';
    } catch { toast('Could not copy'); }
    setTimeout(closeVerseMenu, 500);
  };
  vmenu.querySelector('[data-a="share"]').onclick = async () => {
    const text = vShare ?? await shareReady;
    closeVerseMenu();
    shareText(text, 'Verse copied');
  };
}
// Open the phone's share sheet; without one, copy the text and say so.
async function shareText(text, copiedMsg) {
  if (navigator.share) { try { await navigator.share({ text }); } catch {} return; }
  try { await navigator.clipboard.writeText(text); toast(copiedMsg); } catch { toast('Could not copy'); }
}
// "verse text" (Genesis 1:2) — plain text only, no footnote marks or italics.
function verseShareText(verse, book, ch, v) {
  return `"${plainText(verse).replace(/\s+/g, ' ').trim()}" (${refLabel(book, ch, v)})`;
}
function closeVerseMenu() {
  vmenu.classList.remove('on');
  document.querySelectorAll('.verse.pressed').forEach((x) => x.classList.remove('pressed'));
  if (sheetState === 'closed') scrim.classList.remove('on');
  scrim.classList.remove('light');
}
scrim.addEventListener('click', closeVerseMenu);
pager.addEventListener('scroll', closeVerseMenu, true);

// ---------- Notes sheet ----------
async function openNotes(book, ch, v, compose = false) {
  const { verse } = await verseContext(book, ch, v);
  const box = h('div', 'notes');
  box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, v))}</span><span class="lang">My notes</span>`));
  box.append(h('div', 'verse-en', safeInline(verse.replace(/\[[GH]\d+\]/g, ''))));
  const list = h('div', 'note-list');
  const form = h('div', 'note-form', `<textarea rows="3" placeholder="Write a note, a prayer, a thought…"></textarea><div class="nf-row"><button class="pill ghost" data-x>Cancel</button><button class="pill solid" data-s>Save note</button></div>`);
  const ta = $('textarea', form);
  let editing = null;
  const paint = () => {
    list.replaceChildren();
    const notes = getNotes(book, ch, v).slice().reverse();
    if (!notes.length) list.append(h('div', 'legend', 'No notes yet for this verse.'));
    for (const n of notes) {
      const card = h('div', 'note-card');
      card.innerHTML = `<div class="nc-date">${esc(fmtDate(n.at, true))}${n.edited ? ' · edited' : ''}</div><div class="nc-text">${esc(n.text).replace(/\n/g, '<br>')}</div>
        <div class="nc-actions"><button data-e>Edit</button><button data-d>Delete</button></div>`;
      $('[data-e]', card).onclick = () => { editing = n.id; ta.value = n.text; form.classList.add('on'); $('[data-s]', form).textContent = 'Save changes'; ta.focus(); };
      const del = $('[data-d]', card);
      del.onclick = () => {
        if (del.dataset.sure) { deleteNote(book, ch, v, n.id); refreshVerse(book, ch, v); paint(); }
        else { del.dataset.sure = 1; del.textContent = 'Tap again to delete'; del.classList.add('warn'); }
      };
      list.append(card);
    }
  };
  const addBtn = h('button', 'pill add-note', '+ Add a note');
  addBtn.onclick = () => { editing = null; ta.value = ''; $('[data-s]', form).textContent = 'Save note'; form.classList.add('on'); setSheet('full'); setTimeout(() => ta.focus(), 250); };
  $('[data-x]', form).onclick = () => { form.classList.remove('on'); ta.blur(); };
  $('[data-s]', form).onclick = () => {
    const t = ta.value.trim();
    if (!t) return;
    editing ? editNote(book, ch, v, editing, t) : addNote(book, ch, v, t);
    editing = null; ta.value = ''; form.classList.remove('on'); ta.blur();
    refreshVerse(book, ch, v); paint();
  };
  box.append(addBtn, form, list);
  paint();
  openSheet(box, compose ? 'full' : 'half');
  if (compose) addBtn.click();
}

// ---------- Books panel ----------
const booksPanel = $('#books-panel');
let testament = 'NT';
let panelTab = 'books';
function renderPanel() {
  $('#books-title').textContent = PAGES.find((p) => p.tab === panelTab)?.title || 'Bible';
  $('#books-top').hidden = !(panelTab === 'books' || panelTab === 'study');
  $('#panel-streak').hidden = !['reading', 'books', 'study'].includes(panelTab);
  if (!$('#panel-streak').hidden) paintHeaderStreak();
  $('#book-list').classList.remove('songs-body');
  if (panelTab === 'books') renderBooks();
  else if (panelTab === 'songs') renderSongs({ list: $('#book-list'), h, esc, toast, setTitle: (t) => { $('#books-title').textContent = t; } });
  else if (panelTab === 'reading') renderTracker();
  else if (panelTab === 'study') renderStudy();
  else if (panelTab === 'bookmarks') renderBookmarks();
  else if (panelTab === 'topics') renderTopics();
  else if (panelTab === 'prayers') renderPrayers();
  else if (panelTab === 'plans') renderPlans($('#book-list'));
  else if (panelTab === 'together') renderTogether($('#book-list'));
  else renderAllNotes();
  if (panelTab !== 'together') stopTogether();
  $('#book-list').scrollTop = 0;
}
function renderBooks() {
  const list = $('#book-list');
  list.replaceChildren();
  if (settings.votd !== false) list.append(votdCard());
  let lastSec = null, lastT = null;
  for (const b of getBooks()) {
    if (b.t !== lastT) { lastT = b.t; list.append(h('div', 'testament-head', `<span>${b.t === 'OT' ? 'Old Testament' : 'New Testament'}</span>`)); }
    const sec = sectionOf(b.id);
    if (sec !== lastSec) { lastSec = sec; list.append(h('div', 'sec-head', `<i style="background:${sec.color}"></i>${esc(sec.name)}`)); }
    const row = h('div', 'book-row' + (b.id === pos.book ? ' cur open' : ''));
    row.style.setProperty('--sec', sec.color);
    const btn = h('button', null, `<span>${esc(b.name)}</span><span class="n">${b.chapters}</span>`);
    const grid = h('div', 'chap-grid');
    for (let c = 1; c <= b.chapters; c++) {
      const cb = h('button', b.id === pos.book && c === pos.ch ? 'cur' : '', String(c));
      cb.onclick = () => { closePanel(booksPanel); show(b.id, c); };
      grid.append(cb);
    }
    btn.onclick = () => {
      const open = !row.classList.contains('open');
      list.querySelectorAll('.book-row.open').forEach((r) => { r.classList.remove('open'); $('.chap-grid', r).style.maxHeight = '0'; });
      if (open) { row.classList.add('open'); grid.style.maxHeight = grid.scrollHeight + 40 + 'px'; setTimeout(() => row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 120); }
    };
    // a Summary pill shows on the row while the book is open (only books that have one)
    loadBookSummary(b.id).then((sm) => {
      if (!sm) return;
      const sp = h('span', 'bsum-pill', 'Summary');
      sp.setAttribute('role', 'button');
      sp.onclick = (e) => { e.stopPropagation(); openBookSummary(b.id, sm); };
      btn.insertBefore(sp, $('.n', btn));
    });
    row.append(btn, grid);
    list.append(row);
    if (row.classList.contains('open')) requestAnimationFrame(() => { grid.style.maxHeight = grid.scrollHeight + 40 + 'px'; });
  }
}

// ---------- Reading tracker ----------
function ring(pct, label, sub) {
  const r = 34, c = 2 * Math.PI * r;
  return `<div class="ring-card"><svg viewBox="0 0 80 80" class="ring-svg"><circle cx="40" cy="40" r="${r}" class="track"/><circle cx="40" cy="40" r="${r}" class="fill${pct ? '' : ' zero'}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg>
    <div class="ring-pct">${Math.round(pct * 100)}<small>%</small></div><div class="ring-label">${label}</div><div class="ring-sub">${sub}</div></div>`;
}
let trackMode = 'bible';
function renderTracker() {
  const list = $('#book-list');
  list.replaceChildren();
  const mode = h('div', 'seg sub', `<button data-k="bible" class="${trackMode === 'bible' ? 'on' : ''}">Bible</button><button data-k="ls" class="${trackMode === 'ls' ? 'on' : ''}">Life-study</button>`);
  mode.querySelectorAll('button').forEach((b) => { b.onclick = () => { trackMode = b.dataset.k; renderTracker(); }; });
  list.append(mode);
  if (trackMode === 'ls') { renderLsTracker(list); return; }
  const bs = getBooks();
  const summary = h('div');
  list.append(summary);
  paintSummary(summary);
  summary._paint = () => paintSummary(summary);
  const seg = h('div', 'seg sub', ['OT', 'NT'].map((t) => `<button data-t="${t}" class="${t === testament ? 'on' : ''}">${t === 'OT' ? 'Old Testament' : 'New Testament'}</button>`).join(''));
  seg.querySelectorAll('button').forEach((b) => { b.onclick = () => { testament = b.dataset.t; renderTracker(); }; });
  list.append(seg);
  trackerRows(list, bs, () => paintSummary(summary));
}
function paintSummary(list) {
  list.replaceChildren();
  const bs = getBooks();
  const sum = (t) => bs.filter((b) => b.t === t).reduce((a, b) => [a[0] + readCount(b.id), a[1] + b.chapters], [0, 0]);
  const [or, ot] = sum('OT'), [nr, nt] = sum('NT');
  const top = h('div', 'tracker-top', ring(or / ot, 'Old Testament', `${or} of ${ot} chapters`) + ring(nr / nt, 'New Testament', `${nr} of ${nt} chapters`));
  list.append(top);
  list.append(h('div', 'tracker-total', `Whole Bible · ${or + nr} of ${ot + nt} chapters · ${Math.round(((or + nr) / (ot + nt)) * 1000) / 10}%`));
}
function trackerRows(list, bs, onChange) {
  const info = h('div', 'read-info');
  for (const b of bs.filter((x) => x.t === testament)) {
    const row = h('div', 'trk-row');
    row.style.setProperty('--sec', sectionOf(b.id).color);
    const n = readCount(b.id);
    const head = h('button', 'trk-head', `<span class="nm">${esc(b.name)}</span><span class="bar"><i style="width:${(n / b.chapters) * 100}%"></i></span><span class="ct">${n}/${b.chapters}</span>`);
    const grid = h('div', 'trk-grid');
    row._paint = () => {
      const k = readCount(b.id);
      $('.ct', head).textContent = `${k}/${b.chapters}`;
      $('.bar i', head).style.width = (k / b.chapters) * 100 + '%';
      $('.trk-all', grid)?._paint();
    };
    head.onclick = () => {
      const open = !row.classList.contains('open');
      list.querySelectorAll('.trk-row.open').forEach((x) => x.classList.remove('open'));
      if (open) {
        row.classList.add('open');
        grid.replaceChildren();
        for (let c = 1; c <= b.chapters; c++) {
          const cb = h('button', 'trk-c' + (readDate(b.id, c) ? ' done' : ''), String(c));
          cb.dataset.book = b.id; cb.dataset.ch = c;
          holdDate(cb, () => showReadInfo(b.id, c));
          cb.onclick = () => {
            const on = toggleRead(b.id, c);
            cb.classList.toggle('done', on);
            row._paint();
            info.classList.remove('on');
            onChange();
          };
          cb.oncontextmenu = (e) => e.preventDefault();
          grid.append(cb);
        }
        const all = selectAllBtn(() => readCount(b.id) >= b.chapters, (on) => {
          setReadMany(b.id, Array.from({ length: b.chapters }, (_, i) => i + 1), on);
          grid.querySelectorAll('.trk-c').forEach((cb) => cb.classList.toggle('done', on));
          row._paint(); info.classList.remove('on'); onChange();
        });
        grid.prepend(all);
        grid.append(info);
        info.textContent = 'Tap to mark read · hold a circle to see its date'; info.classList.remove('on');
      }
    };
    row.append(head, grid);
    list.append(row);
  }
  function showReadInfo(book, c) {
    const d = readDate(book, c);
    info.classList.add('on');
    info.innerHTML = d ? `${esc(refLabel(book, c))} · read ${esc(fmtDate(d, true))}` : `${esc(refLabel(book, c))} · not read yet`;
  }
}

// "Select all" / "Deselect all" for one open book in the tracker. Deselecting asks for a second tap,
// since it clears the dates those chapters were read.
function selectAllBtn(allDone, apply) {
  const wrap = h('div', 'trk-all-row');
  const btn = h('button', 'trk-all');
  wrap.append(btn);
  let sure = false, t;
  wrap._paint = btn._paint = () => {
    const full = allDone();
    if (!full) sure = false;
    btn.textContent = sure ? 'Tap again to deselect all' : full ? 'Deselect all' : 'Select all';
    btn.classList.toggle('full', full);
    btn.classList.toggle('warn', sure);
  };
  btn.onclick = () => {
    clearTimeout(t);
    if (!allDone()) { apply(true); sure = false; }
    else if (!sure) { sure = true; t = setTimeout(() => { sure = false; btn._paint(); }, 3000); }
    else { sure = false; apply(false); }
    btn._paint();
  };
  btn._paint();
  return wrap;
}

// hold a circle (about half a second) to peek at its date without changing it
function holdDate(el, show) {
  let t = null, fired = false;
  const clear = () => { clearTimeout(t); t = null; };
  el.addEventListener('pointerdown', () => { fired = false; clear(); t = setTimeout(() => { fired = true; navigator.vibrate?.(8); show(); }, 450); });
  ['pointerup', 'pointerleave', 'pointercancel', 'pointermove'].forEach((ev) => el.addEventListener(ev, clear));
  el.addEventListener('click', (e) => { if (fired) { e.stopImmediatePropagation(); e.preventDefault(); fired = false; } }, true);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
async function renderLsTracker(list) {
  const m = await lsMap();
  if (!m) { list.append(h('div', 'ls-intro', 'The Life-study library is not available.')); return; }
  const total = m.books.reduce((a, b) => a + b.nums.length, 0);
  const summary = h('div');
  const paint = () => {
    const k = lsReadTotal();
    summary.replaceChildren(h('div', 'tracker-top', ring(k / total, 'Life-study', `${k} of ${total} messages`)));
  };
  paint();
  summary._paint = paint;
  list.append(summary);
  const info = h('div', 'read-info');
  for (const b of m.books) {
    const row = h('div', 'trk-row');
    const fid = m.rng[b.slug]?.[b.nums[0]]?.[0]?.[0];
    row.style.setProperty('--sec', (fid && sectionOf(fid)?.color) || 'var(--gold)');
    const n = lsReadCount(b.slug);
    const head = h('button', 'trk-head', `<span class="nm">${esc(b.title.replace(/^Life-Study of /i, ''))}</span><span class="bar"><i style="width:${(n / b.nums.length) * 100}%"></i></span><span class="ct">${n}/${b.nums.length}</span>`);
    const grid = h('div', 'trk-grid');
    row._paint = () => {
      const k = lsReadCount(b.slug);
      $('.ct', head).textContent = `${k}/${b.nums.length}`;
      $('.bar i', head).style.width = (k / b.nums.length) * 100 + '%';
      $('.trk-all', grid)?._paint();
    };
    head.onclick = () => {
      const open = !row.classList.contains('open');
      list.querySelectorAll('.trk-row.open').forEach((x) => x.classList.remove('open'));
      if (!open) return;
      row.classList.add('open');
      grid.replaceChildren();
      for (const q of b.nums) {
        const cb = h('button', 'trk-c' + (lsReadDate(b.slug, q) ? ' done' : lsPartly(b.slug, q) ? ' part' : ''), String(q));
        cb.dataset.slug = b.slug; cb.dataset.n = q;
        holdDate(cb, () => {
          const d = lsReadDate(b.slug, q);
          const part = !d && Object.keys(lsSecDates(b.slug, q)).length;
          info.classList.add('on');
          info.innerHTML = `${esc(b.title)} · message ${q} · ${d ? 'read ' + esc(fmtDate(d, true)) : part ? `${part} section${part > 1 ? 's' : ''} read so far` : 'not read yet'}`;
        });
        cb.onclick = () => {
          const on = toggleLsRead(b.slug, q);
          cb.classList.toggle('done', on);
          cb.classList.remove('part');
          row._paint();
          info.classList.remove('on');
          paint();
        };
        grid.append(cb);
      }
      grid.prepend(selectAllBtn(() => b.nums.every((q) => lsReadDate(b.slug, q)), (on) => {
        setLsReadMany(b.slug, b.nums, on);
        grid.querySelectorAll('.trk-c').forEach((cb) => { cb.classList.toggle('done', on); cb.classList.remove('part'); });
        row._paint(); info.classList.remove('on'); paint();
      }));
      grid.append(info);
      info.textContent = 'Tap to mark read · hold a circle to see its date'; info.classList.remove('on');
    };
    row.append(head, grid);
    list.append(row);
  }
}

// ---------- All notes ----------
async function renderBookmarks() {
  const list = $('#book-list');
  list.replaceChildren();
  const all = bookmarksList();
  const lsAll = lsBMList().sort((x, y) => y.at.localeCompare(x.at));
  if (!all.length && !lsAll.length) {
    list.append(h('div', 'empty', '<svg viewBox="0 0 24 24"><path d="M7.5 3h9v18l-4.5-3.6L7.5 21z"/></svg><p>Mark your place anywhere.</p><p class="sub">Hold a verse number and choose Bookmark, or select words in a Life-study message and tap Mark. Tap a ribbon in the text to remove it.</p>'));
    return;
  }
  const cnt = all.length + lsAll.length;
  list.append(h('div', 's-status', `${cnt} bookmark${cnt > 1 ? 's' : ''}`));
  for (const m of lsAll) {
    const row = h('div', 'bm-row');
    const go = h('button', 'bm-go', `<span class="bm-ref">${esc(m.title || 'Life-study')} · message ${m.n}</span><span class="bm-txt">${esc(m.quote || '')}</span>`);
    const del = h('button', 'bm-del', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>');
    del.setAttribute('aria-label', 'Remove bookmark');
    row.append(go, del);
    list.append(row);
    go.onclick = () => { openMessage(m.slug, m.n, { focus: m.a, to: m.b, w: 1, bm: 1 }); };
    del.onclick = () => {
      setLsBM(m.slug, m.n, m.a, m.b, '', '', false); paintLsBM_all();
      row.classList.add('gone');
      setTimeout(() => { if (panelTab === 'bookmarks' && booksPanel.classList.contains('on')) renderBookmarks(); }, 220);
      toast('Bookmark removed', { label: 'Undo', fn: () => { setLsBM(m.slug, m.n, m.a, m.b, m.quote, m.title, true); paintLsBM_all(); if (panelTab === 'bookmarks') renderBookmarks(); } });
    };
  }
  for (const b of all) {
    if (!getBook(b.book)) continue;
    const row = h('div', 'bm-row');
    const go = h('button', 'bm-go', `<span class="bm-ref">${esc(refLabel(b.book, b.ch, b.v))}</span><span class="bm-txt"></span>`);
    const del = h('button', 'bm-del', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>');
    del.setAttribute('aria-label', 'Remove bookmark');
    row.append(go, del);
    list.append(row);
    verseContext(b.book, b.ch, b.v).then(({ verse }) => { $('.bm-txt', go).textContent = plainText(verse).replace(/\s+/g, ' ').trim(); }).catch(() => {});
    go.onclick = () => { closePanel(booksPanel); show(b.book, b.ch, b.v, { bm: 1 }); };
    del.onclick = () => {
      setBM(b.book, b.ch, b.v, false); repaintBM(b.book, b.ch, b.v);
      row.classList.add('gone');
      setTimeout(() => { if (panelTab === 'bookmarks' && booksPanel.classList.contains('on')) renderBookmarks(); }, 220);
      toast('Bookmark removed', { label: 'Undo', fn: () => { setBM(b.book, b.ch, b.v, true); repaintBM(b.book, b.ch, b.v); if (panelTab === 'bookmarks') renderBookmarks(); } });
    };
  }
}
function renderAllNotes() {
  const list = $('#book-list');
  list.replaceChildren();
  const notes = allNotes();
  const xs = xnotesList();
  if (!notes.length && !xs.length) {
    list.append(h('div', 'empty', '<svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/></svg><p>Your notes will gather here.</p><p class="sub">Hold any verse, footnote, or life-study portion and choose Note.</p>'));
    return;
  }
  const total = notes.length + xs.length;
  list.append(h('div', 's-status', `${total} note${total > 1 ? 's' : ''}`));
  const all = [...notes, ...xs.map((x) => ({ ...x, x: true }))].sort((a, b) => (b.edited || b.at).localeCompare(a.edited || a.at));
  const rerender = () => { if (booksPanel.classList.contains('on') && panelTab === 'notes') renderAllNotes(); };
  // drag a row left to show Delete (same as the Topics list); Undo puts the note and its marker back
  const swipeRow = (b, onTap, kill, undo) => {
    const sw = h('div', 'topic-sw');
    const del = h('button', 'ts-del', '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>Delete');
    sw.append(del, b);
    swipeToDelete(sw, b, onTap);
    del.onclick = () => {
      sw.style.height = sw.offsetHeight + 'px';
      requestAnimationFrame(() => sw.classList.add('gone'));
      kill();
      setTimeout(rerender, 280);
      toast(`Note deleted`, { label: 'Undo', fn: () => { undo(); rerender(); } });
    };
    list.append(sw);
  };
  for (const n of all) {
    if (n.x) {
      const b = h('button', 'all-note xn', `<div class="r"><span class="lbl"><i class="k">${xKind(n)}</i>${esc(xLabel(n))}</span><span>${esc(fmtDate(n.edited || n.at))}</span></div><div class="q">${esc(n.quote || '')}</div><div class="x">${esc(n.text)}</div>`);
      const repaint = () => { repaintFns(); if (lsCur) paintLsHL(); };
      let gone = null;
      swipeRow(b, () => openXNote(null, n.id, { go: true }),
        () => { gone = deleteXNote(n.id); repaint(); },
        () => { restoreXNote(gone); repaint(); });
      continue;
    }
    // verse notes look like footnote / Life-study notes: gold VERSE tag, then the verse (current text) in the quote bar
    const b = h('button', 'all-note xn', `<div class="r"><span class="lbl"><i class="k">Verse</i>${esc(refLabel(n.book, n.ch, n.v))}</span><span>${esc(fmtDate(n.edited || n.at))}</span></div><div class="q"></div><div class="x">${esc(n.text)}</div>`);
    const q = b.querySelector('.q');
    loadText(settings.source, n.book).then((tx) => { const t = tx.chapters[n.ch - 1]?.[n.v - 1]; if (t) q.textContent = plainText(t); else q.remove(); }).catch(() => q.remove());
    const orig = getNotes(n.book, n.ch, n.v).find((x) => x.id === n.id);
    swipeRow(b, () => { closePanel(booksPanel); show(n.book, n.ch, n.v).then(() => openNotes(n.book, n.ch, n.v)); },
      () => { deleteNote(n.book, n.ch, n.v, n.id); refreshVerse(n.book, n.ch, n.v); },
      () => { restoreNote(n.book, n.ch, n.v, { ...orig }); refreshVerse(n.book, n.ch, n.v); });
  }
}
function openPanel(p) { p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); }
function closePanel(p) { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); }
let planDoneAt = 0;
document.querySelectorAll('.panel .close-btn').forEach((b) => {
  b.onclick = () => {
    const p = b.closest('.panel');
    // special case: on the plan editor, Done does what Start plan / Save changes does
    if (p === booksPanel && panelTab === 'plans' && plansDoneSubmit()) { planDoneAt = Date.now(); return; }
    if (p === booksPanel && Date.now() - planDoneAt < 800) return; // a double tap shouldn't also close the new plan
    closePanel(p);
  };
});
function openBooks(tab = 'books', keepScroll = false) {
  hideOverPill();
  testament = getBook(pos.book).t;
  panelTab = tab;
  renderPanel();
  openPanel(booksPanel);
  if (tab === 'books') requestAnimationFrame(() => $('.book-row.cur', booksPanel)?.scrollIntoView({ block: 'center' }));
  if (tab === 'study' && !keepScroll) lsMap().then(() => requestAnimationFrame(() => $('.ls-book.open', booksPanel)?.scrollIntoView({ block: 'start' })));
}
$('#title').onclick = () => openBooks('books');

// ---------- Search & concordance ----------
const searchPanel = $('#search-panel');
const chatPanel = $('#chat-panel');
const storyPanel = $('#story-panel');
const allPanels = () => [booksPanel, searchPanel, setPanel, lsPanel, chatPanel, storyPanel];
const sInput = $('#search-input');
const sResults = $('#search-results');
const filtersEl = $('#filters');
const allCache = {};
async function loadAll(progress, source = settings.source) {
  if (allCache[source]) return allCache[source];
  const data = [];
  const bs = getBooks();
  for (let i = 0; i < bs.length; i += 6) {
    const chunk = await Promise.all(bs.slice(i, i + 6).map((b) => loadText(source, b.id)));
    chunk.forEach((t, j) => data.push([bs[i + j].id, t]));
    progress?.(Math.min(1, (i + 6) / bs.length));
  }
  allCache[source] = data;
  return data;
}
let jcache = {};
const getData = (p) => (jcache[p] ||= dataFetch(p).then((r) => r.json()));
const stripMarks = (s) => s.normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '').toLowerCase();

const search = { exact: false, mode: 'en', testament: 'all', books: new Set(), chapters: '', pos: 'any', verseNum: '', lemma: null };
function parseRanges(str) {
  const out = [];
  for (const part of str.split(/[,\s]+/).filter(Boolean)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (m) out.push([+m[1], +(m[2] || m[1])]);
  }
  return out;
}
function filterCount() {
  return (search.testament !== 'all') + (search.books.size > 0) + (!!search.chapters.trim()) + (search.pos !== 'any');
}
function makeFilter() {
  const ranges = parseRanges(search.chapters);
  const vn = parseInt(search.verseNum, 10);
  return (bid, ch, v, nVerses, isLastChapter) => {
    const b = getBook(bid);
    if (search.testament !== 'all' && b.t !== search.testament) return false;
    if (search.books.size && !search.books.has(bid)) return false;
    if (ranges.length && !ranges.some(([a, z]) => ch >= a && ch <= z)) return false;
    switch (search.pos) {
      case 'bookFirst': return ch === 1 && v === 1;
      case 'bookLast': return isLastChapter && v === nVerses;
      case 'chFirst': return v === 1;
      case 'chLast': return v === nVerses;
      case 'num': return !vn || v === vn;
      default: return true;
    }
  };
}
const POS = [['any', 'Any verse'], ['bookFirst', 'First verse of each book'], ['bookLast', 'Last verse of each book'], ['chFirst', 'First verse of each chapter'], ['chLast', 'Last verse of each chapter'], ['num', 'Verse number…']];
function renderFilters() {
  const bs = getBooks();
  filtersEl.innerHTML = `
    <div class="f-sec"><div class="f-h">Testament</div>
      <div class="seg f-t">${[['all', 'Whole Bible'], ['OT', 'Old'], ['NT', 'New']].map(([k, l]) => `<button data-t="${k}" class="${search.testament === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="f-sec"><div class="f-h">Sections</div>
      <div class="f-books">${SECTIONS.filter((x) => search.testament === 'all' || getBook(x.books[0]).t === search.testament).map((x) => `<button data-sec="${x.id}" class="chip sec${x.books.every((id) => search.books.has(id)) ? ' on' : ''}" style="--sec:${x.color}"><i></i>${esc(x.name)}</button>`).join('')}</div></div>
    <div class="f-sec"><div class="f-h">Books <button class="f-clear" data-clear="books">${search.books.size ? 'Clear' : ''}</button></div>
      <div class="f-books">${bs.filter((b) => search.testament === 'all' || b.t === search.testament).map((b) => `<button data-b="${b.id}" class="chip bk${search.books.has(b.id) ? ' on' : ''}" style="--sec:${sectionOf(b.id).color}">${esc(b.name)}</button>`).join('')}</div></div>
    <div class="f-sec"><div class="f-h">Chapters</div>
      <input class="f-in" id="f-ch" inputmode="text" placeholder="e.g. 1-3, 8" value="${esc(search.chapters)}"></div>
    <div class="f-sec"><div class="f-h">Which verses</div>
      <div class="f-pos">${POS.map(([k, l]) => `<button data-p="${k}" class="radio${search.pos === k ? ' on' : ''}"><i></i>${l}</button>`).join('')}</div>
      <input class="f-in${search.pos === 'num' ? '' : ' hide'}" id="f-vn" inputmode="numeric" placeholder="Verse number, e.g. 16" value="${esc(search.verseNum)}"></div>
    <div class="f-foot"><button class="pill ghost" id="f-reset">Reset</button><button class="pill solid" id="f-done">Show results</button></div>`;
  filtersEl.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { search.testament = b.dataset.t; renderFilters(); }; });
  filtersEl.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => { const id = b.dataset.b; search.books.has(id) ? search.books.delete(id) : search.books.add(id); b.classList.toggle('on'); $('[data-clear]', filtersEl).textContent = search.books.size ? 'Clear' : ''; }; });
  filtersEl.querySelectorAll('[data-sec]').forEach((b) => {
    b.onclick = () => {
      const sec = SECTIONS.find((x) => x.id === b.dataset.sec);
      const all = sec.books.every((id) => search.books.has(id));
      sec.books.forEach((id) => (all ? search.books.delete(id) : search.books.add(id)));
      renderFilters();
    };
  });
  $('[data-clear]', filtersEl).onclick = () => { search.books.clear(); renderFilters(); };
  filtersEl.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { search.pos = b.dataset.p; renderFilters(); if (search.pos === 'num') $('#f-vn').focus(); }; });
  $('#f-ch').oninput = (e) => { search.chapters = e.target.value; };
  $('#f-vn').oninput = (e) => { search.verseNum = e.target.value; };
  $('#f-reset').onclick = () => { Object.assign(search, { testament: 'all', chapters: '', pos: 'any', verseNum: '' }); search.books.clear(); renderFilters(); };
  $('#f-done').onclick = () => toggleFilters(false);
}
function toggleFilters(on) {
  const was = filtersEl.classList.contains('on');
  if (on) renderFilters();
  filtersEl.classList.toggle('on', on);
  $('#filter-btn').classList.toggle('active', on);
  // closing the filters any way (Show results or the filter button) shows results that match the chips
  if (!on) { paintChips(); if (was) runSearch(); }
}
function paintChips() {
  const n = filterCount();
  $('.fcount', searchPanel).textContent = n ? n : '';
  const chips = [];
  if (search.testament !== 'all') chips.push(search.testament === 'OT' ? 'Old Testament' : 'New Testament');
  if (search.books.size) {
    const full = SECTIONS.filter((x) => x.books.every((id) => search.books.has(id)));
    const rest = [...search.books].filter((id) => !full.some((x) => x.books.includes(id)));
    const parts = [...full.map((x) => x.name), ...rest.map((id) => getBook(id).name)];
    chips.push(parts.length <= 3 ? parts.join(', ') : `${search.books.size} books`);
  }
  if (search.chapters.trim()) chips.push(`Ch. ${search.chapters.trim()}`);
  if (search.pos !== 'any') chips.push(search.pos === 'num' ? `Verse ${search.verseNum || '?'}` : POS.find((x) => x[0] === search.pos)[1]);
  const fc = $('.fchips', searchPanel);
  fc.innerHTML = chips.map((c) => `<span class="fchip">${esc(c)}</span>`).join('') + (chips.length ? '<button class="fchip clear">Clear filters</button>' : '');
  const cl = $('.fchip.clear', fc);
  if (cl) cl.onclick = () => { Object.assign(search, { testament: 'all', chapters: '', pos: 'any', verseNum: '' }); search.books.clear(); paintChips(); runSearch(); };
}
$('#filter-btn').onclick = () => toggleFilters(!filtersEl.classList.contains('on'));
searchPanel.querySelectorAll('.mode button').forEach((b) => {
  b.onclick = () => {
    search.mode = b.dataset.m; search.lemma = null;
    searchPanel.querySelectorAll('.mode button').forEach((x) => x.classList.toggle('on', x === b));
    sInput.placeholder = search.mode === 'en' ? 'Search the Bible' : 'Greek or Hebrew word, e.g. logos, rhema, λόγος, G3056';
    runSearch();
  };
});
$('#search-clear').onclick = () => { sInput.value = ''; search.lemma = null; sInput.focus(); runSearch(); };

function openSearch(q, mode) {
  openPanel(searchPanel);
  paintChips();
  if (mode) searchPanel.querySelector(`.mode [data-m="${mode}"]`).click();
  if (q != null) { sInput.value = q; runSearch(); } else setTimeout(() => sInput.focus(), 300);
}
$('#btn-search').onclick = () => openSearch();
$('#books-top').onclick = () => $('#book-list').scrollTo({ top: 0, behavior: 'smooth' });
$('#btn-top').onclick = () => panes[1].scrollTo({ top: 0, behavior: 'smooth' });
let searchToken = 0;
function verseRef(bid, c, v) { return refLabel(bid, c, v); }

async function runSearch() {
  const q = sInput.value.trim();
  $('#search-clear').classList.toggle('on', !!q);
  const token = ++searchToken;
  sResults.replaceChildren();
  sResults.scrollTop = 0;
  const posOnly = search.pos !== 'any' && (search.pos !== 'num' || search.verseNum);
  if (q.length < 2 && !(posOnly && search.mode === 'en')) return;
  const status = h('div', 's-status', 'Searching…');
  sResults.append(status);
  const data = await loadAll((p) => { status.textContent = `Loading the Bible… ${Math.round(p * 100)}%`; });
  if (token !== searchToken) return;
  const textOf = new Map(data);
  const keep = makeFilter();
  const hits = [];
  const strongM = /^([GHgh])0*(\d{1,5})$/.exec(q);
  if (search.mode === 'orig' || strongM) {
    // find lemma(s)
    const L = strongM ? strongM[1].toUpperCase() : null;
    const lists = await Promise.all((L ? [L] : ['G', 'H']).map((x) => getData(`idx/${x}-lemmas.json`)));
    let cands;
    if (strongM) cands = lists[0].filter((x) => x[0] === `${L}${strongM[2]}`);
    else {
      const nq = stripMarks(q).replace(/[.'’]/g, '');
      const all = lists.flat();
      const exact = all.filter((x) => x[5] === nq || x[6] === nq);
      const pref = all.filter((x) => !exact.includes(x) && (x[5].startsWith(nq) || x[6].startsWith(nq)));
      cands = [...exact, ...pref].slice(0, 12);
    }
    if (token !== searchToken) return;
    if (!cands.length) { status.textContent = 'No Greek or Hebrew word found. Try a transliteration like logos, agape, ruach, or a Strong\'s number.'; return; }
    const lem = cands.find((x) => x[0] === search.lemma) || cands[0];
    search.lemma = lem[0];
    const pick = h('div', 'lemma-row');
    for (const c of cands) {
      const b = h('button', 'lemma' + (c === lem ? ' on' : ''), `<span class="lo${c[0][0] === 'H' ? ' heb' : ''}">${esc(c[1])}</span><span class="lt">${esc(c[0][0] === 'H' ? fmtTranslit(c[2]) : c[2])} · ${esc(c[3])}</span><span class="lc">${c[0]} · ${c[4]}×</span>`);
      b.onclick = () => { search.lemma = c[0]; runSearch(); };
      pick.append(b);
    }
    sResults.prepend(pick);
    const idx = await getData(`idx/${lem[0][0]}${Math.floor(+lem[0].slice(1) / 1000)}.json`);
    if (token !== searchToken) return;
    const bs = getBooks();
    for (const r of idx[lem[0]] || []) {
      const [bi, c, v, form] = r.split('.');
      const bid = bs[+bi].id;
      const t = textOf.get(bid);
      const vs = t?.chapters[+c - 1] || [];
      if (!keep(bid, +c, +v, vs.length, +c === t.chapters.length)) continue;
      hits.push([bid, +c, +v, safeInline(plainText(vs[+v - 1] || '')), form, lem[0][0] === 'H']);
    }
  } else {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const B = search.exact ? "(?<![A-Za-z’'])" : '', E = search.exact ? "(?![A-Za-z])" : '';
    const re = terms.length ? new RegExp(`${B}(${terms.map(escRe).join('|')})${E}`, 'gi') : null;
    const termRes = terms.map((t) => new RegExp(`${B}${escRe(t)}${E}`, 'i'));
    for (const [bid, t] of data) {
      const lastC = t.chapters.length;
      t.chapters.forEach((vs, ci) => vs.forEach((v, vi) => {
        if (!keep(bid, ci + 1, vi + 1, vs.length, ci + 1 === lastC)) return;
        const p = plainText(v);
        const lp = p.toLowerCase();
        if (search.exact ? termRes.every((r) => r.test(p)) : terms.every((x) => lp.includes(x))) hits.push([bid, ci + 1, vi + 1, re ? esc(p).replace(re, '<mark>$1</mark>') : esc(p)]);
      }));
    }
  }
  status.textContent = hits.length ? `${hits.length.toLocaleString()} verse${hits.length === 1 ? '' : 's'}` : filterCount() ? 'No verses found with these filters' : 'No verses found';
  if (search.mode === 'orig' || strongM) sResults.firstChild.after(status);
  let shown = 0;
  const more = () => {
    const frag = document.createDocumentFragment();
    const end = Math.min(hits.length, shown + 150);
    for (; shown < end; shown++) {
      const [bid, c, v, html, form, heb] = hits[shown];
      const b = h('button', 's-hit', `<div class="r">${esc(verseRef(bid, c, v))}${form ? `<span class="form${heb ? ' heb' : ''}">${esc(form)}</span>` : ''}</div><div class="x">${html}</div>`);
      b.onclick = () => { closePanel(searchPanel); show(bid, c, v); };
      frag.append(b);
    }
    sResults.append(frag);
  };
  more();
  sResults.onscroll = () => {
    if (sResults.scrollTop + sResults.clientHeight > sResults.scrollHeight - 600 && shown < hits.length) more();
  };
}
let sTimer;
sInput.addEventListener('input', () => { clearTimeout(sTimer); search.lemma = null; $('#search-clear').classList.toggle('on', !!sInput.value); sTimer = setTimeout(runSearch, 350); });
sInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { sInput.blur(); runSearch(); } });

// ---------- Settings panel ----------
const setPanel = $('#settings-panel');
const setBody = $('#settings-body');
function openSettings() {
  resetSettingsView();
  renderSettingsView(setBody);
  setBody.scrollTop = 0;
  openPanel(setPanel);
}
$('#btn-settings').onclick = openSettings;

// ---------- Side menu (the ≡ button) ----------
// One block per page. Tapping one opens that page and slides the menu away.
const PAGES = [
  { id: 'read', title: 'Read', icon: '<path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.6v13.2c3.6 0 6.2.6 8 1.9 1.8-1.3 4.4-1.9 8-1.9V4.6c-3.6 0-6.2.6-8 1.9zM12 6.5v13.2"/>' },
  { id: 'books', tab: 'books', title: 'Bible', sub: 'Books and chapters', icon: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>' },
  { id: 'study', tab: 'study', title: 'Life-Study', sub: 'Messages by chapter', icon: '<path d="M6 4h9.5L19 7.5V20H6z"/><path d="M9 10h7M9 13.5h7M9 17h4.5"/>' },
  { id: 'story', title: 'Timeline', sub: 'The Bible’s story and map', icon: '<path d="M3 13c3 0 3-5.5 6-5.5s3 8 6 8 3-4.5 6-4.5"/><circle cx="9" cy="7.5" r="1.8"/><circle cx="15" cy="15.5" r="1.8"/>' },
  { id: 'reading', tab: 'reading', title: 'Tracker', sub: 'Chapters you’ve read', icon: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.3l2.4 2.4 4.8-5"/>' },
  { id: 'plans', tab: 'plans', title: 'Plans', sub: 'Reading plans', icon: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8.5 14l2 2 4-4"/>' },
  { id: 'together', tab: 'together', title: 'Together', sub: 'Connect with others', icon: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><circle cx="16.6" cy="9.3" r="2.6"/><path d="M15.4 13.9c2.6-.2 4.5 1.5 5.1 4.6"/>' },
  { id: 'bookmarks', tab: 'bookmarks', title: 'Bookmarks', sub: 'Places you’ve marked', icon: '<path d="M7.5 3h9v18l-4.5-3.6L7.5 21z"/>' },
  { id: 'notes', tab: 'notes', title: 'Notes', sub: 'Your own comments', icon: '<path d="M5 4h14v12H9l-4 4z"/>' },
  { id: 'topics', tab: 'topics', title: 'Topics', sub: 'Verses gathered by theme', icon: '<path d="M6 4h12v16l-6-4-6 4z"/>' },
  { id: 'prayers', tab: 'prayers', title: 'Prayers', sub: 'Keep a prayer log', icon: '<path d="M12 3.5c2.6 3 4.6 5.6 4.6 8.7a4.6 4.6 0 0 1-9.2 0c0-1.6.6-3 1.6-4.3.3 1.4 1 2.3 2 2.7-.5-2.6.1-4.9 1-7.1z"/><path d="M6 20.5h12"/>' },
  { id: 'songs', tab: 'songs', title: 'Hymns', sub: 'Hymnal, Blue Songbook and more', icon: '<path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>' },
  { id: 'chat', title: 'Chat', sub: 'Ask AI', icon: '<path d="M4.5 5.5h15v10h-8l-4.5 3.8V15.5h-2.5z"/><path d="M9 9.5h6M9 12.3h3.5"/>' },
  { id: 'search', title: 'Search', sub: 'Words, phrases, Greek & Hebrew', icon: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>' },
  { id: 'settings', title: 'Settings', sub: 'Customize text, theme, preferences, save data', icon: $('#btn-settings svg').innerHTML, gear: true },
];
const drawer = $('#drawer');
const drawerScrim = $('#drawer-scrim');
const drList = $('.dr-list', drawer);
function currentPage() {
  if (setPanel.classList.contains('on')) return 'settings';
  if (storyPanel.classList.contains('on')) return 'story';
  if (chatPanel.classList.contains('on')) return 'chat';
  if (searchPanel.classList.contains('on')) return 'search';
  if (lsPanel.classList.contains('on')) return 'lsmsg';
  if (booksPanel.classList.contains('on')) return panelTab;
  return 'read';
}
function paintDrawer() {
  const cur = currentPage();
  drList.replaceChildren();
  for (const pg of PAGES.filter((x) => x.id !== 'chat' || chatEnabled())) {
    if (pg.id === 'settings') drList.append(h('div', 'dr-sep'));
    const sub = pg.id === 'read' ? refLabel(pos.book, pos.ch) : pg.sub;
    const on = pg.id === cur || (cur === 'lsmsg' && pg.id === 'study');
    const b = h('button', `dr-item${on ? ' on' : ''}`, `<span class="dr-ico"><svg viewBox="0 0 24 24"${pg.gear ? ' class="gear"' : ''}>${pg.icon}</svg></span><span class="dr-txt"><b>${esc(pg.title)}</b><small>${esc(sub)}</small></span>`);
    b.dataset.pg = pg.id;
    if (on) b.setAttribute('aria-current', 'page');
    b.onclick = () => goPage(pg.id);
    drList.append(b);
  }
}
function openDrawer() {
  paintDrawer();
  drawer.style.transform = '';
  drawer.classList.add('on');
  drawerScrim.classList.add('on');
  drawer.setAttribute('aria-hidden', 'false');
  $('#btn-menu').setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => $('.dr-item.on', drawer)?.scrollIntoView({ block: 'nearest' }));
}
function closeDrawer() {
  drawer.style.transform = '';
  drawerScrim.style.opacity = '';
  drawer.classList.remove('on');
  drawerScrim.classList.remove('on');
  drawer.setAttribute('aria-hidden', 'true');
  $('#btn-menu').setAttribute('aria-expanded', 'false');
}
// Switching from one full page to another happens behind the menu, without the slide-up.
function swapPanels(keep) {
  for (const p of allPanels()) {
    if (p === keep || !p.classList.contains('on')) continue;
    p.classList.add('instant');
    closePanel(p);
    setTimeout(() => p.classList.remove('instant'), 60);
  }
}
function instantOpen(p, open) {
  const was = allPanels().some((x) => x.classList.contains('on'));
  if (was) p.classList.add('instant');
  open();
  swapPanels(p);
  if (was) setTimeout(() => p.classList.remove('instant'), 60);
}
let chatFrom = 'read';
function goPage(id) {
  const pg = PAGES.find((x) => x.id === id);
  if (id === 'chat') chatFrom = currentPage();
  hideOverPill();
  if (id === currentPage()) { closeDrawer(); return; }
  closeDrawer();
  closeVerseMenu();
  if (id === 'read') { for (const p of allPanels()) closePanel(p); return; }
  if (id === 'study' && lsPanel.classList.contains('on')) { lsToList(); return; }
  if (id === 'chat') return instantOpen(chatPanel, () => { renderChat(); openPanel(chatPanel); });
  if (id === 'story') return openStory();
  if (id === 'search') return instantOpen(searchPanel, () => openSearch());
  if (id === 'settings') return instantOpen(setPanel, openSettings);
  if (id === 'songs') resetSongs();
  if (id === 'plans') resetPlansView();
  if (id === 'together') resetTogetherView();
  if (booksPanel.classList.contains('on')) {
    swapPanels(booksPanel);
    panelTab = pg.tab;
    renderPanel();
    $('#book-list').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    return;
  }
  instantOpen(booksPanel, () => openBooks(pg.tab));
}
// Trial: the reading page's ≡ opens the Bible page; that page's own ≡ opens the side menu.
$('#btn-menu').onclick = () => openBooks('books');
document.querySelectorAll('.panel .menu-btn').forEach((b) => { b.onclick = openDrawer; });
drawerScrim.onclick = closeDrawer;
drawerScrim.addEventListener('pointerup', (e) => { if (drawerScrim.classList.contains('on') && !drawer.classList.contains('drag')) { e.preventDefault(); swallowGhost(); closeDrawer(); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('on')) closeDrawer(); });
// Swipe the menu back to the left to close it. It follows the finger, and the
// reader underneath never sees these touches, so chapter swiping isn't affected.
{
  let x0 = null, y0 = 0, dx = 0, horiz = null;
  const start = (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; horiz = null; };
  const move = (e) => {
    if (x0 == null) return;
    const t = e.touches[0];
    const mx = t.clientX - x0, my = t.clientY - y0;
    if (horiz == null && Math.abs(mx) + Math.abs(my) > 8) horiz = Math.abs(mx) > Math.abs(my);
    if (!horiz) return;
    e.preventDefault();
    dx = Math.min(0, mx);
    drawer.classList.add('drag');
    drawer.style.transform = `translateX(${dx}px)`;
    drawerScrim.style.opacity = String(Math.max(0, 1 + dx / drawer.offsetWidth));
  };
  const end = () => {
    if (x0 == null) return;
    drawer.classList.remove('drag');
    if (horiz && dx < -Math.min(80, drawer.offsetWidth * 0.25)) closeDrawer();
    else { drawer.style.transform = ''; drawerScrim.style.opacity = ''; }
    x0 = null;
  };
  for (const el of [drawer, drawerScrim]) {
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
  }
}
async function sampleText() {
  try { const t = await loadText(settings.source, 'Jhn'); return t.chapters[0].slice(0, 2).map((v) => safeInline(plainText(v))); } catch { return null; }
}
initTogether({
  isOpen: () => booksPanel.classList.contains('on') && panelTab === 'together',
  rerender: () => { const lb = $('#book-list'), top = lb.scrollTop; renderTogether(lb).then(() => { lb.scrollTop = top; }); },
  openSheet: (el, st) => openSheet(el, st, true), closeSheet: () => setSheet('closed'), toast,
  openPlans: () => { resetPlansView(); panelTab = 'plans'; renderPanel(); },
  newPlanForGroup: () => { newPlanForGroup(); panelTab = 'plans'; renderPanel(); },
  openPlan: (id) => { showPlanDetail(id); panelTab = 'plans'; renderPanel(); },
  editPlan: (id) => { showPlanEdit(id); panelTab = 'plans'; renderPanel(); },
});
// After Upload (restore): pick up the restored settings and reading position in memory
onRestore(() => {
  const src = settings.source;
  for (const k of Object.keys(settings)) delete settings[k];
  Object.assign(settings, DEFAULTS, JSON.parse(localStorage.getItem('settings') || '{}'), { source: src });
  const p = JSON.parse(localStorage.getItem('pos') || 'null');
  if (p && getBook(p.book)) { pos = p; resumeAt = p.rv ? { book: p.book, ch: p.ch, v: p.rv, off: p.ro || 0 } : null; }
  applySettings();
  reloadChatCfg();
});
initChat({
  toast, share: shareText,
  audioPause: () => { if (pl.playing) { pl.playing = false; pl.token++; synth?.cancel(); plPaint(); } },
  voice: {
    speak: (text, done) => {
      if (!synth) return done();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(speakable(text));
      u.rate = settings.rate || 1;
      const vc = voices().find((v) => v.voiceURI === settings.voice) || bestVoice();
      if (vc) u.voice = vc;
      u.lang = vc?.lang || 'en-US';
      let fin = false; const end = () => { if (!fin) { fin = true; done(); } };
      u.onend = end; u.onerror = end;
      setTimeout(() => synth.speak(u), 90);
    },
    cancel: () => synth?.cancel(),
  },
  act: {
    snapshot: () => ({ theme: settings.theme, textSize: settings.fs, font: settings.font, speed: settings.rate || 1 }),
    goTab: (id) => { closePeek(true); goPage(id); },
    openTopic: (id) => { closePeek(true); topicOpen = id; if (currentPage() === 'topics') renderTopics(); else goPage('topics'); },
    findSong, openSong: (id) => { closePeek(true); goPage('songs'); queueSong(id); },
    setSetting: (k, v) => {
      const prev = settings[k];
      if (k === 'theme') { if (!THEMES.some((t) => t[0] === v)) return null; settings.theme = v; }
      else if (k === 'fs') { const n = Math.min(30, Math.max(15, Math.round(+v))); if (!n) return null; settings.fs = n; }
      else if (k === 'font') { if (!FONTS.some((f) => f[0] === v)) return null; settings.font = v; }
      else return null;
      saveSettings(); applySettings();
      return { prev, label: { theme: 'the theme', fs: 'the text size', font: 'the font' }[k], shown: k === 'theme' ? THEMES.find((t) => t[0] === v)[1] : k === 'font' ? FONTS.find((f) => f[0] === v)[1] : String(settings.fs) };
    },
    audio: {
      stop: () => plStop(),
      pause: () => { if (pl.playing) { pl.playing = false; pl.token++; synth?.cancel(); plPaint(); } },
      resume: () => { if (pl.on && !pl.playing) { pl.playing = true; speakCurrent(); return true; } return false; },
      setRate: (x) => { const prev = settings.rate || 1; settings.rate = x; saveSettings(); if (pl.playing) speakCurrent(); return prev; },
      setTimer: (ms) => { if (!pl.on) return false; pl.sleepMin = Math.max(1, Math.round(ms / 60000)); sleepSet({ at: Date.now() + ms, exact: true }); return true; },
    },
    openBible: async (book, ch, v) => { closePeek(true); closeDrawer(); for (const p of allPanels()) closePanel(p); await show(book, ch, v); },
    openLs: async (slug, n) => { closePeek(true); closeDrawer(); await openMessage(slug, n); },
    playBible: async (book, ch, v, ms, to) => {
      if (!synth) { toast('Read aloud is not available on this device'); return; }
      closePeek(true); closeDrawer(); for (const p of allPanels()) closePanel(p);
      await show(book, ch, v > 1 ? v : undefined);
      pl.ps = null; pl.seg = null; pl.on = true; pl.mode = 'bible'; pl.book = book; pl.ch = ch; pl.v = v || 1; pl.range = null;
      pl.left = to ? 'range' : ms ? 'inf' : settings.chapters || 1;
      if (to) pl.range = { fb: book, fc: ch, fv: v || 1, tb: book, tc: ch, tv: to };
      plOpen();
      if (ms) { pl.sleepMin = Math.max(1, Math.round(ms / 60000)); sleepSet({ at: Date.now() + ms, exact: true }); }
    },
    playLs: async (slug, n, dataI, ms) => {
      if (!synth) { toast('Read aloud is not available on this device'); return; }
      closePeek(true); closeDrawer();
      await openMessage(slug, n);
      await plSetMessage(slug, n);
      pl.ps = null; pl.seg = null; pl.on = true; pl.mode = 'ls';
      const ss = plSents() || [];
      pl.i = Math.max(0, ss.findIndex((el) => +el.dataset.i === dataI));
      pl.left = ms ? 'inf' : settings.lsMsgs || 1; pl.lsRange = null;
      plOpen();
      if (ms) { pl.sleepMin = Math.max(1, Math.round(ms / 60000)); sleepSet({ at: Date.now() + ms, exact: true }); }
    },
  },
  // what the person was looking at when they opened Chat: the Life-study message, or the Bible chapter (and the verse near the top)
  here: () => (chatFrom === 'lsmsg' && lsCur ? { ls: { slug: lsCur.slug, n: lsCur.n } } : { book: pos.book, ch: pos.ch, v: pos.rv || 0 }),
  xrefClick: (e) => fnLinkClick(e),
  peekContext: async (b, c) => { const x = await loadContext(b, String(c)); if (x) openContext(b, c, x); },
  settings, currentPos: () => ({ book: pos.book, ch: pos.ch }), loadAll: () => loadAll(), currentBook: () => pos.book, goPage: (id) => goPage(id), openPeek: (c, f) => openPeek(c, f), closePeek: () => closePeek(true),
  peekMessage: (slug, n) => peekMessage(slug, n), goVerse: (b, c, v) => goFromLs(b, c, v),
  peekVerse: (book, c, v) => peekPassages([{ spec: { book, c1: c, v1: v, c2: c, v2: v, whole: false }, title: refLabel(book, c, v) }]),
});
initViews({
  openSheet: (el, st) => openSheet(el, st, true),
  openGroup: (code) => { resetTogetherView(); openGroupView(code); },
  backToGroup: (id) => { createWithPlan(id); panelTab = 'together'; renderPanel(); },
  settings, saveSettings, applySettings, toast, show: (b, c, v) => show(b, c, v), openMessage: (s, n, o) => openMessage(s, n, o),
  closeBooks: () => closePanel(booksPanel), rerenderPanel: () => renderPanel(), rerenderReader: () => show(pos.book, pos.ch),
  sampleText,
  listenPlan: (p, cont) => psStart(p, cont && psLast?.planId === p.id ? psLast.date : null),
  canContinue: (p) => psLast?.planId === p.id,
});

// Under "Mark chapter as read": the next reading in today's plan, when this chapter is part of it.
async function paintPlanSlot(slot, mark, book, ch) {
  let info = null;
  try { info = await nextInPlan(book, ch); } catch {}
  slot.replaceChildren();
  if (!info) return;
  if (readDate(book, ch) && !info.thisDone) {
    // read before this plan started: offer to count it again today
    mark.classList.remove('done');
    mark.dataset.again = '1';
    mark.innerHTML = '<span class="ring"></span>Mark as read for your plan';
  }
  if (info.next && (info.thisDone || readDate(book, ch))) {
    const b = h('button', 'plan-next', `<span><small>Next in ${esc(info.plan.name)}</small>${esc(unitText(info.next))}</span><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`);
    b._unit = info.next;
    slot.append(b);
  } else if (!info.next && info.thisDone) {
    slot.append(h('div', 'plan-done', `Today’s reading in ${esc(info.plan.name)} is done.`));
  }
}
// When anything is marked read (anywhere: reader, tracker, plans, Life-study), refresh every view that shows it:
// the reader's mark buttons and plan hints, an open Plans page (list, plan, or whole schedule), the Bible page's
// "today" card, an open tracker, and an open Life-study message.
let rcTimer;
onReadChange(() => {
  clearTimeout(rcTimer);
  rcTimer = setTimeout(refreshReadViews, 30);
});
function refreshReadViews() {
  if (storyPanel.classList.contains('on')) story().then((s) => s.refresh());
  document.querySelectorAll('.chapter').forEach((c) => {
    const slot = c.querySelector('.plan-slot'), mark = c.querySelector('.mark-read');
    if (slot && mark) { paintMark(mark); paintPlanSlot(slot, mark, c.dataset.book, +c.dataset.ch); }
  });
  if (lsPanel.classList.contains('on') && lsCur) {
    const mk = $('.ls-mark', lsBodyEl); if (mk) paintLsMark(mk);
    $('.ls-part-mark', lsBodyEl)?._paint?.();
    const slot = $('.ls-plan-slot', lsBodyEl); if (slot) paintLsPlanSlot(slot, lsCur.slug, lsCur.n);
  }
  if (!booksPanel.classList.contains('on')) return;
  const lb = $('#book-list'), top = lb.scrollTop;
  if (panelTab === 'plans' && !plansEditing()) renderPlans(lb).then(() => { lb.scrollTop = top; });
  else if (panelTab === 'together' && !togetherEditing()) renderTogether(lb).then(() => { lb.scrollTop = top; });
  else if (panelTab === 'reading') {
    // repaint tracker circles and counts in place, so open books stay open
    if (trackMode === 'ls') {
      lb.querySelectorAll('.trk-c[data-slug]').forEach((cb) => {
        cb.classList.toggle('done', !!lsReadDate(cb.dataset.slug, +cb.dataset.n));
        cb.classList.toggle('part', lsPartly(cb.dataset.slug, +cb.dataset.n));
      });
    } else lb.querySelectorAll('.trk-c[data-book]').forEach((cb) => cb.classList.toggle('done', !!readDate(cb.dataset.book, +cb.dataset.ch)));
    lb.querySelectorAll('.trk-row').forEach((row) => row._paint?.());
    lb.querySelector('.tracker-top')?.parentElement?._paint?.();
  }
}

// ---------- Timeline (src/story): the Bible's story, map, lives, kings, Gospels, prophecies, the seven churches, Revelation ----------
// Its code and data load the first time they are needed.
let storyP = null;
function story() {
  return (storyP ||= import('./story/index.js').then((m) => m.initStory($('#story-body'), {
    pos: () => pos, read: (b, c) => !!readDate(b, c), name: (b) => getBook(b).name, chapters: (b) => getBook(b).chapters,
    short: (b) => (getBook(b).name.length < 8 ? getBook(b).name : STORY_ABBR[b] || getBook(b).name),
    label: storyLabel, snippet: storySnippet, passage: storyPassage, openPeek, closePeek: () => closePeek(true), openChapter: storyGo, openStory,
    peek: (refs) => peekPassages(refs.map((r) => ({ title: storyLabel(r), spec: { book: r.book, c1: r.c1, v1: r.v1 || 1, c2: r.c2, v2: r.v2, whole: !r.v1 } }))),
    span: (a, b) => { const f = (y) => `${Math.round(Math.abs(y))}`; return a < 0 && b < 0 ? `c. ${f(a)}–${f(b)} BC` : a < 0 ? `c. ${f(a)} BC – AD ${f(b)}` : `c. AD ${f(a)}–${f(b)}`; },
    info: async (b) => (await loadText(settings.source, b)).info, // the book's own introduction lines
    note: (b, c, v, mark) => peekNote(b, c, v, mark), message: (slug, n) => peekMessage(slug, n),
    planSpots: storyPlanSpots, visible: () => storyPanel.classList.contains('on'),
  })).catch((e) => { storyP = null; throw e; }));
}
const STORY_ABBR = { Deu: 'Deut', '1Sa': '1 Sam', '2Sa': '2 Sam', '1Ch': '1 Chron', '2Ch': '2 Chron', Neh: 'Neh', Pro: 'Prov', Ecc: 'Eccl', Sng: 'Song', Jer: 'Jer', Lam: 'Lam', Ezk: 'Ezek', Hab: 'Hab', Zep: 'Zeph', Zec: 'Zech', Mal: 'Mal', Mat: 'Matt', '1Co': '1 Cor', '2Co': '2 Cor', Gal: 'Gal', Eph: 'Eph', Php: 'Phil', Col: 'Col', '1Th': '1 Thes', '2Th': '2 Thes', '1Ti': '1 Tim', '2Ti': '2 Tim', Phm: 'Philem', '1Pe': '1 Pet', '2Pe': '2 Pet', Rev: 'Rev' };
const storyLabel = (r) => `${getBook(r.book).name} ${r.c1}${r.v1 ? `:${r.v1}` : ''}${r.c2 !== r.c1 ? `–${r.c2}${r.v2 ? `:${r.v2}` : ''}` : r.v2 > r.v1 ? `–${r.v2}` : ''}`;
const storyText = async (r) => (await loadText(settings.source, r.book)).chapters;
const storySnippet = async (r) => { const t = (await storyText(r).catch(() => null))?.[r.c1 - 1]?.[(r.v1 || 1) - 1]; return t ? plainText(t).replace(/<[^>]*>/g, '').replace(/\s*\/\s*|\s+/g, ' ').trim() : ''; };
async function storyPassage(r) {
  const chs = await storyText(r); let out = '';
  for (let c = r.c1; c <= r.c2; c++) {
    const vs = chs[c - 1] || [], a = c === r.c1 ? r.v1 || 1 : 1, b = c === r.c2 ? r.v2 || vs.length : vs.length;
    if (r.c2 > r.c1) out += `<h5>Chapter ${c}</h5>`;
    for (let v = a; v <= b; v++) if (vs[v - 1] != null) out += `<p><sup>${v}</sup>${safeInline(vs[v - 1].replace(/\[[GH]\d+\]/g, ''))}</p>`;
  }
  return out;
}
// fetched quietly a little after the app opens, so the first tap is instant and a later update can't strand it
setTimeout(() => (window.requestIdleCallback || setTimeout)(() => import('./story/index.js').catch(() => {})), 7000);
// where each reading plan is now: the first reading still to do that has a place on the line
async function storyPlanSpots() {
  const out = [];
  for (const p of plansList()) {
    const s = await planStatus(p);
    if (s.finished) continue;
    const u = [...s.catchUp, ...(s.today?.units || []), ...s.schedule.filter((d) => d.date >= appDayOf()).flatMap((d) => d.units)].find((x) => x.book && !unitDone(p, x) && whereIs(x.book, x.ch));
    if (u) out.push({ id: p.id, name: p.name.length > 18 ? p.name.slice(0, 17) + '…' : p.name, book: u.book, ch: u.ch });
  }
  return out;
}
$('#story-top').onclick = () => storyP?.then((s) => s.top());
async function openStory(tab, opt) {
  closePeek(true); setSheet('closed');
  const s = await story();
  if (storyPanel.classList.contains('on')) { s.open(tab, opt); return; }
  hideOverPill(); hideLsBack();
  instantOpen(storyPanel, () => { openPanel(storyPanel); s.open(tab, opt); });
}
new MutationObserver(() => { if (!storyPanel.classList.contains('on')) storyP?.then((s) => s.hide()); }).observe(storyPanel, { attributes: true, attributeFilter: ['class'] });
// From the Timeline to the reader, with a pill to come back to the same spot
function storyGo(book, ch, v) {
  closePeek(true); setSheet('closed');
  for (const p of allPanels()) closePanel(p);
  show(book, ch, v);
  showBackPill('Timeline', () => openStory());
}

function openGroupView(code) {
  openJoin(code); // finds the group (already joined) and shows it
  panelTab = 'together'; renderPanel();
}
addEventListener('streak-changed', () => refreshReadViews());
// the streak flame in the side menu's title row and in the Bible, Life-Study, Plans and Tracker top bars
let hdTimer;
function paintHeaderStreak() {
  clearTimeout(hdTimer);
  hdTimer = setTimeout(async () => {
    // both open their sheet above any full page; the side menu closes first
    const cs = await streakChips((el, st) => { closeDrawer(); openSheet(el, st, true); }, (el, st) => openSheet(el, st, true)).catch(() => null);
    if (!cs) return;
    $('#dr-streak')?.replaceChildren(cs[0]);
    $('#panel-streak')?.replaceChildren(cs[1]);
  }, 40);
}
onReadChange(paintHeaderStreak);
addEventListener('streak-changed', paintHeaderStreak);
// a new app day starts at 3 AM: repaint when the app comes back to the front, and once a minute while open
document.addEventListener('visibilitychange', () => { if (!document.hidden) paintHeaderStreak(); });
setInterval(() => { if (!document.hidden) paintHeaderStreak(); }, 60000);

// ---------- Boot ----------
function parseHash() {
  const m = /^#\/([1-3A-Za-z]{3})\/(\d+)(?:\/(\d+))?/.exec(location.hash);
  if (m && getBook(m[1])) return { book: m[1], ch: Math.min(+m[2], getBook(m[1]).chapters), v: m[3] ? +m[3] : null };
  return null;
}
(async function boot() {
  applySettings();
  await loadBooks();
  settings.source = (await hasRV()) ? 'rcv' : 'kjv';
  if (!getBook(pos.book)) pos = { book: 'Jhn', ch: 1 };
  const hp = parseHash();
  await show(hp?.book || pos.book, hp?.ch || pos.ch, hp?.v);
  try {
    const lp = JSON.parse(localStorage.getItem('lspos') || 'null');
    if (lp && lp.slug && !hp?.v) {
      lsPanel.classList.add('instant');
      lsResumeBlock = true;
      await openMessage(lp.slug, lp.n, { resume: lp });
      setTimeout(() => { lsResumeBlock = false; lsPanel.classList.remove('instant'); }, 1000);
    }
  } catch { lsResumeBlock = false; }
  autoSync();
  paintHeaderStreak();
  // newer data files arrived (a new build): reload the chapter on screen if the reader is at its top
  addEventListener('data-updated', (e) => {
    const files = e.detail || [];
    forgetData(); forgetLs(); jcache = {};
    lsMap().then((m) => { lsMapCache = m; });
    if (pos && panes[1].scrollTop < 40) show(pos.book, pos.ch);
    // a Life-study message on screen that just got a newer copy: show it if the reader is still at its top
    if (lsCur && lsPanel.classList.contains('on') && lsBodyEl.scrollTop < 40 && !pl.on
      && files.includes(`ls/${lsCur.slug}/${lsCur.n}.json`)) openMessage(lsCur.slug, lsCur.n);
  });
  addEventListener('hashchange', () => { const p = parseHash(); if (p && (p.book !== pos.book || p.ch !== pos.ch)) show(p.book, p.ch, p.v); });
  startTogether();
  startPush(async () => { // the next two weeks of verses of the day, so the server can send today's at 3 AM
    const out = {}, today = appDayOf();
    for (let i = 0; i < 14; i++) {
      const day = addDays(today, i), d = verseOfTheDay(new Date(dateOf(day).getTime() + 12 * 3600e3));
      const t = await loadText(settings.source, d.book).catch(() => null);
      const raw = t?.chapters?.[d.ch - 1]?.[d.v - 1];
      if (!raw) continue;
      let txt = plainText(raw).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
      if (txt.length > 220) txt = txt.slice(0, 217).replace(/\s+\S*$/, '') + '…';
      out[day] = { r: refLabel(d.book, d.ch, d.v), t: txt };
    }
    return out;
  });
})();

// Tap the bar at the top (outside its buttons) to glide back to the top, like tapping the status bar.

function activeScroller() {
  if (sheetState !== 'closed') return sheetBody;
  if (filtersEl.classList.contains('on')) return filtersEl;
  const pn = document.querySelector('.panel.on');
  if (pn) return pn.querySelector('.panel-body');
  return panes[1];
}
function scrollActiveTop() { activeScroller()?.scrollTo({ top: 0, behavior: 'smooth' }); }

// ---------- Exact word toggle ----------
const exactBtn = $('#exact-btn');
exactBtn.onclick = () => { search.exact = !search.exact; exactBtn.classList.toggle('on', search.exact); exactBtn.setAttribute('aria-pressed', search.exact); runSearch(); };
searchPanel.querySelectorAll('.mode button').forEach((b) => b.addEventListener('click', () => exactBtn.classList.toggle('hide', search.mode !== 'en')));

// ---------- Verse of the day ----------
function votdCard(compact) {
  const d = verseOfTheDay();
  const card = h('button', 'votd' + (compact ? ' compact' : ''), `<div class="vd-k"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>Verse of the day</div><div class="vd-t"></div><div class="vd-r">${esc(refLabel(d.book, d.ch, d.v))}</div>`);
  loadText(settings.source, d.book).then((t) => { $('.vd-t', card).innerHTML = safeInline(plainText(t.chapters[d.ch - 1]?.[d.v - 1] || '')); });
  card.onclick = (e) => {
    if (e.target.closest('.vd-x')) return;
    localStorage.setItem('votdSeen', d.ymd);
    closePanel(booksPanel); card.closest('.votd-float')?.remove(); show(d.book, d.ch, d.v);
  };
  return card;
}
function maybeDailyVerse() {
  if (settings.votd === false) return;
  const d = verseOfTheDay();
  if (localStorage.getItem('votdSeen') === d.ymd) return;
  const wrap = h('div', 'votd-float');
  const card = votdCard(true);
  const x = h('span', 'vd-x', '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>');
  x.onclick = () => { localStorage.setItem('votdSeen', d.ymd); wrap.classList.remove('on'); setTimeout(() => wrap.remove(), 400); };
  card.append(x);
  wrap.append(card);
  document.body.append(wrap);
  setTimeout(() => wrap.classList.add('on'), 700);
}

// ---------- Read aloud ----------
const lsPanel = $('#ls-panel');
const lsBodyEl = $('#ls-body');
let lsCur = null;
// ---------- Resume: only the Bible reader or a Life-study message is restored on reopen ----------
let lsResumeBlock = false; // true until the saved message has finished restoring
function saveLsPos() {
  if (!lsPanel.classList.contains('on') || !lsCur || lsResumeBlock) { if (!lsPanel.classList.contains('on')) localStorage.removeItem('lspos'); return; }
  const art = $('.ls-text', lsBodyEl);
  if (!art) return;
  const top = lsBodyEl.getBoundingClientRect().top;
  let hit = null;
  for (const el of art.querySelectorAll('.s')) { if (el.getBoundingClientRect().bottom > top + 70) { hit = el; break; } }
  localStorage.setItem('lspos', JSON.stringify({ slug: lsCur.slug, n: lsCur.n, i: hit ? +hit.dataset.i : 0, o: hit ? Math.round(top - hit.getBoundingClientRect().top) : 0 }));
}
lsBodyEl.addEventListener('scroll', () => { clearTimeout(lsBodyEl._t); lsBodyEl._t = setTimeout(saveLsPos, 250); }, { passive: true });
new MutationObserver(() => { if (!lsPanel.classList.contains('on')) localStorage.removeItem('lspos'); else saveLsPos(); }).observe(lsPanel, { attributes: true, attributeFilter: ['class'] });

// One player for the Bible (verse by verse) and for Life-study messages (sentence by sentence).
const player = $('#player');
const synth = window.speechSynthesis;
const pl = { on: false, playing: false, mode: 'bible', book: null, ch: 0, v: 1, left: 1, token: 0, slug: null, n: 0, i: 0, title: '' };
const PLAY_ICON = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const PAUSE_ICON = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
const vQual = (v) => { const t = v.name + ' ' + (v.voiceURI || ''); return /premium|siri/i.test(t) ? 3 : /enhanced/i.test(t) ? 2 : v.localService === false ? 0 : 1; };
// Rebuilt from scratch on every call: no novelty voices, one entry per voice name (best copy wins)
function voices() {
  const pref = ['en-US', 'en-GB', 'en-AU'];
  const best = new Map();
  for (const v of synth?.getVoices() || []) {
    if (!/^en/i.test(v.lang) || NOVELTY.test(v.name)) continue;
    const k = v.name.replace(/\s*\((premium|enhanced|compact)\)/i, '').toLowerCase();
    const o = best.get(k);
    if (!o || vQual(v) > vQual(o)) best.set(k, v);
  }
  return [...best.values()].sort((a, b) => vQual(b) - vQual(a) || (pref.indexOf(a.lang.replace('_', '-')) + 9) % 9 - (pref.indexOf(b.lang.replace('_', '-')) + 9) % 9 || a.name.localeCompare(b.name));
}
const bestVoice = () => { const vs = voices(); return vs.length && vQual(vs[0]) > 1 ? vs[0] : null; };
const isLs = () => pl.mode === 'ls';
// The sentences of the message being read, when it is the one on screen
function plSents() {
  if (!lsCur || lsCur.slug !== pl.slug || lsCur.n !== pl.n) return null;
  const s = lsBodyEl.querySelectorAll('.ls-text .s');
  return s.length ? [...s] : null;
}
function plPaint() {
  $('[data-pl="toggle"]', player).innerHTML = pl.playing ? PAUSE_ICON : PLAY_ICON;
  player.classList.toggle('ls', isLs() && pl.on);
  player.classList.toggle('ps', !!pl.ps || !!pl.fin);
  player.classList.toggle('psfin', !!pl.ps?.fin || !!pl.fin);
  lsPanel.classList.toggle('listening', isLs() && pl.on);
  $('[data-pl="back"]', player).setAttribute('aria-label', isLs() ? 'Previous sentence' : 'Previous verse');
  $('[data-pl="fwd"]', player).setAttribute('aria-label', isLs() ? 'Next sentence' : 'Next verse');
  const n = pl.left;
  if (isLs()) {
    $('.pl-ref', player).textContent = pl.title;
  } else {
    $('.pl-ref', player).textContent = pl.book ? refLabel(pl.book, pl.ch, pl.v) : '';
  }
  document.querySelectorAll('.verse.speaking, .ls-text .s.speaking').forEach((x) => x.classList.remove('speaking'));
  if (!pl.on) return;
  let el = null, sc = null;
  if (isLs()) { el = plSents()?.[pl.i]; sc = lsBodyEl; }
  else { el = panes[1].querySelector(`.chapter[data-book="${pl.book}"][data-ch="${pl.ch}"] .verse[data-v="${pl.v}"]`); sc = panes[1]; }
  if (el) {
    el.classList.add('speaking');
    plPinEl = el; plPinSc = sc;
    plRequestPin();
  }
}
// Read-aloud follow: one mechanism only. Highlight always moves on; the view is only
// pinned when no finger is down AND no scroll has moved for a moment, then once.
let plTouches = 0, plTouchAt = 0, plPinEl = null, plPinSc = null, plPinTimer = 0;
function plRequestPin() {
  clearTimeout(plPinTimer);
  let lastY = -1, stable = 0;
  const t0 = Date.now();
  const tick = () => {
    const sc = plPinSc;
    if (!sc || !plPinEl) return;
    // failsafe: a touch count that never got its touchend must not freeze following
    if (plTouches > 0 && Date.now() - plTouchAt > 12000) plTouches = 0;
    if (plTouches > 0) { stable = 0; lastY = -1; plPinTimer = setTimeout(tick, 150); return; }
    const y = sc.scrollTop;
    stable = y === lastY ? stable + 1 : 0;
    lastY = y;
    if (stable >= 2 || Date.now() - t0 > 4000) { plPin(); return; }
    plPinTimer = setTimeout(tick, 120);
  };
  plPinTimer = setTimeout(tick, 0);
}
function plPin() {
  const el = plPinEl, sc = plPinSc;
  if (!el || !sc || !pl.playing || !el.isConnected || !el.classList.contains('speaking')) return;
  const r = el.getBoundingClientRect();
  if (r.top < 90 || r.bottom > innerHeight - 140) {
    const top = r.top - sc.getBoundingClientRect().top + sc.scrollTop - 140;
    sc.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }
}
const plTouchSync = (e) => { plTouches = e.touches ? e.touches.length : 0; plTouchAt = Date.now(); };
['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((t) => document.addEventListener(t, plTouchSync, { passive: true, capture: true }));
addEventListener('blur', () => plTouchSync({ touches: [] }));
// Say "Col. 3:4" and "Gen. 2:7-9" naturally
const BOOK_ABBR = { Gen: 'Genesis', Exo: 'Exodus', Lev: 'Leviticus', Num: 'Numbers', Deut: 'Deuteronomy', Josh: 'Joshua', Judg: 'Judges', Sam: 'Samuel', Kings: 'Kings', Chron: 'Chronicles', Neh: 'Nehemiah', Esth: 'Esther', Psa: 'Psalm', Prov: 'Proverbs', Eccl: 'Ecclesiastes', Isa: 'Isaiah', Jer: 'Jeremiah', Lam: 'Lamentations', Ezek: 'Ezekiel', Dan: 'Daniel', Hos: 'Hosea', Obad: 'Obadiah', Mic: 'Micah', Nah: 'Nahum', Hab: 'Habakkuk', Zeph: 'Zephaniah', Hag: 'Haggai', Zech: 'Zechariah', Mal: 'Malachi', Matt: 'Matthew', Rom: 'Romans', Cor: 'Corinthians', Gal: 'Galatians', Eph: 'Ephesians', Phil: 'Philippians', Col: 'Colossians', Thes: 'Thessalonians', Tim: 'Timothy', Philem: 'Philemon', Heb: 'Hebrews', Pet: 'Peter', Rev: 'Revelation', Jas: 'James' };
function speakable(t) {
  return t
    .replace(/\b(?:(1|2|3|I|II|III)\s)?([A-Z][a-z]+)\.(?=\s*\d)/g, (m, num, ab) => (BOOK_ABBR[ab] ? `${num ? num + ' ' : ''}${BOOK_ABBR[ab]}` : m))
    .replace(/(?<![\d:])(\d{1,3}):(?!0\d)(\d{1,3})(?:\s*[-–]\s*(\d{1,3})(?::(\d{1,3}))?)?(?![\d:]|\s*[ap]\.?m\b)/gi, (m, c, v, a, b) =>
      b ? `${c} verse ${v} to ${a} verse ${b}` : a ? `${c} verse ${v} to ${a}` : `${c} verse ${v}`)
    .replace(/\bvv?\.\s*(?=\d)/g, 'verse ');
}
const plKey = () => (isLs() ? `${pl.slug}|${pl.n}|${pl.i}` : `${pl.book}|${pl.ch}|${pl.v}`);
// Sleep timer (session only): pl.sleep = { at: ms } | 'end' | null. Fades the last 40 s (volume is set per utterance), then pauses.
let sleepTimer = 0;
function sleepSet(v) {
  clearTimeout(sleepTimer);
  pl.sleep = v;
  if (v && v !== 'end') sleepTimer = setTimeout(sleepFire, Math.max(0, v.at - Date.now()));
}
function sleepFire() { sleepSet(null); pl.playing = false; pl.token++; synth?.cancel(); plPaint(); if (player.classList.contains('open')) renderPlMore(); }
const sleepVol = () => (pl.sleep && pl.sleep !== 'end' ? Math.max(0.08, Math.min(1, (pl.sleep.at - Date.now()) / 40000)) : 1);
function utter(text, token, onend) {
  const u = new SpeechSynthesisUtterance(text);
  u.rate = settings.rate || 1;
  u.volume = sleepVol();
  const vc = voices().find((v) => v.voiceURI === settings.voice) || bestVoice();
  if (vc) u.voice = vc;
  u.lang = vc?.lang || 'en-US';
  // Only the utterance currently on air, still at the unit it started on, may advance the position
  // (a cancelled one can fire a late 'end' on iOS and would otherwise add a second +1 / undo a back step).
  const k0 = plKey();
  pl.u = u;
  let t0 = 0, retried = false;
  u.onstart = () => { t0 = Date.now(); };
  u.onend = () => {
    if (!(pl.u === u && token === pl.token && pl.playing && plKey() === k0)) return;
    // iOS can report an instant 'end' for an utterance spoken right after cancel(): not real, say it again
    if (t0 && Date.now() - t0 < 300 && text.length > 30 && !retried) { retried = true; t0 = 0; setTimeout(() => { if (pl.u === u && token === pl.token && pl.playing) synth.speak(u); }, 150); return; }
    pl.u = null; onend();
  };
  u.onerror = () => {};
  plPaint();
  // a short gap after cancel(): iOS mishandles speak() issued in the same tick
  setTimeout(() => { if (pl.u === u && token === pl.token && pl.playing) synth.speak(u); }, 90);
}
async function speakCurrent() {
  pl.fin = null;
  const token = ++pl.token;
  synth.cancel();
  if (isLs()) return speakLs(token);
  const t = await loadText(settings.source, pl.book);
  if (token !== pl.token) return;
  const verses = t.chapters[pl.ch - 1] || [];
  if (rangeOn() && pastRangeEnd()) return rangeDone();
  if (pl.v > verses.length) { localStorage.removeItem('lastlisten'); return nextChapter(token); }
  localStorage.setItem('lastlisten', JSON.stringify({ m: 'b', book: pl.book, ch: pl.ch, v: pl.v }));
  let text = plainText(verses[pl.v - 1]);
  if (pl.v === 1) text = `${getBook(pl.book).name}, chapter ${pl.ch}. ` + text;
  utter(text, token, () => { pl.v++; plPaint(); speakCurrent(); });
}
async function speakLs(token) {
  let ss = plSents();
  if (!ss) {
    await openMessage(pl.slug, pl.n, { keepAudio: true });
    if (token !== pl.token) return;
    ss = plSents();
    if (!ss) { pl.playing = false; plPaint(); return; }
  }
  if (pl.i >= ss.length || (pl.seg && pl.i > pl.seg.i2)) { localStorage.removeItem('lastlisten'); return nextMessage(token); }
  localStorage.setItem('lastlisten', JSON.stringify({ m: 'l', slug: pl.slug, n: pl.n, i: pl.i }));
  let text = speakable(ss[pl.i].textContent.trim());
  if (pl.i === 0 || (pl.seg && pl.i === pl.seg.i1)) text = `${pl.title}. ` + text;
  if (!text) { pl.i++; return speakCurrent(); }
  utter(text, token, () => { pl.i++; plPaint(); speakCurrent(); });
}
async function nextMessage(token) {
  const b = lsBook(await lsMap(), pl.slug);
  const k = b ? b.nums.indexOf(pl.n) : -1;
  const inf = pl.left === 'inf';
  const lr = pl.left === 'range' && pl.lsRange;
  if (lr) {
    const c = k >= 0 ? b.nums[k + 1] : null;
    if (c == null || c > lr.t) { // range finished: stop and return to its first message
      if (pl.ps) return psNext();
      pl.playing = false; pl.token++; synth.cancel(); pl.i = 0;
      await setFinL(b, k >= 0 ? k : 0, lr.t - lr.f);
      await plSetMessage(pl.slug, lr.f); await openMessage(pl.slug, lr.f, { keepAudio: true }); plPaint(); return;
    }
  }
  const more = lr || inf || pl.left === 'book' || pl.left > 1;
  let nx = more && k >= 0 ? b.nums[k + 1] : null;
  let slug = pl.slug;
  if (nx == null && inf) { // never stop: roll on into the next book's first message
    const m = await lsMap(); const bi = m.books.indexOf(b);
    const nb = m.books.slice(bi + 1).find((x) => x.nums?.length);
    if (nb) { slug = nb.slug; nx = nb.nums[0]; }
  }
  if (nx == null) { pl.playing = false; pl.i = 0; await setFinL(b, k, 0); plPaint(); return; }
  if (!inf && !lr && pl.left !== 'book') pl.left--;
  await plSetMessage(slug, nx);
  pl.i = 0;
  await openMessage(slug, nx, { keepAudio: true });
  if (token === pl.token && pl.playing) speakCurrent();
}
async function plSetMessage(slug, n) {
  const b = lsBook(await lsMap(), slug);
  pl.slug = slug; pl.n = n;
  pl.title = `${b ? lsShort(b.title) + ', ' : ''}Message ${n}`;
}
async function nextChapter(token) {
  if (rangeOn()) {
    const r = pl.range;
    const nx = rk(pl.book, pl.ch, 0) < rk(r.tb, r.tc, 0) ? step(pl.book, pl.ch, 1) : null;
    if (!nx) return rangeDone();
    pl.book = nx.book; pl.ch = nx.ch; pl.v = 1;
    await show(nx.book, nx.ch);
    if (token === pl.token && pl.playing) speakCurrent();
    return;
  }
  const more = pl.left === 'inf' || (pl.left === 'book' ? pl.ch < getBook(pl.book).chapters : pl.left > 1);
  const nx = more ? step(pl.book, pl.ch, 1) : null;
  if (!nx || (pl.left === 'book' && nx.book !== pl.book)) { pl.playing = false; pl.v = 1; setFinB(pl.book, pl.ch, 0); plPaint(); return; }
  if (pl.left !== 'book' && pl.left !== 'inf') pl.left--;
  pl.book = nx.book; pl.ch = nx.ch; pl.v = 1;
  await show(nx.book, nx.ch);
  if (token === pl.token && pl.playing) speakCurrent();
}
// ----- Next arrow after listening on your own: when the audio reaches the end of its scope (chapter count, book, custom range,
// message count/range), the same arrow button the plan player uses lights up and moves on to the next chapter / message.
function setFinB(book, ch, span, vr) {
  const nx = step(book, ch, 1);
  pl.fin = nx || vr ? { t: 'b', nx, span, vr } : null;
}
async function setFinL(b, k, spanN) {
  let slug = pl.slug, n = b && k >= 0 ? b.nums[k + 1] : null;
  if (n == null) {
    const m = await lsMap(); const nb = m.books.slice(m.books.indexOf(b) + 1).find((x) => x.nums?.length);
    if (nb) { slug = nb.slug; n = nb.nums[0]; }
  }
  pl.fin = n == null ? null : { t: 'l', slug, n, span: spanN };
}
async function finGo() {
  const f = pl.fin; if (!f) return;
  pl.fin = null;
  if (f.t === 'b') {
    const wasRange = pl.left === 'range';
    let nx = f.nx;
    if (f.vr) { // a few verses inside one chapter: the next block of the same length, then the next chapter
      const r = f.vr, n = await vCount(r.tb, r.tc), len = (r.tv || n) - r.fv + 1, a = (r.tv || n) + 1;
      if (a <= n) {
        const e = Math.min(n, a + len - 1);
        pl.range = { fb: r.fb, fc: r.fc, fv: a, tb: r.fb, tc: r.fc, tv: e >= n ? 0 : e };
        pl.book = r.fb; pl.ch = r.fc; pl.v = a; pl.playing = true;
        await show(r.fb, r.fc, a > 1 ? a : undefined);
        speakCurrent();
        return;
      }
      if (!nx) { plPaint(); return; }
      const n2 = await vCount(nx.book, nx.ch), e = Math.min(n2, len);
      pl.range = { fb: nx.book, fc: nx.ch, fv: 1, tb: nx.book, tc: nx.ch, tv: e >= n2 ? 0 : e };
      pl.book = nx.book; pl.ch = nx.ch; pl.v = 1; pl.playing = true;
      await show(nx.book, nx.ch);
      speakCurrent();
      return;
    }
    pl.book = nx.book; pl.ch = nx.ch; pl.v = 1;
    if (wasRange) {
      let e = nx;
      for (let i = 0; i < f.span; i++) { const s2 = step(e.book, e.ch, 1); if (!s2 || s2.book !== nx.book) break; e = s2; }
      pl.range = { fb: nx.book, fc: nx.ch, fv: 1, tb: e.book, tc: e.ch, tv: 0 };
    } else pl.left = settings.chapters || 1;
    pl.playing = true;
    await show(nx.book, nx.ch);
  } else {
    const wasRange = pl.left === 'range';
    const b = lsBook(await lsMap(), f.slug);
    await plSetMessage(f.slug, f.n);
    pl.i = 0; pl.playing = true;
    if (wasRange) {
      const k = b ? b.nums.indexOf(f.n) : 0;
      pl.lsRange = { f: f.n, t: b ? b.nums[Math.min(b.nums.length - 1, k + f.span)] : f.n };
    } else pl.left = settings.lsMsgs || 1;
    await openMessage(f.slug, f.n, { keepAudio: true });
  }
  speakCurrent();
}
// ----- Custom range (Bible only, for this listening session): From book ch:v To book ch:v (tv 0 = end of chapter)
const rangeOn = () => !isLs() && pl.left === 'range' && pl.range;
const lsRangeOn = () => isLs() && pl.left === 'range' && pl.lsRange;
async function renderLsRange(box) {
  const r = pl.lsRange, b = lsBook(await lsMap(), pl.slug);
  if (!b || !box.isConnected) return;
  const opts = (sel) => b.nums.map((n) => `<option value="${n}"${n === sel ? ' selected' : ''}>Message ${n}</option>`).join('');
  box.innerHTML = `<div class="pr-line"><span>From</span><select data-lr="f" aria-label="From message">${opts(r.f)}</select></div><div class="pr-line"><span>To</span><select data-lr="t" aria-label="To message">${opts(r.t)}</select></div>`;
  box.querySelectorAll('select').forEach((sel) => { sel.onchange = async () => {
    r[sel.dataset.lr] = +sel.value;
    if (r.f > r.t) { if (sel.dataset.lr === 'f') r.t = r.f; else r.f = r.t; }
    if (sel.dataset.lr === 'f' || pl.n < r.f || pl.n > r.t) {
      pl.token++; synth.cancel(); pl.i = 0;
      await plSetMessage(pl.slug, r.f); await openMessage(pl.slug, r.f, { keepAudio: true });
      if (pl.playing) speakCurrent(); else plPaint();
    }
    renderLsRange(box);
  }; });
}
const rk = (book, ch, v) => getBook(book).index * 1e6 + ch * 1e3 + v;
function pastRangeEnd() { const r = pl.range; return rk(pl.book, pl.ch, pl.v) > rk(r.tb, r.tc, r.tv || 999); }
function rangeLabel() {
  const r = pl.range;
  if (!r) return 'custom range';
  const whole = r.fv === 1 && !r.tv;
  const from = whole ? `${getBook(r.fb).name} ${r.fc}` : refLabel(r.fb, r.fc, r.fv);
  const to = r.tb !== r.fb ? (whole ? `${getBook(r.tb).name} ${r.tc}` : refLabel(r.tb, r.tc, r.tv || null)) : whole || !r.tv ? `${r.tc}` : r.tc === r.fc ? `${r.tv}` : `${r.tc}:${r.tv}`;
  if (whole && r.tb === r.fb && r.tc === r.fc) return from;
  return `${from} – ${to}`;
}
// Finished the range: stop and go back to its start, so play hears it again.
function rangeDone() {
  if (pl.ps) return psNext();
  const r = pl.range;
  pl.playing = false; pl.token++; synth.cancel();
  setFinB(r.tb, r.tc, r.fb === r.tb && r.fv === 1 && !r.tv ? r.tc - r.fc : 0, r.fb === r.tb && r.fc === r.tc && (r.fv > 1 || r.tv) ? { ...r } : null);
  pl.book = r.fb; pl.ch = r.fc; pl.v = r.fv;
  plPaint();
}
function rangeGoStart() {
  const r = pl.range;
  pl.book = r.fb; pl.ch = r.fc; pl.v = r.fv;
  show(r.fb, r.fc, r.fv > 1 ? r.fv : undefined).then(() => { if (pl.playing) speakCurrent(); else plPaint(); });
}
const vCount = async (book, ch) => ((await loadText(settings.source, book)).chapters[ch - 1] || []).length;
async function renderRange(box) {
  const r = pl.range;
  const [fn, tn] = await Promise.all([vCount(r.fb, r.fc), vCount(r.tb, r.tc)]);
  if (!box.isConnected) return;
  const bk = (sel) => getBooks().map((b) => `<option value="${b.id}"${b.id === sel ? ' selected' : ''}>${esc(b.name)}</option>`).join('');
  const nums = (n, sel, end) => (end ? `<option value="0"${!sel ? ' selected' : ''}>end</option>` : '') + Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${sel === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('');
  const line = (lab, p, b, c, v, vn, end) => `<div class="pr-line"><span>${lab}</span><select data-r="${p}b" class="pr-b" aria-label="${lab} book">${bk(b)}</select><select data-r="${p}c" aria-label="${lab} chapter">${nums(getBook(b).chapters, c)}</select><b>:</b><select data-r="${p}v" aria-label="${lab} verse">${nums(vn, v, end)}</select></div>`;
  box.innerHTML = line('From', 'f', r.fb, r.fc, r.fv, fn, false) + line('To', 't', r.tb, r.tc, r.tv, tn, true);
  box.querySelectorAll('select').forEach((sel) => { sel.onchange = () => {
    const k = sel.dataset.r, val = k.endsWith('b') ? sel.value : +sel.value;
    r[k] = val;
    if (k.endsWith('b')) { r[k[0] + 'c'] = 1; r[k[0] + 'v'] = k[0] === 'f' ? 1 : 0; }
    if (k === 'fb') { r.tb = r.fb; r.tc = 1; r.tv = 0; } // a new From book starts a range within that book
    if (k.endsWith('c')) r[k[0] + 'v'] = k[0] === 'f' ? 1 : 0;
    // keep From before To
    if (rk(r.fb, r.fc, r.fv) > rk(r.tb, r.tc, r.tv || 999)) {
      if (k[0] === 'f') { r.tb = r.fb; r.tc = r.fc; r.tv = 0; } else { r.fb = r.tb; r.fc = r.tc; r.fv = 1; }
    }
    if (k[0] === 'f' || rk(pl.book, pl.ch, pl.v) < rk(r.fb, r.fc, r.fv) || pastRangeEnd()) rangeGoStart();
    else plPaint();
    renderRange(box);
  }; });
}
// ----- Listen to a plan: read today's unread portion, stop where it ends; "next" goes on to the following day's portion.
// Chapters play as a custom range (whole chapters), messages as a one-message range, a section portion only its sentences.
let psLast = null;
function psSegs(units) {
  const out = [];
  for (const u of units) {
    const l = out[out.length - 1];
    if (u.t === 'v') out.push({ t: 'b', book: u.book, c1: u.ch, c2: u.ch, fv: u.v1, tv: u.v2 >= u.of ? 0 : u.v2 });
    else if (u.t === 'c') { if (l?.t === 'b' && !l.fv && !l.tv && l.book === u.book && l.c2 === u.ch - 1) l.c2 = u.ch; else out.push({ t: 'b', book: u.book, c1: u.ch, c2: u.ch }); }
    else out.push(u.t === 'p' ? { t: 'l', slug: u.slug, n: u.n, s1: u.s1, s2: u.s2 } : { t: 'l', slug: u.slug, n: u.n });
  }
  return out;
}
async function psRun() {
  const x = pl.ps, g = x.segs[x.j];
  pl.token++; synth.cancel(); pl.u = null;
  closePanel(booksPanel);
  pl.on = true; pl.left = 'range'; pl.seg = null;
  if (g.t === 'b') {
    closePanel(lsPanel);
    pl.mode = 'bible'; pl.lsRange = null; pl.book = g.book; pl.ch = g.c1; pl.v = g.fv || 1;
    pl.range = { fb: g.book, fc: g.c1, fv: g.fv || 1, tb: g.book, tc: g.c2, tv: g.tv || 0 };
    await show(g.book, g.c1);
  } else {
    pl.mode = 'ls'; pl.range = null; pl.lsRange = { f: g.n, t: g.n }; pl.i = 0;
    await plSetMessage(g.slug, g.n);
    await openMessage(g.slug, g.n, { keepAudio: true, part: g.s1 != null ? g : undefined });
    if (g.s1 != null) {
      const secs = secsOf(await lsSec(), g.slug, g.n), art = $('.ls-text', lsBodyEl), ss = plSents() || [];
      if (secs && art) {
        const a = secs[g.s1]?.start ?? 0, b = (secs[g.s2 + 1]?.start ?? 1e9) - 1;
        const bl = [...art.children];
        const bi = (el) => { while (el && el.parentElement !== art) el = el.parentElement; return bl.indexOf(el); };
        const idx = ss.map(bi);
        const i1 = idx.findIndex((k) => k >= a);
        let i2 = -1; idx.forEach((k, i) => { if (k <= b) i2 = i; });
        if (i1 >= 0 && i2 >= i1) { pl.seg = { i1, i2 }; pl.i = i1; }
      }
    }
  }
  if (pl.ps !== x) return;
  plOpen();
}
function psNext() {
  const x = pl.ps;
  pl.token++; synth.cancel(); pl.playing = false;
  if (x.j + 1 < x.segs.length) { x.j++; psRun(); } else { x.fin = true; plPaint(); }
}
async function psStart(p, after) {
  if (!synth) { alert('Read aloud is not available on this device.'); return; }
  const stop = (await listenStops(p)).find((s) => !after || s.date > after);
  if (!stop) { toast('Nothing left to listen to in this plan'); return; }
  pl.ps = { planId: p.id, date: stop.date, segs: psSegs(stop.units), j: 0, fin: false };
  psLast = { planId: p.id, date: stop.date };
  psRun();
}
function psContinue() {
  const x = pl.ps, p = x && getPlan(x.planId);
  if (p) psStart(p, x.date);
}
function plOpen() { listenFrom = null; lsListenFrom = null; player.classList.add('on'); player.setAttribute('aria-hidden', 'false'); pl.playing = true; speakCurrent(); }
function plStart() {
  if (!synth) { alert('Read aloud is not available on this device.'); return; }
  pl.ps = null; pl.seg = null; pl.on = true; pl.mode = 'bible'; pl.book = pos.book; pl.ch = pos.ch;
  const firstVisible = [...panes[1].querySelectorAll('.verse')].find((ve) => ve.getBoundingClientRect().bottom > 110);
  pl.v = firstVisible ? +firstVisible.dataset.v : 1;
  const ll = JSON.parse(localStorage.getItem('lastlisten') || 'null');
  if (ll?.m === 'b' && ll.book === pos.book && ll.ch === pos.ch && ll.v > 0) pl.v = ll.v;
  if (listenFrom && listenFrom.book === pos.book && listenFrom.ch === pos.ch) {
    const ve = panes[1].querySelector(`.verse[data-v="${listenFrom.v}"]`);
    const r = ve?.getBoundingClientRect();
    if (r && r.bottom > 56 && r.top < innerHeight) pl.v = listenFrom.v;
  }
  pl.left = settings.chapters || 1;
  plOpen();
}
async function plStartLs() {
  if (!synth) { alert('Read aloud is not available on this device.'); return; }
  if (!lsCur) return;
  await plSetMessage(lsCur.slug, lsCur.n);
  pl.ps = null; pl.seg = null; pl.on = true; pl.mode = 'ls';
  const top = lsBodyEl.getBoundingClientRect().top + 8;
  const ss = plSents() || [];
  const k = ss.findIndex((x) => x.getBoundingClientRect().bottom > top);
  pl.i = Math.max(0, k);
  const ll = JSON.parse(localStorage.getItem('lastlisten') || 'null');
  if (ll?.m === 'l' && ll.slug === lsCur.slug && ll.n === lsCur.n && ll.i < ss.length) pl.i = ll.i;
  if (lsListenFrom && lsListenFrom.slug === lsCur.slug && lsListenFrom.n === lsCur.n) {
    const w = lsBodyEl.querySelector(`.ls-text .fw[data-i="${lsListenFrom.a}"]`);
    const si = w ? ss.indexOf(w.closest('.s')) : -1;
    const r = w?.getBoundingClientRect();
    if (si >= 0 && r.bottom > lsBodyEl.getBoundingClientRect().top && r.top < innerHeight) pl.i = si;
  }
  pl.left = settings.lsMsgs || 1; pl.lsRange = null;
  plOpen();
}
function plStop() { pl.fin = null; sleepSet(null); pl.ps = null; pl.seg = null; pl.on = false; pl.playing = false; pl.token++; synth?.cancel(); player.classList.remove('on', 'open', 'jump'); plPaint(); }
// Arrows: each tap is exactly one verse (Bible) or one sentence (Life-study) forward/back, whether playing,
// paused or stopped. Taps are queued so rapid taps never skip or repeat; speech restarts once, after the last.
let plStepQ = Promise.resolve(), plStepPending = 0;
async function plStepOnce(d) {
  if (!isLs()) {
    const n = await vCount(pl.book, pl.ch);
    if (pl.v > n) pl.v = n;
    if (pl.v < 1) pl.v = 1;
    const nv = pl.v + d;
    if (rangeOn() && (rk(pl.book, pl.ch, nv) > rk(pl.range.tb, pl.range.tc, pl.range.tv || 999) || rk(pl.book, pl.ch, nv) < rk(pl.range.fb, pl.range.fc, pl.range.fv))) return;
    if (nv >= 1 && nv <= n) { pl.v = nv; return; }
    const nx = step(pl.book, pl.ch, d);
    if (!nx) return;
    const nn = await vCount(nx.book, nx.ch);
    pl.book = nx.book; pl.ch = nx.ch; pl.v = d > 0 ? 1 : nn;
    await show(nx.book, nx.ch, pl.v > 1 ? pl.v : undefined);
    return;
  }
  let ss = plSents();
  if (!ss) { await openMessage(pl.slug, pl.n, { keepAudio: true }); ss = plSents(); if (!ss) return; }
  if (pl.i >= ss.length) pl.i = ss.length - 1;
  const ni = pl.i + d;
  if (ni >= 0 && ni < ss.length) { pl.i = ni; return; }
  const b = lsBook(await lsMap(), pl.slug);
  const k = b ? b.nums.indexOf(pl.n) : -1;
  const nm = k >= 0 ? b.nums[k + d] : null;
  if (nm == null) return;
  await plSetMessage(pl.slug, nm);
  await openMessage(pl.slug, nm, { keepAudio: true });
  const s2 = plSents();
  pl.i = d > 0 ? 0 : Math.max(0, (s2?.length || 1) - 1);
}
function plStep(d) { if (pl.fin) { pl.fin = null; plPaint(); } plQueue(() => plStepOnce(d)); }
// Every position change (arrows, jump) goes through one queue so rapid taps never race;
// speech restarts once, after the last queued change.
function plQueue(fn) {
  plStepPending++;
  pl.token++; pl.u = null; synth?.cancel(); // silence at once; the new unit is spoken after the last queued change
  plStepQ = plStepQ.then(fn).catch(() => {}).then(() => {
    if (--plStepPending > 0) return;
    plPaint();
    if (pl.playing) speakCurrent();
    else { const sc = plPinSc, el = plPinEl; if (sc && el?.isConnected) { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 140) sc.scrollTo({ top: Math.max(0, r.top - sc.getBoundingClientRect().top + sc.scrollTop - 140), behavior: 'smooth' }); } }
  });
}
async function plJumpTo(book, ch, v) {
  const n = await vCount(book, ch);
  v = Math.min(Math.max(1, v), n || 1);
  if (rangeOn() && (rk(book, ch, v) < rk(pl.range.fb, pl.range.fc, pl.range.fv) || rk(book, ch, v) > rk(pl.range.tb, pl.range.tc, pl.range.tv || 999))) { pl.range = null; pl.left = settings.chapters || 1; }
  pl.book = book; pl.ch = ch; pl.v = v;
  await show(book, ch, v > 1 ? v : undefined);
}
async function plJumpMsg(n) {
  await plSetMessage(pl.slug, n);
  await openMessage(pl.slug, n, { keepAudio: true });
  pl.i = 0;
}
// Pop-up above the audio bar: pick a book / chapter / verse (or a message) and the audio goes there
async function renderPlJump() {
  const box = $('.pl-jump', player);
  if (isLs()) {
    const b = lsBook(await lsMap(), pl.slug);
    if (!b) { player.classList.remove('jump'); return; }
    box.innerHTML = `<button class="pj-grab" aria-label="Close"></button><select class="pj-ls" aria-label="Message">${b.nums.map((n) => `<option value="${n}"${n === pl.n ? ' selected' : ''}>${esc(lsShort(b.title))}, Message ${n}</option>`).join('')}</select>`;
    $('.pj-ls', box).onchange = (e) => { const n = +e.target.value; plQueue(() => plJumpMsg(n)); player.classList.remove('jump'); };
  } else {
    const vn = await vCount(pl.book, pl.ch);
    if (!player.classList.contains('jump')) return;
    const nums = (n, sel) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${sel === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('');
    box.innerHTML = `<button class="pj-grab" aria-label="Close"></button><div class="pr-line"><select class="pr-b" aria-label="Book">${getBooks().map((b) => `<option value="${b.id}"${b.id === pl.book ? ' selected' : ''}>${esc(b.name)}</option>`).join('')}</select><select aria-label="Chapter">${nums(getBook(pl.book).chapters, pl.ch)}</select><b>:</b><select aria-label="Verse">${nums(vn, pl.v)}</select></div>`;
    const [sb, sc, sv] = box.querySelectorAll('select');
    sb.onchange = () => { pl.book = sb.value; pl.ch = 1; pl.v = 1; plQueue(() => plJumpTo(sb.value, 1, 1)); renderPlJump(); };
    sc.onchange = () => { pl.ch = +sc.value; pl.v = 1; plQueue(() => plJumpTo(pl.book, +sc.value, 1)); renderPlJump(); };
    sv.onchange = () => { plQueue(() => plJumpTo(pl.book, pl.ch, +sv.value)); player.classList.remove('jump'); };
  }
  $('.pj-grab', box).onclick = () => { swallowGhost(); player.classList.remove('jump'); };
}
function renderPlMore() {
  const vs = voices();
  const rate = Math.min(2, Math.max(0.5, settings.rate || 1));
  const counts = [1, 2, 3, 5, 'book', 'inf'];
  const tOn = !!(pl.sleep && pl.sleep !== 'end');
  const tMin = tOn ? Math.max(0, Math.round((pl.sleep.at - Date.now()) / 60000)) : (pl.sleepMin || 30);
  const fmtT = (m) => (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' hr' : m + ' min');
  const fmtClock = (ms) => { const sc = Math.max(0, Math.round(ms / 1000)); return Math.floor(sc / 60) + ':' + String(sc % 60).padStart(2, '0'); };
  const key = isLs() ? 'lsMsgs' : 'chapters';
  $('.pl-more', player).innerHTML = `
    <div class="pm-row"><span>Speed <b class="pm-val" id="pm-rate-v">${rate.toFixed(2).replace(/0$/, '')}×</b></span><input type="range" class="pm-dial" id="pm-rate" min="0.5" max="2" step="0.05" value="${rate}" aria-label="Speed"></div>
    <div class="pm-row"><span>${isLs() ? 'Messages' : 'Chapters'}</span><div class="pm-chips">${counts.map((c) => `<button data-cnt="${c}" aria-label="${c === 'inf' ? 'Never stop' : ''}" class="${!rangeOn() && !lsRangeOn() && String(settings[key] || 1) === String(c) ? 'on' : ''}">${c === 'book' ? 'Whole book' : c === 'inf' ? '∞' : c}</button>`).join('')}<button data-range class="${lsRangeOn() || rangeOn() ? 'on' : ''}">Custom</button></div>${lsRangeOn() || rangeOn() ? '<div class="pm-range"></div>' : ''}</div>
    <div class="pm-row"><span>Timer</span><div class="pm-timer ${tOn ? '' : 'off'}"><button class="pm-sw ${tOn ? 'on' : ''}" id="pm-t-sw" role="switch" aria-checked="${tOn}">${tOn ? (pl.sleep.exact ? fmtClock(pl.sleep.at - Date.now()) + ' left' : fmtT(tMin)) : 'Off'}</button><input type="range" class="pm-dial" id="pm-t" min="0" max="120" step="5" value="${tOn ? tMin : 0}" aria-label="Timer minutes"></div></div>
    <div class="pm-row"><span>Voice</span><select id="pm-voice"><option value="">Auto${bestVoice() ? ': ' + esc(bestVoice().name) : ' (best installed)'}</option>${vs.map((v) => `<option value="${esc(v.voiceURI)}"${v.voiceURI === settings.voice ? ' selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></div>
    <div class="pm-tip">${vs.length} voices</div>
    ${vs.some((v) => vQual(v) > 1) ? '' : '<div class="pm-tip">Better voices: Settings › Accessibility › Spoken Content › Voices</div>'}
`;
  const setP = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');
  player.querySelectorAll('.pm-dial').forEach((el) => { setP(el); el.addEventListener('input', () => setP(el)); });
  const rd = $('#pm-rate', player);
  rd.oninput = () => { $('#pm-rate-v', player).textContent = (+rd.value).toFixed(2).replace(/0$/, '') + '×'; };
  rd.onchange = () => { settings.rate = +rd.value; saveSettings(); if (pl.playing) speakCurrent(); };
  const td = $('#pm-t', player), sw = $('#pm-t-sw', player), tbox = $('.pm-timer', player);
  td.oninput = () => { const m = +td.value; sw.textContent = m ? fmtT(m) : 'Off'; sw.classList.toggle('on', !!m); tbox.classList.toggle('off', !m); };
  td.onchange = () => { const m = +td.value; if (m) { pl.sleepMin = m; sleepSet({ at: Date.now() + m * 60000 }); } else sleepSet(null); renderPlMore(); };
  sw.onclick = () => { if (tOn) sleepSet(null); else { pl.sleepMin = pl.sleepMin || 30; sleepSet({ at: Date.now() + pl.sleepMin * 60000 }); } renderPlMore(); };
  player.querySelectorAll('[data-cnt]').forEach((b) => { b.onclick = () => { const c = b.dataset.cnt; settings[key] = c === 'book' || c === 'inf' ? c : +c; pl.left = settings[key]; pl.range = null; pl.lsRange = null; pl.ps = null; pl.fin = null; pl.seg = null; saveSettings(); renderPlMore(); plPaint(); }; });
  const rb = $('[data-range]', player);
  if (rb) rb.onclick = async () => {
    if (rangeOn() || lsRangeOn()) return;
    if (isLs()) { pl.left = 'range'; pl.lsRange = { f: pl.n, t: pl.n }; renderPlMore(); return; }
    pl.left = 'range';
    pl.range = { fb: pl.book, fc: pl.ch, fv: pl.v, tb: pl.book, tc: pl.ch, tv: 0 };
    renderPlMore(); plPaint();
  };
  if (rangeOn()) renderRange($('.pm-range', player));
  else if (lsRangeOn()) renderLsRange($('.pm-range', player));
  $('#pm-voice').onchange = (e) => { settings.voice = e.target.value; saveSettings(); if (pl.playing) speakCurrent(); };
}
synth?.addEventListener?.('voiceschanged', () => { if (player.classList.contains('open')) renderPlMore(); });
// iOS fills the voice list late and after the app resumes; poke it so premium voices show up
const refreshVoices = () => { synth?.getVoices(); setTimeout(() => { if (player.classList.contains('open')) renderPlMore(); }, 400); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshVoices(); });
refreshVoices(); setTimeout(refreshVoices, 1500); setTimeout(refreshVoices, 4000);
$('#btn-listen').onclick = () => (pl.on && !isLs() ? (player.classList.add('on')) : plStart());
$('#ls-listen').onclick = () => (pl.on && isLs() && plSents() ? (player.classList.add('on')) : plStartLs());
// While the audio settings are open, a dim layer behind the player locks the page: taps, scrolls and
// swipes can't reach the content, and a tap on it only closes the settings (the follow-up click is swallowed).
const plScrim = h('div', 'pl-scrim', '<i class="scrim-cap"></i>');
plScrim.id = 'pl-scrim';
player.before(plScrim);
const plSyncScrim = () => plScrim.classList.toggle('on', (player.classList.contains('open') || player.classList.contains('jump')) && player.classList.contains('on'));
new MutationObserver(plSyncScrim).observe(player, { attributes: true, attributeFilter: ['class'] });
plScrim.addEventListener('pointerup', (e) => { e.preventDefault(); swallowGhost(); player.classList.remove('open', 'jump'); });
plScrim.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
plScrim.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
plScrim.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); player.classList.remove('open', 'jump'); });
player.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pl]');
  if (!b) return;
  const a = b.dataset.pl;
  if (a === 'toggle') { if (pl.playing) { pl.playing = false; pl.token++; synth.cancel(); plPaint(); } else { pl.playing = true; speakCurrent(); } }
  if (a === 'back') plStep(-1);
  if (a === 'fwd') plStep(1);
  if (a === 'jump') { if (player.classList.contains('jump')) player.classList.remove('jump'); else { player.classList.remove('open'); player.classList.add('jump'); renderPlJump(); } }
  if (a === 'more') { player.classList.remove('jump'); player.classList.toggle('open'); if (player.classList.contains('open')) renderPlMore(); }
  if (a === 'plnext') { if (pl.ps) psContinue(); else if (pl.fin) finGo(); }
  if (a === 'close') { plStop(); pl.range = null; pl.lsRange = null; if (pl.left === 'range') pl.left = (isLs() ? settings.lsMsgs : settings.chapters) || 1; }
});
// keep the highlight when chapters re-render
new MutationObserver(() => { if (pl.on && !isLs()) plPaint(); }).observe(panes[1], { childList: true });
setTimeout(maybeDailyVerse, 400);

// Round ^ button on every list screen (not the reading page), shown once you've scrolled down.
function addToTop(scroller, host, key) {
  const btn = h('button', 'to-top', '<svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg>');
  btn.setAttribute('aria-label', 'Back to top');
  host.append(btn);
  btn.onclick = () => scroller.scrollTo({ top: 0, behavior: 'smooth' });
  scroller.addEventListener('scroll', () => btn.classList.toggle('on', scroller.scrollTop > 700), { passive: true });
  return btn;
}
document.querySelectorAll('.panel').forEach((pn) => { const pb = pn.querySelector('.panel-body'); if (pb) addToTop(pb, pn); });
addToTop(filtersEl, searchPanel).classList.add('for-filters');
addToTop(sheetBody, sheet);

// ---------- Life-study ----------
const spanLabel = (sp) => `${getBook(sp.book).name} ${sp.c1}${sp.c2 !== sp.c1 ? '–' + sp.c2 : ''}`;
// Every chapter a message covers, e.g. "Exodus 28, 39" or "1 Samuel 31; 2 Samuel 1".
const spansLabel = (sps) => {
  const parts = [];
  for (const sp of sps) {
    const c = `${sp.c1}${sp.c2 !== sp.c1 ? '–' + sp.c2 : ''}`;
    const last = parts[parts.length - 1];
    if (last && last.book === sp.book) last.cs.push(c); else parts.push({ book: sp.book, cs: [c] });
  }
  return parts.map((x) => `${getBook(x.book).name} ${x.cs.join(', ')}`).join('; ');
};
function openLsList(book, ch, list) {
  if (list.length === 1) { openMessage(list[0].slug, list[0].n); return; }
  const box = h('div', 'ls-list', `<div class="ls-list-head">Life-study · ${esc(refLabel(book, ch))}</div>`);
  for (const it of list) {
    const b = h('button', 'ls-item', `<span class="n">Message ${it.n}</span><span class="t">${esc(it.title)}</span>`);
    b.onclick = () => { setSheet('closed'); openMessage(it.slug, it.n); };
    box.append(b);
  }
  openSheet(box, 'half');
}
async function openMessage(slug, n, opts = {}) {
  const m = await lsMap();
  const b = lsBook(m, slug);
  if (!b) return;
  lsCur = { slug, n };
  closePanel(chatPanel);
  lsListenFrom = opts.focus != null && opts.w && opts.bm ? { slug, n, a: opts.focus } : null;
  if (pl.on && isLs() && !opts.keepAudio && (pl.slug !== slug || pl.n !== n)) plStop();
  hideLsBack();
  const sp = spans(m, slug, n);
  $('.ls-title', lsPanel).innerHTML = `<b>${esc(b.title)}</b><span>Message ${n}${sp.length ? ' · ' + esc(spansLabel(sp)) : ''}</span>`;
  const i = b.nums.indexOf(n);
  lsPanel.querySelector('[data-d="-1"]').disabled = i <= 0;
  lsPanel.querySelector('[data-d="1"]').disabled = i < 0 || i >= b.nums.length - 1;
  lsBodyEl.innerHTML = '<div class="ls-load">Loading…</div>';
  lsBodyEl.scrollTop = 0;
  openPanel(lsPanel);
  try {
    const msg = await loadMessage(slug, n);
    if (!lsCur || lsCur.n !== n || lsCur.slug !== slug) return;
    remapLs(slug, n, msg.fix);
    lsBodyEl.innerHTML = `<article class="ls-text">${renderBlocks(msg)}</article>`;
    const sr = lsSetup($('.ls-text', lsBodyEl), slug, n);
    if (pl.on && isLs()) plPaint();
    if (opts.focus != null) {
      // older saved passages count whole sentences rather than words
      let a = opts.focus, b = opts.to ?? opts.focus;
      if (!opts.w) { a = sr[a]?.[0]; b = sr[b]?.[1] ?? a; }
      const ws = lsArt._fn.words;
      if (ws[a]) fnFlash(lsArt, a, Math.max(a, b));
    }
    const go = h('div', 'ls-foot');
    for (const s of sp.slice(0, 2)) {
      const open = h('button', 'pill', `Open ${esc(spanLabel(s))}`);
      open.onclick = () => { closePanel(lsPanel); closePanel(booksPanel); show(s.book, s.c1); };
      go.append(open);
    }
    const mk = h('button', 'pill ls-mark');
    mk.dataset.slug = slug; mk.dataset.n = n;
    paintLsMark(mk);
    mk.onclick = () => { toggleLsRead(slug, n); paintLsMark(mk); };
    go.prepend(mk);
    lsBodyEl.append(go);
    const slot = h('div', 'plan-slot ls-plan-slot');
    lsBodyEl.append(slot);
    paintLsPlanSlot(slot, slug, n);
    if (opts.part) markPart(opts.part);
    if (opts.resume) {
      const ra = opts.resume;
      const put = () => { const el = lsBodyEl.querySelector(`.ls-text .s[data-i="${ra.i}"]`); if (el) lsBodyEl.scrollTop = Math.max(0, lsBodyEl.scrollTop + el.getBoundingClientRect().top - lsBodyEl.getBoundingClientRect().top + ra.o); };
      put();
      let moved = false;
      const stop = () => { moved = true; };
      lsBodyEl.addEventListener('pointerdown', stop, { once: true, passive: true });
      lsBodyEl.addEventListener('wheel', stop, { once: true, passive: true });
      const again = () => { if (!moved && lsCur?.slug === slug && lsCur.n === n) put(); };
      document.fonts?.ready.then(again); setTimeout(again, 350); setTimeout(again, 900);
    }
  } catch {
    lsBodyEl.innerHTML = '<div class="ls-load">This message could not be loaded. Check your connection and try again.</div>';
  }
}
// "Mark as read" at the end of a message; shows how many sections are read when it is part-way
function paintLsMark(mk) {
  const slug = mk.dataset.slug, n = +mk.dataset.n;
  const d = lsReadDate(slug, n);
  mk.classList.toggle('solid', !!d);
  const part = !d && Object.keys(lsSecDates(slug, n)).length;
  mk.textContent = d ? '✓ Read' : part ? `Mark as read · ${part} section${part > 1 ? 's' : ''} read` : 'Mark as read';
}
// Opened from a plan day that holds only part of this message: frame those sections and offer to mark them.
async function markPart(u) {
  const ss = secsOf(await lsSec(), u.slug, u.n);
  const art = $('.ls-text', lsBodyEl);
  if (!ss || !art || !lsCur || lsCur.slug !== u.slug || lsCur.n !== u.n) return;
  const blocks = [...art.children];
  const a = ss[u.s1]?.start ?? 0;
  const b = (ss[u.s2 + 1]?.start ?? blocks.length) - 1;
  blocks.forEach((el, i) => el.classList.toggle('ls-out', i < a || i > b));
  const banner = h('div', 'ls-part-top', `<b>Today’s portion</b><span>${esc(partLabel(u).replace(/^s/, 'S'))}</span>`);
  blocks[a]?.before(banner);
  const btn = h('button', 'pill ls-part-mark');
  const paint = () => {
    let all = !!lsReadDate(u.slug, u.n);
    if (!all) { all = true; for (let i = u.s1; i <= u.s2; i++) if (!lsSecDates(u.slug, u.n)[i]) all = false; }
    btn.classList.toggle('solid', all);
    btn.textContent = all ? `✓ ${partLabel(u).replace(/^s/, 'S')} read` : `Mark ${partLabel(u).replace(/ of \d+$/, '')} as read`;
    return all;
  };
  btn.onclick = () => {
    const on = !paint();
    setLsSections(u.slug, u.n, u.s1, u.s2, u.of, on);
    paint();
    const mk = $('.ls-mark', lsBodyEl); if (mk) paintLsMark(mk);
    if (on) btn.animate([{ transform: 'scale(0.96)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  };
  btn._paint = paint;
  paint();
  const wrap = h('div', 'ls-part-end');
  wrap.append(btn);
  blocks[b]?.after(wrap);
  requestAnimationFrame(() => { lsBodyEl.scrollTop = Math.max(0, banner.getBoundingClientRect().top - lsBodyEl.getBoundingClientRect().top + lsBodyEl.scrollTop - 12); });
}
// Under a message: the next reading in today's plan, when this message is part of it.
async function paintLsPlanSlot(slot, slug, n) {
  let info = null;
  try { info = await nextInPlan(null, null, { slug, n }); } catch {}
  slot.replaceChildren();
  if (!info) return;
  const done = lsReadDate(slug, n) || info.thisDone;
  if (info.next && done) {
    const b = h('button', 'plan-next', `<span><small>Next in ${esc(info.plan.name)}</small>${esc(unitText(info.next))}</span><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`);
    b.onclick = () => openUnit(info.next);
    slot.append(b);
  } else if (!info.next && info.thisDone) {
    slot.append(h('div', 'plan-done', `Today’s reading in ${esc(info.plan.name)} is done.`));
  }
}
lsPanel.querySelectorAll('.ls-nav').forEach((bt) => {
  bt.onclick = async () => {
    const b = lsBook(await lsMap(), lsCur.slug);
    const n = b.nums[b.nums.indexOf(lsCur.n) + +bt.dataset.d];
    if (n != null) openMessage(lsCur.slug, n);
  };
});
// Links inside a message open a pop-up over it (never navigate away); the pop-up has a "Go to" button.
lsBodyEl.addEventListener('click', async (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  e.preventDefault();
  const m = await lsMap();
  if (a.dataset.r) {
    // In a "Scripture Reading:" line, show every passage of the line in one card, starting at the one tapped.
    const par = a.closest('p');
    const group = par && /^\s*Scripture Reading/i.test(par.textContent) ? [...par.querySelectorAll('a[data-r]')] : [a];
    const list = group.map((x) => ({ spec: refSpec(m, x.dataset.r, x.textContent), label: x.textContent.trim(), el: x })).filter((x) => x.spec);
    labelPassages(list);
    const k = list.findIndex((x) => x.el === a);
    if (list.length) peekPassages(list, Math.max(0, k), group.length > 1 ? 'Scripture Reading' : '');
  } else if (a.dataset.m) {
    const r = parseMsg(m, a.dataset.m);
    if (r) peekMessage(r.slug, r.n);
  }
});
// "27:34" after "Lev. 1:1" should be titled "Leviticus 27:34"
function labelPassages(list) {
  for (const x of list) {
    const s = x.spec;
    const name = getBook(s.book)?.name || '';
    x.title = s.whole
      ? `${name} ${s.c1}${s.c2 > s.c1 ? '–' + s.c2 : ''}`
      : `${name} ${s.c1}:${s.v1}${s.c2 > s.c1 ? `–${s.c2}:${s.v2}` : s.v2 > s.v1 ? '–' + s.v2 : ''}`;
  }
}
const goSvg = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
// From the Life-study to the Bible reader, leaving a pill to come back to the same place in the message.
function goFromLs(book, ch, v) {
  if (storyPanel.classList.contains('on')) return storyGo(book, ch, v);
  closePeek(true);
  setSheet('closed');
  const back = lsCur ? { ...lsCur, top: lsBodyEl.scrollTop } : null;
  closePanel(lsPanel);
  closePanel(booksPanel);
  closePanel(chatPanel);
  show(book, ch, v);
  if (back) showLsBack(back);
}
let lsBackEl = null;
function hideLsBack() { if (lsBackEl) { const el = lsBackEl; lsBackEl = null; el.classList.remove('on'); setTimeout(() => el.remove(), 300); } }
function showLsBack(back) {
  const title = lsBook(lsMapCache, back.slug)?.title?.replace(/^Life-Study of /i, '') || 'Life-study';
  showBackPill(`${title} · Message ${back.n}`, () => {
    if (lsCur && lsCur.slug === back.slug && lsCur.n === back.n) { openPanel(lsPanel); lsBodyEl.scrollTop = back.top; }
    else openMessage(back.slug, back.n).then(() => { lsBodyEl.scrollTop = back.top; });
  });
}
// A small "Back to …" pill at the top. over = true floats it above full pages (the Life-study reader)
// for trips that started on the Topics or Notes page.
function showBackPill(label, go, over = false) {
  hideLsBack();
  const el = h('div', 'ls-back-pill' + (over ? ' over' : ''), `<button class="lbp-go"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>Back to ${esc(label)}</button><button class="lbp-x" aria-label="Dismiss">×</button>`);
  el.querySelector('.lbp-go').onclick = () => { hideLsBack(); go(); };
  el.querySelector('.lbp-x').onclick = hideLsBack;
  document.body.append(el);
  lsBackEl = el;
  requestAnimationFrame(() => el.classList.add('on'));
}
function hideOverPill() { if (lsBackEl?.classList.contains('over')) hideLsBack(); }
// Back to a list page (Topics or Notes), at the same place in it.
function backToPage(tab, top, topic) {
  return () => {
    closePeek(true);
    setSheet('closed');
    if (topic) topicOpen = topic;
    const fromLs = lsPanel.classList.contains('on');
    openBooks(tab);
    if (fromLs) closePanel(lsPanel);
    const list = $('#book-list');
    requestAnimationFrame(() => { list.scrollTop = top; setTimeout(() => { list.scrollTop = top; }, 150); });
  };
}
// Jump to where a saved piece came from: a verse, a footnote (with the words flashed) or a Life-study passage.
async function goToSource(it, back) {
  closePeek(true);
  if (it.type === 'ls') {
    await openMessage(it.slug, it.n, { focus: it.a, to: it.b, w: it.w });
  } else {
    setSheet('closed');
    closePanel(lsPanel);
    closePanel(booksPanel);
    await show(it.book, it.ch, it.v);
    if (it.type === 'v' && it.wa != null) flashWords(it);
    if (it.type === 'fn') await openFootnote(it.book, it.ch, it.v, 0, { mark: it.m, flash: it.a != null ? [it.a, it.b] : null });
  }
  if (back) showBackPill(back.label, back.go, true);
}
// One card holding one or more passages; each is shown in full (a chapter reference shows the chapter).
async function peekPassages(list, k = 0, heading = '') {
  const MAX = 220; // verses in one card at most
  const box = h('div', 'peek-verses peek-passages');
  if (heading) box.append(h('div', 'peek-kicker', esc(heading)));
  let budget = MAX, focusEl = null;
  for (const [i, x] of list.entries()) {
    const s = x.spec;
    const sec = h('section', 'pp-sec' + (i === k && list.length > 1 ? ' on' : ''));
    const head = h('div', 'pp-head', `<span class="peek-title">${esc(x.title)}</span>`);
    if (list.length > 1) {
      const g = h('button', 'pp-go', `Go ${goSvg}`);
      g.setAttribute('aria-label', 'Go to ' + x.title);
      g.onclick = () => goFromLs(s.book, s.c1, s.whole ? null : s.v1);
      head.append(g);
    }
    sec.append(head);
    let text = null;
    try { text = await loadText(settings.source, s.book); } catch {}
    let shown = 0;
    for (let c = s.c1; c <= s.c2 && text; c++) {
      const verses = text.chapters[c - 1] || [];
      const from = c === s.c1 ? s.v1 : 1;
      const to = s.v2 == null || c < s.c2 ? verses.length : Math.min(s.v2, verses.length);
      if (c > s.c1) sec.append(h('div', 'pp-ch', `Chapter ${c}`));
      const many = s.whole || s.c2 > s.c1 || to > from;
      for (let v = from; v <= to; v++) {
        const vt = verses[v - 1];
        if (vt == null) continue;
        if (budget-- <= 0) break;
        shown++;
        sec.append(h('p', 'peek-verse', `${many ? `<span class="pv-n">${v}</span>` : ''}${safeInline(vt.replace(/\[[GH]\d+\]/g, ''))}`));
      }
    }
    if (!shown) sec.append(h('p', 'peek-verse muted', budget <= 0 ? 'Tap Go to read this passage.' : 'This passage could not be found.'));
    if (i === k) focusEl = sec;
    box.append(sec);
  }
  const cur = list[k].spec;
  const foot = h('div', 'peek-foot');
  const what = list.length > 1 ? list[k].title : cur.whole ? `chapter${cur.c2 > cur.c1 ? 's' : ''}` : cur.v2 > cur.v1 || cur.c2 > cur.c1 ? 'verses' : 'verse';
  const go = h('button', 'peek-go', `Go to ${esc(what)} ${goSvg}`);
  go.onclick = () => goFromLs(cur.book, cur.c1, cur.whole ? null : cur.v1);
  foot.append(go);
  openPeek(box, foot);
  if (focusEl && k > 0) requestAnimationFrame(() => { const b = box.parentElement; b.scrollTop = focusEl.offsetTop - b.offsetTop - 4; });
}
// A link to another Life-study message: its title, and a button to open it.
async function peekMessage(slug, n) {
  const m = await lsMap();
  const b = lsBook(m, slug);
  if (!b) return;
  const sp = spans(m, slug, n);
  const box = h('div', 'peek-msg');
  box.append(h('div', 'peek-kicker', `${esc(b.title)} · Message ${n}`));
  box.append(h('div', 'peek-title', esc(b.titles[n] || 'Message ' + n)));
  if (sp.length) box.append(h('div', 'peek-sub-line', esc(spansLabel(sp))));
  try {
    const msg = await loadMessage(slug, n);
    const strip = (x) => x.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const first = msg.b.find(([t, html]) => t === 'p' && !/^Scripture Reading/i.test(strip(html)));
    const lead = first ? strip(first[1]) : '';
    if (lead) box.append(h('p', 'peek-verse pm-lead', esc(lead.length > 320 ? lead.slice(0, 320).replace(/\s+\S*$/, '') + '…' : lead)));
  } catch {}
  const foot = h('div', 'peek-foot');
  const go = h('button', 'peek-go', `Open message ${goSvg}`);
  go.onclick = () => { closePeek(true); if (chatPanel.classList.contains('on')) closePanel(chatPanel);
    // opened from the Timeline: the message takes its place, with a pill to go back
    const fromStory = storyPanel.classList.contains('on'); if (fromStory) closePanel(storyPanel);
    openMessage(slug, n).then(() => { if (fromStory) showBackPill('Timeline', () => { closePanel(lsPanel); openStory(); }, true); });
  };
  foot.append(go);
  openPeek(box, foot);
}
// The Life-Study page: one list of books; tapping a book opens its messages right under it
// (tap the book again to fold them back up).
let studyBook = null;
const lsTestOf = (b) => (b.first < 39 ? 'OT' : 'NT');
function lsMsgRows(m, b, wrap) {
  for (const n of b.nums) {
    const sp = spans(m, b.slug, n);
    const it = h('button', 'ls-item' + (lsCur && lsCur.slug === b.slug && lsCur.n === n ? ' cur' : ''), `<span class="n">${n}</span><span class="t">${esc(b.titles[n] || 'Message ' + n)}${sp.length ? `<small>${esc(spansLabel(sp))}</small>` : ''}</span>`);
    it.dataset.n = n;
    it.onclick = () => openMessage(b.slug, n);
    wrap.append(it);
  }
}
async function renderStudy() {
  const list = $('#book-list');
  list.replaceChildren();
  const m = await lsMap();
  if (!m) { list.append(h('div', 'ls-intro', 'The Life-study library is not available.')); return; }
  const books = m.books.filter((b) => b.nums.length);
  const fold = (row) => { row.classList.remove('open'); const w = $('.ls-msgs', row); w.style.maxHeight = w.scrollHeight + 'px'; requestAnimationFrame(() => { w.style.maxHeight = '0'; }); };
  // Same layout as the Bible list: Old Testament, then New, grouped under the same colored sections.
  const bibleBooks = getBooks();
  let lastSec = null, lastT = null;
  for (const b of books) {
    const bk = bibleBooks[b.first] || getBook(m.rng[b.slug]?.[b.nums[0]]?.[0]?.[0]);
    const t = bk?.t || lsTestOf(b);
    if (t !== lastT) { lastT = t; list.append(h('div', 'testament-head', `<span>${t === 'OT' ? 'Old Testament' : 'New Testament'}</span>`)); }
    const sec = bk && sectionOf(bk.id);
    if (sec && sec !== lastSec) { lastSec = sec; list.append(h('div', 'sec-head', `<i style="background:${sec.color}"></i>${esc(sec.name)}`)); }
    const row = h('div', 'book-row ls-book');
    row.style.setProperty('--sec', sec?.color || 'var(--gold)');
    const btn = h('button', '', `<span>${esc(b.title)}</span><span class="n">${b.nums.length}<svg viewBox="0 0 24 24" class="chev"><path d="M9 6l6 6-6 6"/></svg></span>`);
    btn.setAttribute('aria-expanded', 'false');
    const wrap = h('div', 'ls-msgs');
    btn.onclick = () => {
      const opening = !row.classList.contains('open');
      list.querySelectorAll('.ls-book.open').forEach((r) => { fold(r); $('button', r).setAttribute('aria-expanded', 'false'); });
      studyBook = opening ? b.slug : null;
      if (!opening) return;
      if (!wrap.childElementCount) lsMsgRows(m, b, wrap);
      row.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      wrap.style.maxHeight = wrap.scrollHeight + 'px';
      // Once it has opened, let it size itself (so long books aren't cut off).
      setTimeout(() => { if (row.classList.contains('open')) wrap.style.maxHeight = 'none'; }, 420);
      setTimeout(() => row.scrollIntoView({ block: 'start', behavior: 'smooth' }), 160);
    };
    row.append(btn, wrap);
    list.append(row);
    if (b.slug === studyBook) {
      lsMsgRows(m, b, wrap);
      row.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      wrap.style.maxHeight = 'none';
    }
  }
}
// From a message back to the Life-Study list, with its book open at that message.
function lsToList() {
  if (lsCur) studyBook = lsCur.slug;
  closePeek(true);
  if (fnSel?.item === lsArt) fnClearSel();
  if (!booksPanel.classList.contains('on') || panelTab !== 'study') {
    booksPanel.classList.add('instant');
    openBooks('study', true);
    setTimeout(() => booksPanel.classList.remove('instant'), 60);
  } else renderStudy();
  closePanel(lsPanel);
  setTimeout(() => {
    const it = lsCur && $(`.ls-book.open .ls-item[data-n="${lsCur.n}"]`, booksPanel);
    $('#book-list').querySelectorAll('.ls-item.cur').forEach((x) => x.classList.remove('cur'));
    if (it) { it.classList.add('cur'); it.scrollIntoView({ block: 'center' }); }
  }, 30);
}
$('#ls-up').onclick = lsToList;
$('#ls-title').onclick = lsToList;

// ---------- Life-study: hold and drag over the words, exactly like the footnotes ----------
// The message's words become .fw spans (numbered through the whole message) and the article
// takes part in the footnote selection code above: handles, floating color bar, Note, Topic, Copy.
let lsArt = null;
function lsSetup(art, slug, n) {
  const words = splitWords(art);
  // word range of each sentence, for highlights, notes and topics saved before words could be picked
  const sr = [...art.querySelectorAll('.s')].map((s) => {
    const w = s.querySelectorAll('.fw');
    return w.length ? [+w[0].dataset.i, +w[w.length - 1].dataset.i] : null;
  });
  migrateLs(slug, n, sr);
  const title = () => lsBook(lsMapCache, slug)?.title || '';
  art._fn = {
    tx: art, words,
    getHL: () => getLsHL(slug, n), setHL: (a, b, c) => setLsHL(slug, n, a, b, c), notes: () => xnotesFor('ls', `${slug}.${n}`),
    src: (a, b) => ({ type: 'ls', slug, n, a, b, w: 1, title: title() }),
    cite: () => `${title() || 'Life-study'}, message ${n}`,
    bm: {
      list: () => lsBMFor(slug, n),
      add: (a, b, q) => { if (lsBMAt(slug, n, a)) return false; setLsBM(slug, n, a, b, q.length > 220 ? q.slice(0, 220) + '…' : q, title(), true); return true; },
    },
  };
  art.classList.add('fn-sel-ok');
  lsArt = art;
  paintFn(art);
  fnSelectable(lsBodyEl);
  return sr;
}
function paintLsHL() { if (lsArt?.isConnected) paintFn(lsArt); }
// leaving the message lets go of any selection in it
new MutationObserver(() => { if (!lsPanel.classList.contains('on') && fnSel?.item === lsArt) fnClearSel(); }).observe(lsPanel, { attributes: true, attributeFilter: ['class'] });
// Notes on part of a footnote or message: the words get a dotted underline and a small note button after them.
function paintXNotes(units, notes, root) {
  root.querySelectorAll('.xn-badge').forEach((x) => x.remove());
  units.forEach((el) => el.classList.remove('has-note'));
  for (const n of notes) {
    for (let i = n.a; i <= n.b; i++) units[i]?.classList.add('has-note');
    const last = units[Math.min(n.b, units.length - 1)];
    if (!last) continue;
    const b = h('button', 'xn-badge', '<svg viewBox="0 0 24 24"><path d="M5 4h14v12H9l-4 4z"/></svg>');
    b.setAttribute('aria-label', 'Note');
    b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); openXNote(null, n.id); };
    last.after(b);
  }
}
let lsMapCache = null;
lsMap().then((m) => { lsMapCache = m; });

// ---------- Topics ----------
function toast(msg, action) {
  document.querySelectorAll('.toast.act').forEach((x) => x.remove());
  const t = h('div', 'toast' + (action ? ' act' : ''), esc(msg));
  const hide = () => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); };
  if (action) {
    const b = h('button', 'toast-btn', esc(action.label));
    b.onclick = () => { action.fn(); hide(); };
    t.append(b);
  }
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('on'));
  setTimeout(hide, action ? 4500 : 1700);
}
const xKind = (it) => (it.type === 'v' ? 'Verse' : it.type === 'fn' ? 'Footnote' : 'Life-study');
function itemLabel(it) {
  return it.type === 'v' ? refLabel(it.book, it.ch, it.v) + (it.v2 > it.v ? '-' + it.v2 : '') : it.type === 'fn' ? `${refLabel(it.book, it.ch, it.v)} · note ${it.m}` : `${it.title || 'Life-study'} · message ${it.n}`;
}
const xLabel = itemLabel;
// A small sheet to choose a topic (or start a new one) for a verse or Life-study passage.
function openTopicPicker(item, done) {
  const wrap = h('div', 'tp-wrap');
  const close = () => { wrap.classList.remove('on'); setTimeout(() => wrap.remove(), 250); };
  const card = h('div', 'tp-card', `<div class="tp-grab"></div><div class="tp-title">Save to a topic</div><div class="tp-what">${esc(itemLabel(item))}</div>`);
  const list = h('div', 'tp-list');
  const pick = (t) => {
    const ok = addToTopic(t.id, item);
    toast(ok ? `Saved to “${t.title}”` : `Already in “${t.title}”`);
    close(); done?.();
  };
  const topics = topicsList();
  if (!topics.length) list.append(h('div', 'tp-empty', 'No topics yet. Name your first one below.'));
  for (const t of topics) {
    const b = h('button', 'tp-item', `<span>${esc(t.title)}</span><i>${t.items.length}</i>`);
    b.onclick = () => pick(t);
    list.append(b);
  }
  const form = h('div', 'tp-new', '<input type="text" placeholder="New topic title" maxlength="80" autocomplete="off" /><button class="pill solid">Create &amp; save</button>');
  const inp = $('input', form);
  const make = () => { const v = inp.value.trim(); if (v) pick(createTopic(v)); else inp.focus(); };
  $('button', form).onclick = make;
  inp.onkeydown = (e) => { if (e.key === 'Enter') make(); };
  card.append(list, form);
  const scr = h('div', 'tp-scrim', '<i class="scrim-cap"></i>');
  scr.addEventListener('pointerup', (e) => { e.preventDefault(); swallowGhost(); close(); });
  wrap.append(scr, card);
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('on'));
}
let topicOpen = null;
// A topic as clean text: title, your own lesson line if you wrote one, then each saved item as "words" — source. Never notes or prayers.
async function topicText(t) {
  const out = [t.title];
  if ((t.note || '').trim()) out.push(t.note.trim());
  for (const it of t.items) {
    let tx = '';
    try {
      if (it.type === 'v' && it.wa == null) { const d = await loadText(settings.source, it.book); tx = plainText(d.chapters[it.ch - 1]?.slice(it.v - 1, (it.v2 || it.v)).join(' ') || ''); }
      else tx = plainText(it.text || '');
    } catch { tx = plainText(it.text || ''); }
    tx = tx.replace(/\s+/g, ' ').trim();
    out.push(tx ? `“${tx}” — ${itemLabel(it)}` : itemLabel(it));
  }
  return out.join('\n\n');
}
const SHARE_SVG = '<svg viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v7h14v-7"/></svg>';
const COPY_SVG = '<svg viewBox="0 0 24 24"><path d="M9 9h10v11H9zM15 9V5H5v11h4"/></svg>';
// ---- Study themes: private, ordered outlines (only on a phone where they were unlocked in Settings) ----
let themeOpen = null;
window.addEventListener('themes-changed', () => { themeOpen = null; if (currentPage() === 'topics') renderTopics(); });
// text with every Bible reference made tappable; a ref followed by ":" still links (zero-width space)
function themeHtml(text, book) {
  const html = esc(String(text).replace(/(\d[a-c]?):(?=\s|$)/g, '$1\u200b:'));
  const first = /data-r="([^".]+)/.exec(linkRefs(html, book || 'Gen'));
  return linkRefs(html, first ? first[1] : (book || 'Gen')).replace(/<a class="xref" data-r="undefined[^>]*>(.*?)<\/a>/g, '$1');
}
function renderThemeRows(list) {
  const th = getThemes();
  if (!th) return;
  list.append(h('div', 'th-label', 'Study themes'));
  th.forEach((t, i) => {
    const n = t.s.reduce((a, x) => a + x.b.filter((y) => y.k === 'v').length, 0);
    const es = themeEditState(i);
    const tag = es === 'newer' ? ' · <b class="th-old">your edited copy · newer version ready</b>' : themeEdited(i) ? ' · edited' : '';
    const b = h('button', 'topic-row th-row', `<span class="tt">${esc(t.title)}</span><span class="tc">${t.s.length} section${t.s.length > 1 ? 's' : ''} · ${n} verses${tag}</span>`);
    b.onclick = () => { themeOpen = i; renderTopics(); list.scrollTop = 0; };
    list.append(b);
  });
  const stale = th.map((_, i) => i).filter((i) => themeEditState(i) === 'newer');
  if (stale.length) {
    const c = h('div', 'th-upd', `<div><b>${stale.length} theme${stale.length > 1 ? 's' : ''} still show${stale.length > 1 ? '' : 's'} your older edited copy.</b><span>A newer rebuilt version is ready. Switching keeps your copy saved, and each theme has a Switch back to mine button.</span></div>`);
    const bt = h('button', 'pill solid', 'Show all the new versions');
    bt.onclick = () => { stale.forEach((i) => useNewVersion(i)); renderTopics(); toast('Showing the new versions'); };
    c.append(bt);
    list.querySelector('.th-label')?.after(c);
  }
  list.append(h('div', 'th-label', 'My topics'));
  themesUpdateAvailable().then((yes) => {
    if (!yes || !list.isConnected || list.querySelector('.th-upd')) return;
    const c = h('div', 'th-upd', '<div><b>A clearer rewrite of your study themes is ready.</b><span>Same verses; the notes read more smoothly. A theme you edited keeps your copy until you choose to switch.</span></div>');
    const bt = h('button', 'pill solid', 'Load it');
    bt.onclick = () => openThemeSheet(toast, true);
    c.append(bt);
    list.querySelector('.th-label')?.after(c);
  });
}
function renderThemeDetail(list, i) {
  const all = getThemes(), t = all[i];
  const go = (k) => { themeOpen = k; renderTopics(); list.scrollTop = 0; };
  const back = h('button', 'ls-back', '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>All topics');
  back.onclick = () => { themeOpen = null; renderTopics(); };
  const wrap = h('div', 'th');
  const ebtn = h('button', 'th-edit', 'Edit');
  ebtn.onclick = () => renderThemeEditor(list, i);
  wrap.append(h('div', 'th-top', `<div class="th-num">Theme ${i + 1} of ${all.length}${themeEdited(i) ? ' · edited' : ''}</div>`), h('h2', 'th-title', esc(t.title)));
  $('.th-top', wrap).append(ebtn);
  const es = themeEditState(i);
  if (es === 'newer') {
    const c = h('div', 'th-upd', '<div><b>A clearer rewrite of this theme is ready.</b><span>You are looking at your edited copy, which stays saved either way.</span></div>');
    const a = h('button', 'pill solid', 'Use the new version'), k = h('button', 'pill ghost', 'Keep mine');
    a.onclick = () => { useNewVersion(i); themeOpen = i; renderTopics(); toast('Showing the new version'); };
    k.onclick = () => { useMyEdit(i); themeOpen = i; renderTopics(); };
    c.append(a, k); wrap.append(c);
  } else if (es === 'kept') {
    const c = h('div', 'th-upd', '<div><b>Showing the new version.</b><span>Your earlier edit is still saved.</span></div>');
    const a = h('button', 'pill ghost', 'Switch back to mine');
    a.onclick = () => { useMyEdit(i); themeOpen = i; renderTopics(); };
    c.append(a); wrap.append(c);
  }
  for (const s of t.s) {
    if (s.h) wrap.append(h('h3', 'th-h', esc(s.h)));
    for (const b of s.b) {
      if (b.k === 'v') {
        const rh = themeHtml(b.r), bk = /data-r="([^".]+)/.exec(rh)?.[1];
        wrap.append(h('div', 'th-v', `<div class="th-ref">${rh}</div><div class="th-note">${themeHtml(b.t, bk)}</div>`));
      } else if (b.k === 'n') wrap.append(h('div', 'th-n', themeHtml(b.t)));
      else if (b.k === 'q') wrap.append(h('div', 'th-q', themeHtml(b.t)));
      else if (b.k === 's') wrap.append(h('div', 'th-s', esc(b.t)));
      else if (b.k === 'd') wrap.append(h('div', 'th-dia', b.svg));
      else if (b.k === 't') wrap.append(h('table', 'th-tab', b.rows.map((r, x) => `<tr>${r.map((c) => `<${x ? 'td' : 'th'}>${esc(c)}</${x ? 'td' : 'th'}>`).join('')}</tr>`).join('')));
    }
  }
  const nav = h('div', 'th-nav');
  if (i > 0) { const p = h('button', '', `<small>Previous</small>${i}. ${esc(all[i - 1].title)}`); p.onclick = () => go(i - 1); nav.append(p); } else nav.append(h('span'));
  if (i < all.length - 1) { const n = h('button', 'nx', `<small>Next</small>${i + 2}. ${esc(all[i + 1].title)}`); n.onclick = () => go(i + 1); nav.append(n); }
  wrap.append(nav);
  wrap.addEventListener('click', (e) => { if (e.target.closest('a[data-r]')) fnLinkClick(e); });
  list.append(back, wrap);
}
function renderThemeEditor(list, i) {
  let T = JSON.parse(JSON.stringify(getThemes()[i]));
  let dirty = false, focus = null;
  const mark = () => { dirty = true; };
  const NAMES = { n: 'Note', v: 'Verse', q: 'Takeaway', s: 'Label', d: 'Diagram', t: 'Table' };
  const autosize = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  const undoable = (msg, fn) => { const prev = JSON.stringify(T); fn(); mark(); draw(); toast(msg, { label: 'Undo', fn: () => { T = JSON.parse(prev); draw(); } }); };
  const move = (arr, a, b) => { if (b < 0 || b >= arr.length) return; const [x] = arr.splice(a, 1); arr.splice(b, 0, x); mark(); draw(); };
  const field = (cls, val, ph, on) => {
    const ta = h('textarea', cls); ta.rows = 1; ta.placeholder = ph; ta.value = val; ta.spellcheck = true;
    ta.addEventListener('input', () => { on(ta.value); mark(); autosize(ta); });
    return ta;
  };
  const ibtn = (txt, label, fn, dis) => { const b = h('button', 'th-ib', txt); b.setAttribute('aria-label', label); b.disabled = !!dis; b.onclick = fn; return b; };
  list.replaceChildren();
  const root = h('div', 'th th-ed2');
  list.append(root);
  function draw() {
    const y = list.scrollTop;
    root.replaceChildren();
    root.append(h('div', 'th-num', `Editing theme ${i + 1}`));
    root.append(field('th-e-title', T.title, 'Theme title', (v) => { T.title = v; }));
    root.append(h('p', 'th-help', 'Tap any text to change it. Use the arrows to move things, and + to add something below. Diagrams and tables stay as they are.'));
    T.s.forEach((s, si) => {
      const sec = h('section', 'th-e-sec');
      const sh = h('div', 'th-e-sh');
      sh.append(field('th-e-h', s.h || '', 'Section heading (optional)', (v) => { if (v.trim()) s.h = v; else delete s.h; }));
      const sb = h('div', 'th-e-btns');
      sb.append(
        ibtn('↑', 'Move section up', () => move(T.s, si, si - 1), si === 0),
        ibtn('↓', 'Move section down', () => move(T.s, si, si + 1), si === T.s.length - 1),
        ibtn('✕', 'Delete section', () => undoable('Section deleted', () => T.s.splice(si, 1))),
      );
      sh.append(sb);
      sec.append(sh);
      s.b.forEach((b, bi) => {
        const card = h('div', `th-e-b k-${b.k}`);
        const head = h('div', 'th-e-bh');
        const tp = h('button', 'th-e-type', NAMES[b.k]);
        if (b.k === 'd' || b.k === 't') tp.disabled = true;
        else tp.onclick = () => {
          const pick = h('div', 'th-e-pick');
          for (const k of ['n', 'v', 'q', 's']) {
            const c = h('button', k === b.k ? 'on' : '', NAMES[k]);
            c.onclick = () => {
              if (k !== b.k) {
                if (b.k === 'v') b.t = (b.r ? b.r + ' — ' : '') + b.t, delete b.r;
                if (k === 'v') b.r = '';
                b.k = k; mark();
              }
              draw();
            };
            pick.append(c);
          }
          head.replaceWith(pick);
        };
        const bt = h('div', 'th-e-btns');
        bt.append(
          ibtn('＋', 'Add a note below', () => { s.b.splice(bi + 1, 0, { k: 'n', t: '' }); focus = [si, bi + 1]; mark(); draw(); }),
          ibtn('↑', 'Move up', () => move(s.b, bi, bi - 1), bi === 0),
          ibtn('↓', 'Move down', () => move(s.b, bi, bi + 1), bi === s.b.length - 1),
          ibtn('✕', 'Delete', () => undoable(`${NAMES[b.k]} deleted`, () => s.b.splice(bi, 1))),
        );
        head.append(tp, bt);
        card.append(head);
        if (b.k === 'v') {
          const ref = field('th-e-ref', b.r || '', 'Verse, e.g. John 3:16', (v) => { b.r = v; hint(); });
          const hintEl = h('div', 'th-e-hint');
          const hint = () => { const ok = /data-r=/.test(themeHtml(ref.value)); hintEl.textContent = !ref.value.trim() ? '' : ok ? '✓ Tappable verse' : 'Not recognized as a verse, so it will not link'; hintEl.className = 'th-e-hint ' + (ok ? 'ok' : ''); };
          card.append(ref, hintEl, field('th-e-t', b.t || '', 'Your note on this verse', (v) => { b.t = v; }));
          queueMicrotask(hint);
        } else if (b.k === 'd') {
          card.append(h('div', 'th-dia th-e-frozen', b.svg));
        } else if (b.k === 't') {
          card.append(h('table', 'th-tab th-e-frozen', b.rows.map((r, x) => `<tr>${r.map((c) => `<${x ? 'td' : 'th'}>${esc(c)}</${x ? 'td' : 'th'}>`).join('')}</tr>`).join('')));
        } else card.append(field('th-e-t', b.t || '', b.k === 'q' ? 'A takeaway worth remembering' : b.k === 's' ? 'Small label' : 'Write a note', (v) => { b.t = v; }));
        sec.append(card);
      });
      const add = h('div', 'th-e-add');
      add.append(h('span', '', 'Add'));
      for (const k of ['n', 'v', 'q', 's']) {
        const c = h('button', '', '+ ' + NAMES[k]);
        c.onclick = () => { s.b.push(k === 'v' ? { k, r: '', t: '' } : { k, t: '' }); focus = [si, s.b.length - 1]; mark(); draw(); };
        add.append(c);
      }
      sec.append(add);
      root.append(sec);
    });
    const as = h('button', 'th-e-addsec', '+ Add a section');
    as.onclick = () => { T.s.push({ h: '', b: [{ k: 'n', t: '' }] }); focus = [T.s.length - 1, -1]; mark(); draw(); };
    const bar = h('div', 'th-e-bar');
    const cancel = h('button', 'pill ghost', 'Cancel');
    const back = () => { renderTopics(); list.scrollTop = 0; };
    cancel.onclick = () => { if (!dirty || confirm('Discard your changes?')) back(); };
    bar.append(cancel);
    if (themeEdited(i)) {
      const rs = h('button', 'pill ghost', 'Reset to original');
      rs.onclick = () => { if (confirm('Put this theme back to the original? Your edits to it will be lost.')) { resetTheme(i); themeOpen = i; renderTopics(); toast('Back to the original'); } };
      bar.append(rs);
    }
    const save = h('button', 'pill solid', 'Save');
    save.onclick = () => {
      const out = { n: T.n, title: T.title.trim() || originalTheme(i).title, s: [] };
      for (const s of T.s) {
        const bl = [];
        for (const b of s.b) {
          if (b.k === 'd' || b.k === 't') bl.push(b);
          else if (b.k === 'v') { if ((b.r || '').trim()) bl.push({ k: 'v', r: b.r.trim(), t: (b.t || '').trim() }); else if ((b.t || '').trim()) bl.push({ k: 'n', t: b.t.trim() }); }
          else if ((b.t || '').trim()) bl.push({ k: b.k, t: b.t.trim() });
        }
        const hd = (s.h || '').trim();
        if (hd || bl.length) out.s.push({ ...(hd ? { h: hd } : {}), b: bl });
      }
      if (!out.s.length) out.s.push({ b: [] });
      saveThemeEdit(i, out); themeOpen = i; renderTopics(); toast('Saved');
    };
    bar.append(save);
    root.append(as, bar);
    root.querySelectorAll('textarea').forEach(autosize);
    list.scrollTop = y;
    if (focus) {
      const [fs, fb] = focus; focus = null;
      const sec = root.querySelectorAll('.th-e-sec')[fs];
      const el = fb < 0 ? sec?.querySelector('.th-e-h') : sec?.querySelectorAll('.th-e-b')[fb]?.querySelector('textarea');
      if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center' }); }
    }
  }
  draw();
}
async function renderTopics() {
  const list = $('#book-list');
  list.replaceChildren();
  if (themeOpen != null && getThemes()?.[themeOpen]) { renderThemeDetail(list, themeOpen); return; }
  themeOpen = null;
  if (topicOpen && getTopic(topicOpen)) { await renderTopicDetail(list, getTopic(topicOpen)); return; }
  topicOpen = null;
  renderThemeRows(list);
  const form = h('div', 'tp-new top', '<input type="text" placeholder="Start a new topic…" maxlength="80" autocomplete="off" /><button class="pill solid">Add</button>');
  const inp = $('input', form);
  const make = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } topicOpen = createTopic(v).id; renderTopics(); };
  $('button', form).onclick = make;
  inp.onkeydown = (e) => { if (e.key === 'Enter') make(); };
  list.append(form);
  const topics = topicsList();
  if (!topics.length) {
    list.append(h('div', 'empty', '<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg><p>Gather everything about a subject in one place.</p><p class="sub">Hold a verse, a footnote, or sentences in a Life-study message and choose Topic.</p>'));
    return;
  }
  for (const t of topics) {
    const cnt = (k) => t.items.filter((x) => x.type === k).length;
    const v = cnt('v'), l = cnt('ls'), f = cnt('fn');
    const parts = [v && `${v} verse${v > 1 ? 's' : ''}`, f && `${f} footnote${f > 1 ? 's' : ''}`, l && `${l} Life-study`].filter(Boolean);
    const sw = h('div', 'topic-sw');
    const del = h('button', 'ts-del', '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>Delete');
    const b = h('button', 'topic-row', `<span class="tt">${esc(t.title)}</span><span class="tc">${parts.join(' · ') || 'Empty'}</span>`);
    const shr = h('span', 'tp-share', SHARE_SVG);
    shr.setAttribute('role', 'button'); shr.setAttribute('aria-label', 'Share topic');
    shr.onclick = async (e) => { e.stopPropagation(); shareText(await topicText(t), 'Topic copied'); };
    sw.append(del, b, shr);
    swipeToDelete(sw, b, () => { topicOpen = t.id; renderTopics(); });
    del.onclick = () => {
      sw.style.height = sw.offsetHeight + 'px';
      requestAnimationFrame(() => sw.classList.add('gone'));
      const gone = deleteTopic(t.id);
      setTimeout(() => { if (panelTab === 'topics' && !topicOpen) renderTopics(); }, 280);
      toast(`Deleted “${t.title}”`, { label: 'Undo', fn: () => { restoreTopic(gone); if (panelTab === 'topics' && !topicOpen) renderTopics(); } });
    };
    list.append(sw);
  }
}
async function renderTopicDetail(list, t) {
  const back = h('button', 'ls-back', '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>All topics');
  back.onclick = () => { topicOpen = null; renderTopics(); };
  const title = h('input', 'topic-title');
  title.value = t.title; title.maxLength = 80;
  title.onchange = () => updateTopic(t.id, { title: title.value.trim() || t.title });
  const note = h('textarea', 'topic-note');
  note.placeholder = 'My lesson on this topic… (write your own summary here)';
  note.value = t.note || '';
  const fit = () => { note.style.height = 'auto'; note.style.height = Math.max(90, note.scrollHeight) + 'px'; };
  note.oninput = fit;
  note.onchange = () => updateTopic(t.id, { note: note.value });
  note.onblur = () => updateTopic(t.id, { note: note.value });
  const acts = h('div', 'tp-acts');
  const cp = h('button', '', COPY_SVG + 'Copy'), sh = h('button', '', SHARE_SVG + 'Share');
  cp.onclick = async () => { try { await navigator.clipboard.writeText(await topicText(getTopic(t.id) || t)); toast('Topic copied'); } catch { toast('Could not copy'); } };
  sh.onclick = async () => shareText(await topicText(getTopic(t.id) || t), 'Topic copied');
  if (t.items.length) acts.append(cp, sh);
  list.append(back, title, note, acts);
  requestAnimationFrame(fit);
  const wrap = h('div', 'topic-items');
  list.append(wrap);
  if (!t.items.length) wrap.append(h('div', 'ls-intro', 'Nothing saved yet. Hold a verse, a footnote, or sentences in a Life-study message and choose Topic.'));
  const textCache = {};
  for (const it of t.items) {
    const card = h('div', 'topic-item');
    const head = h('div', 'ti-head', `<span class="k">${xKind(it)}</span><b>${esc(itemLabel(it))}</b>`);
    const x = h('button', 'ti-x', '<svg viewBox="0 0 24 24"><path d="M8 8l8 8M16 8l-8 8"/></svg>');
    x.setAttribute('aria-label', 'Remove');
    x.onclick = (e) => {
      e.stopPropagation();
      if (x.dataset.sure) { removeFromTopic(t.id, it.id); renderTopics(); }
      else { x.dataset.sure = 1; x.classList.add('warn'); x.textContent = 'Remove?'; setTimeout(() => { if (x.isConnected) { delete x.dataset.sure; x.classList.remove('warn'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 8l8 8M16 8l-8 8"/></svg>'; } }, 2500); }
    };
    head.append(x);
    const body = h('div', 'ti-text');
    card.append(head, body);
    if (it.type === 'v' && it.wa != null) body.textContent = it.text || '';
    else if (it.type === 'v') loadText(settings.source, it.book).then((tx) => { body.innerHTML = safeInline(tx.chapters[it.ch - 1]?.[it.v - 1] || ''); }).catch(() => {});
    else body.textContent = it.text;
    // open the verse, footnote or passage, with a pill at the top to come back to this topic
    card.onclick = () => goToSource(it, { label: t.title, go: backToPage('topics', $('#book-list').scrollTop, t.id) });
    wrap.append(card);
  }
}

// ---------- Prayers ----------
let prFilter = 'all', prOpen = null, prEdit = null; // prEdit: { id, what: 'text' | 'note' | 'new', nid? }
const fmtTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
function autosize(ta, min = 0) {
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.max(min, ta.scrollHeight) + 'px'; };
  ta.addEventListener('input', fit);
  requestAnimationFrame(fit);
}
function renderPrayers(keepScroll = true) {
  const list = $('#book-list');
  const top = list.scrollTop;
  list.replaceChildren();
  const all = prayersList();
  // composer
  const comp = h('div', 'pr-compose', `<textarea placeholder="Write a prayer…" rows="2"></textarea><button class="pr-clear" aria-label="Clear prayer"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div class="pr-crow"><span>${esc(fmtDate(new Date().toISOString(), true))}</span><button class="pill solid">Add prayer</button></div>`);
  const ta = $('textarea', comp);
  autosize(ta, 52);
  ta.value = sessionStorage.getItem('prDraft') || '';
  const clr = $('.pr-clear', comp);
  const showClr = () => clr.classList.toggle('on', ta.value.length > 0);
  showClr();
  ta.oninput = () => { sessionStorage.setItem('prDraft', ta.value); showClr(); };
  clr.onpointerdown = (e) => e.preventDefault();
  clr.onclick = () => { ta.value = ''; sessionStorage.removeItem('prDraft'); ta.dispatchEvent(new Event('input')); ta.blur(); };
  $('.pill', comp).onclick = () => {
    const v = ta.value.trim();
    if (!v) { ta.focus(); return; }
    const p = addPrayer(v);
    sessionStorage.removeItem('prDraft');
    if (prFilter === 'amen') prFilter = 'all';
    prOpen = null; prEdit = null;
    renderPrayers(false);
    $(`.pr-card[data-id="${p.id}"]`)?.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  };
  list.append(comp);
  if (!all.length) {
    list.append(h('div', 'empty', '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg><p>Your prayer book.</p><p class="sub">Write a prayer above. Hold a prayer to mark it Amen! Tap a prayer to edit it or add a note.</p>'));
    return;
  }
  const amenN = all.filter((p) => p.amen).length;
  const seg = h('div', 'seg sub pr-seg', [['all', `All ${all.length}`], ['open', `Praying ${all.length - amenN}`], ['amen', `Amen! ${amenN}`]]
    .map(([k, t]) => `<button data-f="${k}" class="${k === prFilter ? 'on' : ''}">${t}</button>`).join(''));
  seg.querySelectorAll('button').forEach((b) => { b.onclick = () => { prFilter = b.dataset.f; prOpen = null; prEdit = null; renderPrayers(false); }; });
  list.append(seg);
  list.append(h('div', 'pr-hint', 'Hold a prayer to mark it Amen! · Tap to edit or add a note'));
  const shown = all.filter((p) => prFilter === 'all' || (prFilter === 'amen' ? p.amen : !p.amen));
  if (!shown.length && prFilter !== 'amen') list.append(h('div', 'pr-none', 'Every prayer here is marked Amen!'));
  for (const p of shown) list.append(prayerCard(p));
  if (keepScroll) list.scrollTop = top;
}
function prEditor(value, placeholder, onSave, onCancel, onDelete) {
  const box = h('div', 'pr-editor', `<textarea placeholder="${esc(placeholder)}"></textarea><div class="pr-erow">${onDelete ? '<button class="pr-del">Delete</button>' : ''}<span></span><button class="pill ghost pr-cancel">Cancel</button><button class="pill solid pr-save">Save</button></div>`);
  const ta = $('textarea', box);
  ta.value = value;
  autosize(ta, 70);
  $('.pr-save', box).onclick = (e) => { e.stopPropagation(); const v = ta.value.trim(); if (v) onSave(v); else ta.focus(); };
  $('.pr-cancel', box).onclick = (e) => { e.stopPropagation(); onCancel(); };
  const del = $('.pr-del', box);
  if (del) del.onclick = (e) => {
    e.stopPropagation();
    if (del.dataset.sure) onDelete();
    else { del.dataset.sure = 1; del.textContent = 'Delete?'; del.classList.add('warn'); setTimeout(() => { if (del.isConnected) { delete del.dataset.sure; del.textContent = 'Delete'; del.classList.remove('warn'); } }, 2500); }
  };
  box.addEventListener('click', (e) => e.stopPropagation());
  requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
  return box;
}
function prayerCard(p) {
  const open = prOpen === p.id;
  const card = h('div', 'pr-card' + (p.amen ? ' amen' : '') + (open ? ' open' : ''));
  card.dataset.id = p.id;
  const done = () => { prEdit = null; renderPrayers(); };
  card.append(h('div', 'pr-date', `<span>${esc(fmtDate(p.at, true))}</span><i>${esc(fmtTime(p.at))}${p.edited ? ' · edited' : ''}</i>`));
  if (p.amen) card.append(h('div', 'pr-stamp', 'Amen!'));
  if (prEdit?.id === p.id && prEdit.what === 'text') {
    card.append(prEditor(p.text, 'Your prayer', (v) => { editPrayer(p.id, v); done(); }, done, () => { deletePrayer(p.id); prOpen = null; done(); }));
  } else card.append(h('div', 'pr-text', esc(p.text)));
  if (p.amen) card.append(h('div', 'pr-amen-at', `Amen! · ${esc(fmtDate(p.amen))}`));
  const notes = p.notes || [];
  if (notes.length || (prEdit?.id === p.id && prEdit.what === 'new')) {
    const wrap = h('div', 'pr-notes');
    for (const n of notes) {
      if (prEdit?.id === p.id && prEdit.nid === n.id) {
        wrap.append(prEditor(n.text, 'Note', (v) => { editPrayerNote(p.id, n.id, v); done(); }, done, () => { deletePrayerNote(p.id, n.id); done(); }));
        continue;
      }
      const ne = h('div', 'pr-note', `<div class="pr-ndate">${esc(fmtDate(n.at))}${n.edited ? ' · edited' : ''}</div><div class="pr-ntext">${esc(n.text)}</div>`);
      if (open) ne.onclick = (e) => { e.stopPropagation(); prEdit = { id: p.id, what: 'note', nid: n.id }; renderPrayers(); };
      wrap.append(ne);
    }
    if (prEdit?.id === p.id && prEdit.what === 'new') {
      wrap.append(prEditor('', 'Add a note to this prayer…', (v) => { addPrayerNote(p.id, v); done(); }, done));
    }
    card.append(wrap);
  }
  if (open && !prEdit) {
    const acts = h('div', 'pr-acts', `<button data-a="note"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Add note</button><button data-a="edit"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Edit</button><button data-a="amen">${p.amen ? 'Still praying' : 'Amen!'}</button>`);
    acts.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (!a) return;
      e.stopPropagation();
      if (a === 'note') prEdit = { id: p.id, what: 'new' };
      else if (a === 'edit') prEdit = { id: p.id, what: 'text' };
      else { markAmen(p.id); return; }
      renderPrayers();
    };
    card.append(acts);
  }
  card.onclick = () => { if (prEdit) return; prOpen = open ? null : p.id; renderPrayers(); };
  // hold to mark Amen!
  let t = null, start = null, fired = false;
  const clear = () => { clearTimeout(t); t = null; card.classList.remove('pressing'); };
  card.addEventListener('pointerdown', (e) => {
    if (prEdit || e.target.closest('textarea, button')) return;
    fired = false; start = { x: e.clientX, y: e.clientY };
    card.classList.add('pressing');
    t = setTimeout(() => { t = null; fired = true; card.classList.remove('pressing'); markAmen(p.id); }, 520);
  });
  card.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) clear(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => card.addEventListener(ev, clear));
  card.addEventListener('click', (e) => { if (fired) { fired = false; e.stopImmediatePropagation(); } }, true);
  return card;
}
function markAmen(id) {
  const on = toggleAmen(id);
  navigator.vibrate?.(on ? [10, 40, 10] : 8);
  prEdit = null;
  renderPrayers();
  const card = $(`.pr-card[data-id="${id}"]`);
  if (on) $('.pr-stamp', card)?.animate([{ opacity: 0, transform: 'scale(1.6) rotate(-14deg)' }, { opacity: 1, transform: 'scale(1) rotate(-8deg)' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
  else card?.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 250 });
  toast(on ? 'Amen!' : 'Marked as still praying');
}
