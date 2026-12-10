import './style.css';
import {
  loadBooks, getBooks, getBook, loadText, loadOrig, lookupLex, tokenize, alignTokens,
  safeInline, plainText, listSources, importSource, removeSource, approxTokens,
} from './data.js';
import { describeMorph } from './morph.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- State ----------
const DEFAULTS = { fs: 20, theme: 'auto', source: 'kjv', hints: false, inline: false, lh: 1.62 };
const settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('settings') || '{}') };
const saveSettings = () => localStorage.setItem('settings', JSON.stringify(settings));
let pos = JSON.parse(localStorage.getItem('pos') || 'null') || { book: 'Jhn', ch: 1 };
const savePos = () => localStorage.setItem('pos', JSON.stringify(pos));

// ---------- Theme & type ----------
function applySettings() {
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = settings.theme === 'auto' ? (dark ? 'night' : 'paper') : settings.theme;
  root.dataset.theme = theme;
  root.style.setProperty('--fs', settings.fs + 'px');
  root.style.setProperty('--lh', settings.lh);
  document.body.classList.toggle('hint', settings.hints);
  const meta = document.querySelectorAll('meta[name="theme-color"]');
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  meta.forEach((m) => m.setAttribute('content', bg));
}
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
async function renderChapter(book, ch) {
  const el = h('article', 'chapter');
  el.dataset.book = book;
  el.dataset.ch = ch;
  const b = getBook(book);
  const [text, orig, kjv] = await Promise.all([
    loadText(settings.source, book), loadOrig(book).catch(() => null),
    settings.source === 'kjv' ? null : loadText('kjv', book),
  ]);
  const verses = text.chapters[ch - 1] || [];
  const kjvVerses = kjv?.chapters[ch - 1] || [];
  const words = orig?.chapters[ch - 1] || [];
  const title = ch === 1 && text.title ? text.title : b.name;
  const head = h('div', 'chap-head', `<div class="book">${esc(title)}</div><div class="num">${ch}</div><div class="rule"></div>`);
  el.append(head);
  if (ch === 1 && text.info?.length) el.append(h('div', 'book-info', text.info.map((x) => `<p>${safeInline(x)}</p>`).join('')));
  const headings = text.headings || {};
  const notes = text.notes || {};
  if (ch === 1 && text.subject) el.append(h('div', 'subject', safeInline(text.subject)));
  if (text.subjects?.[ch]) el.append(h('div', 'subject', safeInline(text.subjects[ch])));
  const isHeb = b.t === 'OT';
  verses.forEach((vt, i) => {
    const v = i + 1;
    for (const line of headings[`${ch}:${v}`] || []) el.append(h('div', 'outline', safeInline(line)));
    const ve = h('p', 'verse');
    ve.dataset.v = v;
    const vn = h('span', 'vn', String(v));
    ve.append(vn);
    const tagged = /\[[GH]\d+\]/.test(vt);
    const toks = tagged ? alignTokens(tokenize(vt), words[i]) : approxTokens(vt, kjvVerses[i], words[i]);
    let html = '';
    toks.forEach((t, ti) => {
      const inner = safeInline(t.text);
      if (t.strongs?.length) html += `<span class="w" data-t="${ti}">${inner}</span>`;
      else html += inner;
    });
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
    el.append(ve);
  });
  const nx = step(book, ch, 1);
  el.append(h('div', 'chap-end', nx ? `Swipe for ${esc(refLabel(nx.book, nx.ch))}` : 'The end of the Bible'));
  return el;
}

// ---------- Pager (swipe between chapters) ----------
const pager = $('#pager');
const panes = [...pager.children];
let rendering = 0;

async function show(book, ch, verse, opts = {}) {
  const token = ++rendering;
  pos = { book, ch };
  savePos();
  history.replaceState(null, '', `#/${book}/${ch}${verse ? '/' + verse : ''}`);
  $('#title').textContent = refLabel(book, ch);
  const prev = step(book, ch, -1);
  const next = step(book, ch, 1);
  const cur = await renderChapter(book, ch);
  if (token !== rendering) return;
  panes[1].replaceChildren(cur);
  panes[1].scrollTop = 0;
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

function focusVerse(v) {
  const ve = panes[1].querySelector(`.verse[data-v="${v}"]`);
  if (!ve) return;
  panes[1].scrollTop = ve.offsetTop - 110;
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
  $('#title').textContent = refLabel(target.book, target.ch);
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
if ('onscrollend' in window) pager.addEventListener('scrollend', () => { clearTimeout(settleTimer); settle(); });
addEventListener('resize', () => { pager.scrollLeft = pager.clientWidth; });

// ---------- Top bar hide on scroll ----------
const bar = $('#topbar');
let lastY = 0;
function showBar(on) { bar.classList.toggle('hidden', !on); }
panes.forEach((p) => p.addEventListener('scroll', () => {
  if (p !== panes[1]) return;
  const y = p.scrollTop;
  if (y < 60) showBar(true);
  else if (y > lastY + 6) showBar(false);
  else if (y < lastY - 10) showBar(true);
  lastY = y;
}, { passive: true }));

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
  sheet.style.transform = state === 'closed' ? 'translateY(100%)' : state === 'half' ? `translateY(${HALF()}px)` : 'translateY(0)';
  sheet.setAttribute('aria-hidden', state === 'closed');
  scrim.classList.toggle('on', state !== 'closed');
  if (state === 'closed') document.querySelectorAll('.w.on, .verse.sel').forEach((e) => e.classList.remove('on', 'sel'));
}
scrim.onclick = () => setSheet('closed');
(function dragSheet() {
  let startY = 0, startT = 0, dy = 0, dragging = false, t0 = 0;
  const cur = () => (sheetState === 'half' ? HALF() : 0);
  const begin = (y) => { dragging = true; startY = y; startT = cur(); dy = 0; t0 = performance.now(); sheet.classList.add('dragging'); };
  const move = (y) => {
    if (!dragging) return;
    dy = y - startY;
    const t = Math.max(-0, startT + dy);
    sheet.style.transform = `translateY(${t < 0 ? t / 3 : t}px)`;
  };
  const end = () => {
    if (!dragging) return;
    dragging = false;
    sheet.classList.remove('dragging');
    const v = dy / Math.max(1, performance.now() - t0);
    const t = startT + dy;
    if (v > 0.6 || t > HALF() + 80) setSheet('closed');
    else if (v < -0.5 || t < HALF() / 2) setSheet('full');
    else setSheet('half');
  };
  const grab = $('.grab', sheet);
  grab.addEventListener('pointerdown', (e) => { grab.setPointerCapture(e.pointerId); begin(e.clientY); });
  grab.addEventListener('pointermove', (e) => move(e.clientY));
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
  // drag the content down when it is scrolled to the top
  let touchY = null;
  sheetBody.addEventListener('touchstart', (e) => { touchY = sheetBody.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  sheetBody.addEventListener('touchmove', (e) => {
    if (touchY == null) return;
    const y = e.touches[0].clientY;
    if (!dragging && y - touchY > 8 && sheetBody.scrollTop <= 0) begin(touchY);
    if (dragging) { e.preventDefault(); move(y); }
  }, { passive: false });
  sheetBody.addEventListener('touchend', () => { touchY = null; end(); });
})();

function openSheet(content, state = 'half') {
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
    ? `<div class="orig${heb ? ' heb' : ''}" lang="${heb ? 'he' : 'grc'}">${esc(bare(w[0]))}</div><div class="tr">${esc(bare(w[1]))}</div><div class="eng">“${esc(bare(w[2]))}”</div>`
    : `<div class="orig${heb ? ' heb' : ''}">${esc(lex?.lemma || strong || '')}</div><div class="tr">${esc(lex?.translit || '')}</div>`;
  box.append(hero);
  const facts = h('div', 'facts');
  const fact = (k, v) => { const f = h('div', 'fact', `<div class="k">${k}</div><div class="v">${v}</div>`); facts.append(f); return f; };
  if (lex) fact('Dictionary', `<span class="lemma${heb ? ' heb' : ''}">${esc(lex.lemma)}</span> <span class="sub">${esc(lex.translit)}</span><br>${esc(lex.gloss)}`);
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
  b2.onclick = () => { setSheet('closed'); openSearch(strong.replace(/[A-Za-z]$/, '')); };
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
    b.innerHTML = `<div class="o">${esc(w[0])}</div><div class="t">${esc(w[1])}</div><div class="e">${esc(w[2])}</div><div class="s">${esc(w[3])}</div>`;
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
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(`${plainText(verse)} — ${refLabel(book, ch, v)}`); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy failed'; }
  };
  actions.append(copy);
  if (navigator.share) {
    const sh = h('button', 'pill', 'Share');
    sh.onclick = () => navigator.share({ text: `${plainText(verse)} — ${refLabel(book, ch, v)}` }).catch(() => {});
    actions.append(sh);
  }
  box.append(actions);
  box.append(h('div', 'legend', 'Original-language data: STEP Bible (stepbible.org), CC BY 4.0.'));
  openSheet(box);
}

// taps in the reader
pager.addEventListener('click', (e) => {
  const chap = e.target.closest('.chapter');
  if (!chap) return;
  const book = chap.dataset.book, ch = +chap.dataset.ch;
  const verseEl = e.target.closest('.verse');
  document.querySelectorAll('.w.on, .verse.sel').forEach((x) => x.classList.remove('on', 'sel'));
  const wEl = e.target.closest('.w');
  if (wEl && verseEl) {
    wEl.classList.add('on');
    const t = $('.vt', verseEl)._tokens[+wEl.dataset.t];
    showWord(book, ch, +verseEl.dataset.v, t.word ?? -1, t.strongs, t.approx);
    return;
  }
  const nt = e.target.closest('.nt');
  if (nt) {
    const box = h('div');
    box.append(h('div', 'sh-ref', `<span>${esc(refLabel(book, ch, +verseEl.dataset.v))} · Note ${esc(nt._note.k)}</span>`));
    box.append(h('div', 'verse-en', safeInline(nt._note.t)));
    openSheet(box);
    return;
  }
  if (verseEl) {
    verseEl.classList.add('sel');
    showVerse(book, ch, +verseEl.dataset.v);
  }
});

// ---------- Books panel ----------
const booksPanel = $('#books-panel');
let testament = 'NT';
function renderBooks() {
  const list = $('#book-list');
  list.replaceChildren();
  booksPanel.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.t === testament));
  for (const b of getBooks().filter((x) => x.t === testament)) {
    const row = h('div', 'book-row' + (b.id === pos.book ? ' cur open' : ''));
    const btn = h('button', null, `<span>${esc(b.name)}</span><span class="n">${b.chapters}</span>`);
    const grid = h('div', 'chap-grid');
    for (let c = 1; c <= b.chapters; c++) {
      const cb = h('button', b.id === pos.book && c === pos.ch ? 'cur' : '', String(c));
      cb.onclick = () => { closePanel(booksPanel); show(b.id, c); };
      grid.append(cb);
    }
    btn.onclick = () => {
      if (b.chapters === 1) { closePanel(booksPanel); show(b.id, 1); return; }
      const open = !row.classList.contains('open');
      list.querySelectorAll('.book-row.open').forEach((r) => { r.classList.remove('open'); $('.chap-grid', r).style.maxHeight = '0'; });
      if (open) { row.classList.add('open'); grid.style.maxHeight = grid.scrollHeight + 40 + 'px'; setTimeout(() => row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 120); }
    };
    row.append(btn, grid);
    list.append(row);
    if (row.classList.contains('open')) requestAnimationFrame(() => { grid.style.maxHeight = grid.scrollHeight + 40 + 'px'; });
  }
}
booksPanel.querySelectorAll('.seg button').forEach((b) => { b.onclick = () => { testament = b.dataset.t; renderBooks(); $('#book-list').scrollTop = 0; }; });
function openPanel(p) { p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); }
function closePanel(p) { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); }
document.querySelectorAll('.panel .close-btn').forEach((b) => { b.onclick = () => closePanel(b.closest('.panel')); });
function openBooks() {
  testament = getBook(pos.book).t;
  renderBooks();
  openPanel(booksPanel);
  requestAnimationFrame(() => $('.book-row.cur', booksPanel)?.scrollIntoView({ block: 'center' }));
}
$('#btn-books').onclick = openBooks;
$('#title').onclick = openBooks;

// ---------- Search & concordance ----------
const searchPanel = $('#search-panel');
const sInput = $('#search-input');
const sResults = $('#search-results');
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
function openSearch(q) {
  openPanel(searchPanel);
  if (q != null) { sInput.value = q; runSearch(); } else setTimeout(() => sInput.focus(), 300);
}
$('#btn-search').onclick = () => openSearch();
let searchToken = 0;
async function runSearch() {
  const q = sInput.value.trim();
  const token = ++searchToken;
  sResults.replaceChildren();
  if (q.length < 2) return;
  const status = h('div', 's-status', 'Searching…');
  sResults.append(status);
  const data = await loadAll((p) => { status.textContent = `Loading the Bible… ${Math.round(p * 100)}%`; });
  if (token !== searchToken) return;
  const strongM = /^([GHgh])0*(\d{1,5})$/.exec(q);
  const hits = [];
  let re;
  if (strongM) {
    const tag = `[${strongM[1].toUpperCase()}${strongM[2]}]`;
    const lex = await lookupLex(strongM[1].toUpperCase() + strongM[2]);
    if (lex) {
      const card = h('div', 's-lex', `<div class="o${strongM[1].toUpperCase() === 'H' ? ' heb' : ''}">${esc(lex.lemma)}</div><div class="g"><i>${esc(lex.translit)}</i> · ${esc(lex.gloss)} · ${esc(tag.slice(1, -1))}</div>`);
      sResults.prepend(card);
    }
    const kjvData = settings.source === 'kjv' ? data : await loadAll(null, 'kjv');
    const own = new Map(data);
    for (const [bid, t] of kjvData) t.chapters.forEach((vs, ci) => vs.forEach((v, vi) => {
      if (v.includes(tag)) {
        let html;
        const mine = own.get(bid)?.chapters[ci]?.[vi];
        if (settings.source !== 'kjv' && mine) html = safeInline(plainText(mine));
        else html = tokenize(v).map((k) => (k.strongs?.includes(tag.slice(1, -1)) ? `<mark>${safeInline(k.text)}</mark>` : safeInline(k.text))).join('');
        hits.push([bid, ci + 1, vi + 1, html]);
      }
    }));
  } else {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    for (const [bid, t] of data) t.chapters.forEach((vs, ci) => vs.forEach((v, vi) => {
      const p = plainText(v);
      const lp = p.toLowerCase();
      if (terms.every((t) => lp.includes(t))) hits.push([bid, ci + 1, vi + 1, esc(p).replace(re, '<mark>$1</mark>')]);
    }));
  }
  status.textContent = hits.length ? `${hits.length.toLocaleString()} verse${hits.length === 1 ? '' : 's'}` : 'No verses found';
  const frag = document.createDocumentFragment();
  let shown = 0;
  const more = () => {
    const end = Math.min(hits.length, shown + 150);
    for (; shown < end; shown++) {
      const [bid, c, v, html] = hits[shown];
      const b = h('button', 's-hit', `<div class="r">${esc(refLabel(bid, c, v))}</div><div class="x">${html}</div>`);
      b.onclick = () => { closePanel(searchPanel); show(bid, c, v); };
      frag.append(b);
    }
    sResults.append(frag);
  };
  more();
  sResults.onscroll = () => { if (sResults.scrollTop + sResults.clientHeight > sResults.scrollHeight - 600 && shown < hits.length) more(); };
}
let sTimer;
sInput.addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(runSearch, 350); });
sInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { sInput.blur(); runSearch(); } });

// ---------- Settings popover ----------
const pop = $('#settings-pop');
async function renderSettings() {
  const sources = await listSources();
  pop.innerHTML = `
    <div class="set-row"><span>Text size</span><div class="stepper"><button data-fs="-1" style="font-size:15px">A</button><button data-fs="1" style="font-size:22px">A</button></div></div>
    <div class="set-row"><span>Theme</span><div class="swatches">
      ${[['auto', 'linear-gradient(135deg,#fbf8f3 50%,#15130f 50%)'], ['paper', '#fbf8f3'], ['sepia', '#f3e9d7'], ['night', '#15130f']]
        .map(([t, c]) => `<button class="sw${settings.theme === t ? ' on' : ''}" data-theme="${t}" aria-label="${t}" style="background:${c}"></button>`).join('')}
    </div></div>
    <div class="set-row"><span>Spacing</span><div class="stepper"><button data-lh="-1">Tight</button><button data-lh="1">Airy</button></div></div>
    <div class="set-row"><span>Underline tappable words</span><button class="toggle${settings.hints ? ' on' : ''}" data-tog="hints" aria-label="Underline tappable words"></button></div>
    <div class="set-row"><span>Greek/Hebrew under each verse</span><button class="toggle${settings.inline ? ' on' : ''}" data-tog="inline" aria-label="Original under each verse"></button></div>
    <div class="set-row"><span>Text</span><select id="src-select">${sources.map((s) => `<option value="${esc(s.id)}"${s.id === settings.source ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
    <div class="set-row"><button class="link-btn" id="import-btn">Import a text file…</button>${settings.source !== 'kjv' ? '<button class="link-btn" id="remove-src">Remove</button>' : ''}<input type="file" id="import-file" accept=".json,application/json" hidden></div>
    <div class="set-note">Tap any word for its Greek or Hebrew. Tap a verse number or empty space in a verse for the whole interlinear. Swipe sideways to change chapters. Original-language text and lexicons: <a href="https://www.stepbible.org" target="_blank" rel="noopener">STEP Bible</a> (CC BY 4.0). English: King James Version (public domain).</div>`;
  pop.querySelectorAll('[data-fs]').forEach((b) => { b.onclick = () => { settings.fs = Math.max(15, Math.min(30, settings.fs + +b.dataset.fs)); saveSettings(); applySettings(); }; });
  pop.querySelectorAll('[data-lh]').forEach((b) => { b.onclick = () => { settings.lh = Math.max(1.35, Math.min(2.1, +(settings.lh + 0.12 * b.dataset.lh).toFixed(2))); saveSettings(); applySettings(); }; });
  pop.querySelectorAll('[data-theme]').forEach((b) => { b.onclick = () => { settings.theme = b.dataset.theme; saveSettings(); applySettings(); renderSettings(); }; });
  pop.querySelectorAll('[data-tog]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.tog; settings[k] = !settings[k]; saveSettings(); applySettings(); b.classList.toggle('on', settings[k]);
      if (k === 'inline') show(pos.book, pos.ch);
    };
  });
  $('#src-select', pop).onchange = (e) => { settings.source = e.target.value; saveSettings(); show(pos.book, pos.ch); renderSettings(); };
  $('#import-btn', pop).onclick = () => $('#import-file', pop).click();
  $('#import-file', pop).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { const meta = await importSource(f); settings.source = meta.id; saveSettings(); show(pos.book, pos.ch); renderSettings(); }
    catch (err) { alert('Could not import: ' + err.message); }
  };
  const rm = $('#remove-src', pop);
  if (rm) rm.onclick = async () => { await removeSource(settings.source); settings.source = 'kjv'; saveSettings(); show(pos.book, pos.ch); renderSettings(); };
}
$('#btn-settings').onclick = (e) => {
  e.stopPropagation();
  if (pop.classList.contains('on')) { pop.classList.remove('on'); return; }
  renderSettings().then(() => pop.classList.add('on'));
};
document.addEventListener('click', (e) => { if (!pop.contains(e.target) && e.target.id !== 'btn-settings') pop.classList.remove('on'); }, true);

// ---------- Boot ----------
function parseHash() {
  const m = /^#\/([1-3A-Za-z]{3})\/(\d+)(?:\/(\d+))?/.exec(location.hash);
  if (m && getBook(m[1])) return { book: m[1], ch: Math.min(+m[2], getBook(m[1]).chapters), v: m[3] ? +m[3] : null };
  return null;
}
(async function boot() {
  applySettings();
  await loadBooks();
  const sources = await listSources();
  if (!sources.some((s) => s.id === settings.source)) settings.source = 'kjv';
  if (!getBook(pos.book)) pos = { book: 'Jhn', ch: 1 };
  const hp = parseHash();
  await show(hp?.book || pos.book, hp?.ch || pos.ch, hp?.v);
  addEventListener('hashchange', () => { const p = parseHash(); if (p && (p.book !== pos.book || p.ch !== pos.ch)) show(p.book, p.ch, p.v); });
})();
