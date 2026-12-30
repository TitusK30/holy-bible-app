// The End times page: Daniel, Ezekiel 38 and Revelation in one walk. "Watch" plays it one moving picture at a time; "Read" lays out
// the same steps with nothing moving: verses, explanations and where each line comes from. Both always stand at the same step.
// The Sevens page (the seals, trumpets and bowls together) opens as a window over the walk, from links on the steps in Watch and Read.
import './endtimes.css';
import { CHAPTERS, STEPS, FROM, ASK } from './endtimes-data.js';
import { SCENES } from './endtimes-scenes.js';
import { Stage } from './endtimes-stage.js';
import { partsOf, homeOf } from './endtimes-beasts.js';
import { revStep, GROUPS, SPOTS, SPANS, whoAt, placesAt, spansAt, everyoneAt } from './endtimes-rev.js';
import { sevenOf, rail, sevensPage } from './endtimes-sevens.js';
import { defs, beastArt } from './beastart.js';
import { findBeast, beastTint, beastRows, statueBox, trio, caesars } from './beasts.js';
import { P, $, h, esc, hue, calm, clamp, onTick, poke, seg, swipe, gestures, ICON } from './fx.js';

const KEY = 'storyEnd', MODE = 'storyEndMode', TOPIC = 'storyEndTopic';
const tint = (x) => `--c:${hue(x)};--t:${hue(x, 1, P.dark ? 8 : -9)};--s:${hue(x, P.dark ? 0.2 : 0.13)}`;
const AGAIN = '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.200-5.100M5 4.500V9h4.500"/></svg>';
const PLACE = { prophecies: 'Fulfilled prophecies' };

export function endtimesView(host, ctx) {
  defs(); host.innerHTML = `<div class="et"><div class="et-bar"></div><div class="et-tabs" role="tablist" aria-label="Parts of the story"></div>
    <div class="et-watch"><div class="et-stage"><canvas role="img"></canvas><button class="et-again" aria-label="Play this picture again">${AGAIN}</button></div><div class="et-prog" aria-hidden="true"></div><div class="et-card" aria-live="polite"></div>
    <div class="et-ctl"><button class="et-back" aria-label="Previous step">${ICON.left}</button><button class="et-play"></button><button class="et-next"><span>Next</span>${ICON.right}</button></div></div>
    <div class="et-read panel-body" hidden></div></div>`;
  const root = $('.et', host), tabs = $('.et-tabs', root), watch = $('.et-watch', root), read = $('.et-read', root), sevB = h('div', 'et-sevens panel-body'), pic = $('.et-stage', root), canvas = $('canvas', pic), card = $('.et-card', root), prog = $('.et-prog', root), play = $('.et-play', root), nextB = $('.et-next', root), backB = $('.et-back', root);
  const stage = new Stage(canvas);
  let at = clamp(STEPS.findIndex((s) => s.id === localStorage.getItem(KEY)), 0, STEPS.length - 1), off = null, playing = false, spent = 0, over = null, overTab = 'steps', built = '', readCh = null, stills = [], spy = 0, hold = 0;
  const mode = seg([['watch', 'Watch'], ['read', 'Read']], localStorage.getItem(MODE) === 'read' ? 'read' : 'watch', (v) => { localStorage.setItem(MODE, v); setMode(); }, 'How to follow'), allB = h('button', 'et-all', `${ICON.list}<span>All</span>`);
  $('.et-bar', root).append(mode.el, allB); allB.setAttribute('aria-label', 'Everything at a glance'); allB.onclick = () => openOver('steps');
  const soft = () => (calm() ? 'auto' : 'smooth');

  // ---------- what a step says, and where each line comes from ----------
  const topic = () => ctx.topic?.() || null; // the private study topic, only on a phone that has unlocked it
  function chips(s) { // the pages this step belongs with
    const w = h('div', 'et-links'); if (s.see && PLACE[s.see[0]]) { const [k, id] = s.see, b = h('button', 'et-go', `${esc(PLACE[k])}${ICON.go}`); b.onclick = () => { ctx.closePeek(); ctx.openStory(k, id ? { id } : undefined); }; w.append(b); } return w;
  }
  // a reference written in a sentence (Hosea 3:4, Matthew 24:36) opens the passage when tapped, in Read
  const ref = (t, s) => { try { return ctx.linkRefs(esc(t), s.refs[0]?.book || 'Rev'); } catch { return esc(t); } };
  function lines(s) {
    const w = h('div', 'et-lines');
    for (const l of s.lines) {
      const [name, x] = FROM[l.k], d = h('div', `et-l k-${l.k}`, `<small><i></i>${name}</small><p>${l.k === 'v' ? esc(l.text) : ref(l.text, s)}</p>`); d.style.cssText = tint(x);
      if (l.refs.length || l.notes.length || l.ls.length) {
        const c = h('div', 'et-src'); for (const r of l.refs) { const b = h('button', '', esc(ctx.label(r))); b.onclick = () => ctx.peek([r]); c.append(b); }
        const add = (e) => { for (const b of [...e.children]) c.append(b); }; if (l.notes.length) add(ctx.sheets.deep(l.notes)); for (const n of l.ls) add(ctx.sheets.deep([], n)); d.append(c);
      } w.append(d);
    } return w;
  }
  // the picture of each beast and what every part of it means, at the step where it belongs
  const toBeast = (id) => { ctx.closePeek(); const k = homeOf(id); if (k) jump(STEPS.find((s) => s.id === k).i); };
  function parts(s) {
    if (s.id === 'image') { const w = h('div', 'et-parts', '<p class="et-lead">The king saw a statue. Daniel saw the same empires as beasts. Tap one, or let the stone strike.</p>'); w.append(statueBox(toBeast)); return w; }
    const a = partsOf(s.id); if (!a) return null; const w = h('div', 'et-parts'), notes = [...a.notes]; let ls = a.ls;
    for (const { beast, rows, main } of a.list) {
      const x = findBeast(beast), b = h('div', 'et-part'); b.style.cssText = beastTint(x.hue);
      if (main) { b.append(beast === 'heads' ? caesars() : h('div', 'bx-pic', beastArt(beast)), h('p', 'et-lead', esc(x.line))); if (beast === 'sea') b.append(trio(toBeast)); for (const n of x.notes) if (!notes.includes(n)) notes.push(n); ls ||= x.ls; }
      if (rows.length) b.append(beastRows(rows.map((i) => x.rows[i]), ctx)); w.append(b);
    }
    if (notes.length || ls) w.append(ctx.sheets.deep(notes, ls)); return w;
  }
  // who stands where at this step, the place it happens in, and how long it lasts
  const sheet = (x, kick, extra) => { const e = h('div', 'sy-sheet et-more'); e.style.cssText = tint(x.hue); e.append(h('div', 'peek-kicker', kick), h('div', 'sy-title', esc(x.n)), h('div', 'sy-line', esc(x.line))); if (extra) e.append(extra); e.append(ctx.sheets.deep(x.notes, x.ls), h('div', 'sy-lab', 'Verses'), versesIn(x.refs)); ctx.openPeek(e)?.classList.add('peek-tall'); };
  function groupSheet(g) { const w = h('div', 'et-road'); g.road.forEach((q) => { const b = h('button', q.i === at ? 'on' : q.i < at ? 'done' : '', `<i></i><span>${esc(q.w)}<small>${esc(STEPS[q.i].ch.name)}</small></span>`); b.onclick = () => { ctx.closePeek(); jump(q.i); }; w.append(b); }); sheet(g, 'Their whole road. Tap a step to go there.', w); }
  function placeSheet(x) { const b = h('button', 'et-go', `Go there in the story${ICON.go}`); b.onclick = () => { ctx.closePeek(); jump(x.i); }; sheet(x, 'A place', b); }
  const row = (x, sub, fn) => { const b = h('button', 'et-w', `<i></i><span><b>${esc(x.n)}</b><small>${esc(sub)}</small></span>${ICON.go}`); b.style.cssText = tint(x.hue); b.onclick = fn; return b; };
  function where(s) {
    const who = whoAt(s.i), pl = placesAt(s.i), sp = spansAt(s.i); if (!who.length && !pl.length && !sp.length) return null; const w = h('div', 'et-where');
    if (sp.length) { const l = h('div', 'et-spans'); for (const t of sp) l.append(h('div', '', `<b>${esc(t.len)}</b><span>${esc(t.n)}</span><small>${esc(t.line)}</small>`)); w.append(l); }
    if (who.length) { w.append(h('div', 'et-lab', 'Who is where')); for (const { g, w: t } of who) w.append(row(g, t, () => groupSheet(g))); const b = h('button', 'et-go', `Where is everyone now?${ICON.go}`); b.onclick = () => everyone(s); w.append(b); }
    if (pl.length) { w.append(h('div', 'et-lab', pl.length > 1 ? 'The places' : 'The place')); for (const p of pl) w.append(row(p, p.line, () => placeSheet(p))); } return w;
  }
  function everyone(s) { const e = h('div', 'sy-sheet et-more'); e.style.cssText = tint(s.ch.hue); e.append(h('div', 'peek-kicker', esc(`${s.ch.name} · ${s.t}`)), h('div', 'sy-title', 'Where everyone is now')); const w = h('div', 'et-where'); for (const { g, w: t } of everyoneAt(s.i)) w.append(row(g, t, () => groupSheet(g))); e.append(w); ctx.openPeek(e)?.classList.add('peek-tall'); }
  const seven = (s, watchIt) => { const x = sevenOf(s.id); return x && rail(x, (q) => (watchIt ? (pause(), go(q.i)) : jump(q.i)), openSevens); };
  function own(s) {
    const ts = (topic() || []).filter((t) => t.steps[s.id]?.length); if (!ts.length) return null;
    const w = h('div', 'et-owns');
    for (const t of ts) {
      const list = t.steps[s.id], d = h('details', 'et-own', `<summary><span><b>From your topic</b><small>${esc(t.title)} · ${list.length} ${list.length === 1 ? 'note' : 'notes'}</small></span>${ICON.down}</summary>`), b = h('div', 'th'), key = `${TOPIC}${ts.length > 1 || t.n !== 6 ? t.n : ''}`; d.open = localStorage.getItem(key) !== '0';
      let sec = -1; for (const [i, j] of list) { const q = t.s[i]; if (i !== sec) { sec = i; b.append(h('div', 'et-sec', esc(q.h))); } if (q.b[j]) b.append(ctx.topicBlock(q.b[j])); }
      const go = h('button', 'et-go', `Open the whole topic${ICON.go}`); go.onclick = () => ctx.openTopic(t.n); b.append(go); d.append(b); d.addEventListener('toggle', () => localStorage.setItem(key, d.open ? '1' : '0')); w.append(d);
    }
    return w;
  }
  function versesIn(list, cls = 'et-verse') { const w = h('div', cls); for (const r of list) { const q = h('blockquote', '', `<button>${esc(ctx.label(r))}${ICON.go}</button><div></div>`); $('button', q).onclick = () => ctx.openChapter(r.book, r.c1, r.v1); ctx.passage(r).then((t) => { $('div', q).innerHTML = t; }).catch(() => q.remove()); w.append(q); } return w; }
  function more(s) {
    const e = h('div', 'sy-sheet et-more'); e.style.cssText = tint(s.ch.hue); e.append(h('div', 'peek-kicker', esc(`${s.ch.name} · ${s.when}`)), h('div', 'sy-title', esc(s.t)), h('div', 'sy-line', esc(s.say))); const q = parts(s); if (q) e.append(q); e.append(lines(s)); const wh = where(s); if (wh) e.append(wh); const o = own(s); if (o) e.append(o);
    e.append(h('div', 'sy-lab', 'Every verse for this step')); const w = h('div', 'sy-refs'); for (const r of s.refs) { const b = h('button', 'sy-ref', `<b>${esc(ctx.label(r))}</b><span></span>`); b.onclick = () => ctx.peek([r]); w.append(b); ctx.snippet(r).then((t) => { $('span', b).textContent = t || ''; }); } e.append(w, chips(s));
    ctx.openPeek(e)?.classList.add('peek-tall');
  }

  // ---------- watch ----------
  const need = (s) => 1000 * Math.max(stage.length + 1.4, 2.6 + s.say.split(' ').length * 0.36);
  function face(s) {
    const e = h('div', 'et-face', `<small>${esc(s.when)}</small><b>${esc(s.t)}</b><p>${esc(s.say)}</p><div class="et-row"></div>`), row = $('.et-row', e); e.style.cssText = tint(s.ch.hue);
    const chip = (html, fn, cls) => { const b = h('button', cls || '', html); b.onclick = () => { pause(); fn(); }; row.append(b); }; chip(`${ICON.note}More`, () => more(s), 'et-moreb'); for (const r of s.refs) chip(esc(ctx.label(r)), () => ctx.peek([r])); const sv = seven(s, true); if (sv) { e.classList.add('has7'); e.prepend(sv); } return e;
  }
  function lightTabs() { const c = STEPS[at].ch; root.style.cssText = tint(c.hue); tabBs.forEach((b, i) => { const on = CHAPTERS[i] === c; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: soft() }); }); }
  function paint(dir) {
    const s = STEPS[at], e = face(s); root.style.cssText = tint(s.ch.hue); card.replaceChildren(e); card.scrollTop = 0; canvas.setAttribute('aria-label', `${s.t}. ${s.say}`);
    if (dir && !calm()) e.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,.8,.22,1)' });
    if (prog.dataset.c !== s.ch.id) { prog.dataset.c = s.ch.id; prog.innerHTML = s.ch.steps.map(() => '<i></i>').join(''); } [...prog.children].forEach((b, i) => { const n = s.ch.steps.indexOf(s); b.className = i < n ? 'done' : i === n ? 'on' : ''; });
    lightTabs(); backB.disabled = at === 0; const last = s === s.ch.steps.at(-1), nx = STEPS[at + 1]; $('span', nextB).textContent = !nx ? 'Start again' : last ? `Next: ${nx.ch.name}` : 'Next';
  }
  function go(i, dir = Math.sign(i - at), snap) { at = clamp(i, 0, STEPS.length - 1); spent = 0; localStorage.setItem(KEY, STEPS[at].id); if (mode.value === 'watch') { stage.go(SCENES[STEPS[at].id], snap || calm()); stage.touch(); } paint(dir); poke(); }
  const next = () => (at === STEPS.length - 1 ? go(0, 1) : go(at + 1)), back = () => at && go(at - 1);
  const again = () => { stage.items.clear(); stage.tw = []; stage.go(SCENES[STEPS[at].id], calm()); stage.touch(); spent = 0; poke(); };
  function pause() { if (playing) { playing = false; paintPlay(); } }
  function paintPlay() { play.innerHTML = playing ? ICON.pause : ICON.play; play.setAttribute('aria-label', playing ? 'Pause' : 'Play every step by itself'); play.style.setProperty('--p', 0); }
  nextB.onclick = () => { pause(); next(); }; backB.onclick = () => { pause(); back(); }; play.onclick = () => { playing = !playing; spent = 0; if (playing && at === STEPS.length - 1) go(0, 1); stage.touch(); paintPlay(); poke(); };
  $('.et-again', pic).onclick = () => { pause(); again(); };
  swipe(card, (d) => { pause(); if (d > 0) next(); else back(); });
  let sx = 0; gestures(canvas, { touchAction: 'pan-y', glide: false, down() { stage.touch(); sx = 0; }, pan(dx, dy, x) { if (x !== null) sx += dx; }, end() { if (Math.abs(sx) > 46) { pause(); if (sx < 0) next(); else back(); } sx = 0; }, tap(x, y) {
    pause(); const z = STEPS[at].id === 'hades' && stage.u ? hadesZone(x / stage.u + stage.L, y / stage.u + stage.U) : null, p = z && SPOTS.find((q) => q.id === z);
    if (p) { placeSheet(p); return; } again();
  } });
  // on the Hades picture each place can be tapped for its verses and notes
  const hadesZone = (x, y) => (y > 268 ? 'tart' : y < 52 ? 'hades' : x < 150 ? 'paradise' : x > 250 ? 'torment' : 'chasm');
  // the words keep the height of the longest step, so the picture never jumps
  let wide = 0, high = 0;
  function measure() {
    const w = card.clientWidth; if (!w || watch.hidden) return; root.classList.toggle('small', root.clientHeight < 540); const g = h('div', 'et-card et-ghost'); g.style.width = `${w}px`; root.append(g); let m = 0; for (const s of STEPS) { g.innerHTML = `<div class="et-face${sevenOf(s.id) ? ' has7' : ''}">${sevenOf(s.id) ? '<div class="et-rail"><div class="et-seven"><button><i class="et-md"></i></button></div><button class="et-rcap"><b>x</b></button></div>' : ''}<small>${esc(s.when)}</small><b>${esc(s.t)}</b><p>${esc(s.say)}</p><div class="et-row"><button>x</button></div></div>`; m = Math.max(m, g.offsetHeight); }
    g.remove(); wide = w; high = root.clientHeight; card.style.height = `${Math.min(m, Math.round(root.clientHeight * (root.clientHeight < 540 ? 0.4 : 0.44)))}px`;
  }
  new ResizeObserver(() => { if (card.clientWidth && (card.clientWidth !== wide || root.clientHeight !== high)) measure(); }).observe(root);
  function start() { if (off || mode.value !== 'watch') return; stage.touch(); off = onTick((dt, now) => { if (!off) return false; if (playing) { stage.touch(now); spent += dt; const n = need(STEPS[at]); play.style.setProperty('--p', clamp(spent / n, 0, 1)); if (spent > n) { if (at === STEPS.length - 1) pause(); else next(); } } return stage.tick(dt, now) || playing; }); }
  function stop() { pause(); off?.(); off = null; }

  // ---------- read: the same steps, nothing moves ----------
  const eye = 'IntersectionObserver' in window ? new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { eye.unobserve(e.target); draw(e.target); } }, { root: read, rootMargin: '500px 0px' }) : null;
  function draw(c) { const st = new Stage(c, true); st.go(SCENES[c.dataset.id], true); stills.push(st); requestAnimationFrame(() => { st.st.size(); st.draw(); }); }
  function article(s, i) {
    const e = h('article', 'et-art'); e.dataset.i = s.i; e.style.cssText = tint(s.ch.hue); e.append(h('div', 'et-num', `<i>${i + 1}</i><small>${esc(s.when)}</small>`), h('h3', '', esc(s.t)), h('p', 'et-say', ref(s.say, s))); const sv = seven(s); if (sv) e.append(sv);
    const c = h('canvas', 'et-still'); c.dataset.id = s.id; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `A still picture: ${s.t}`); e.append(c); eye ? eye.observe(c) : draw(c);
    e.append(versesIn(s.key)); const q = parts(s); if (q) e.append(q); e.append(lines(s)); const wh = where(s); if (wh) e.append(wh); const o = own(s); if (o) e.append(o);
    const all = h('div', 'et-src et-allv'); all.append(h('small', '', 'Verses to read')); for (const r of s.refs) { const b = h('button', '', esc(ctx.label(r))); b.onclick = () => ctx.peek([r]); all.append(b); } e.append(all);
    const f = chips(s), w = h('button', 'et-go solid', `${ICON.play}Watch this`); w.onclick = () => { watchStep(s); }; f.prepend(w); e.append(f); return e;
  }
  function fillRead() {
    const c = STEPS[at].ch; readCh = c; for (const s of stills) s.destroy(); stills = []; const i = CHAPTERS.indexOf(c), nx = CHAPTERS[i + 1], kids = [h('header', 'et-head', `<small>${esc(c.r)}</small><h2>${esc(c.full)}</h2>`), ...c.steps.map(article)]; kids[0].style.cssText = tint(c.hue);
    if (i === 0) kids[0].append(keyRow()); const b = h('button', 'et-onward', `<small>${nx ? 'Next part' : 'From the beginning'}</small><b>${esc((nx || CHAPTERS[0]).full)}</b>${ICON.right}`); b.style.cssText = tint((nx || CHAPTERS[0]).hue); b.onclick = () => { at = (nx || CHAPTERS[0]).steps[0].i; localStorage.setItem(KEY, STEPS[at].id); fillRead(); read.scrollTop = 0; lightTabs(); }; kids.push(b, credit()); read.replaceChildren(...kids);
  }
  const keyRow = () => h('div', 'et-key', `<b>Where each line comes from</b>${Object.values(FROM).map(([n, x]) => `<span style="${tint(x)}"><i></i>${n}</span>`).join('')}`);
  const credit = () => h('p', 're-end', 'The meanings follow the Recovery Version footnotes and the Life-studies. History and common views are marked as such. Map: Natural Earth. Shapes by Lorc, Delapouite, Skoll and others, game-icons.net, CC BY 3.0.');
  function toStep() { const e = $(`[data-i="${at}"]`, read); hold = performance.now() + 400; read.scrollTop = !e || STEPS[at] === STEPS[at].ch.steps[0] ? 0 : e.offsetTop - 8; }
  read.addEventListener('click', (v) => { if (v.target.closest('a[data-r]')) { pause(); ctx.refClick(v); } });
  read.addEventListener('scroll', () => { spy ||= requestAnimationFrame(() => { spy = 0; if (performance.now() < hold || read.hidden) return; const y = read.scrollTop + read.clientHeight * 0.35; let n = at; for (const e of read.querySelectorAll('.et-art')) if (e.offsetTop <= y) n = +e.dataset.i; if (read.scrollTop < 40) n = readCh.steps[0].i; if (n !== at) { at = n; localStorage.setItem(KEY, STEPS[at].id); } }); }, { passive: true });
  // ---------- the three sets of seven ----------
  let sevP = null, sevStill = null;
  let sevO = null;
  const setTo = (m) => { mode.set(m); localStorage.setItem(MODE, m); setMode(); }, watchStep = (s) => { closeSevens(); jump(s.i); };
  function openSevens(x) {
    pause(); ctx.closePeek(); closeOver(); if (sevO) { showSevens(x); return; }
    sevO = h('div', 'et-over et-sevO', '<div class="et-obar"><b class="et-otitle">The three sevens</b></div>'); const c = h('button', 'et-x', ICON.close); c.setAttribute('aria-label', 'Close'); c.onclick = closeSevens; $('.et-obar', sevO).append(c); sevO.append(sevB); sevO.style.cssText = tint(STEPS[at].ch.hue); root.append(sevO); sevO.offsetWidth; showSevens(x); requestAnimationFrame(() => sevO?.classList.add('on'));
  }
  function closeSevens() { if (!sevO) return; const e = sevO; sevO = null; sevStill?.destroy(); sevStill = null; e.classList.remove('on'); setTimeout(() => e.remove(), calm() ? 0 : 280); stage.touch(); }
  function showSevens(x) {
    if (x) { at = x.step.i; localStorage.setItem(KEY, x.step.id); } sevStill?.destroy(); sevStill = null; const was = x || sevenOf(STEPS[at].id) || sevP?.cur;
    sevP = sevensPage(sevB, { ctx, tint, watch: watchStep, open: { verses: versesIn, more, soft }, still(c, id) { sevStill?.destroy(); const st = (sevStill = new Stage(c, true)); at = STEPS.find((s) => s.id === id).i; localStorage.setItem(KEY, id); st.go(SCENES[id], true); requestAnimationFrame(() => { st.st.size(); st.draw(); }); } }); sevP.pick(was || sevenOf('seal1')); sevB.scrollTop = 0;
  }
  function setMode(x) {
    const w = mode.value === 'watch'; closeSevens(); watch.hidden = !w; read.hidden = w; mode.set(mode.value);
    if (w) { measure(); prog.dataset.c = ''; stage.st.size(); start(); go(at, 0); } else { stop(); root.style.cssText = tint(STEPS[at].ch.hue); lightTabs(); fillRead(); toStep(); requestAnimationFrame(toStep); }
  }

  // ---------- the tabs, and everything at a glance ----------
  const tabBs = CHAPTERS.map((c) => { const b = h('button', '', `<i></i>${esc(c.name)}`); b.setAttribute('role', 'tab'); b.onclick = () => { pause(); jump(c.steps[0].i); }; return b; });
  tabBs.forEach((b, i) => { if (CHAPTERS[i].era) tabs.append(h('span', 'et-era', esc(CHAPTERS[i].era))); tabs.append(b); });
  function jump(i) { closeOver(); closeSevens(); if (mode.value === 'watch') go(i); else { const c = readCh; at = i; localStorage.setItem(KEY, STEPS[at].id); if (STEPS[at].ch !== c) fillRead(); toStep(); lightTabs(); } }
  function pills(list, on) { const el = h('div', 'et-pills'), bs = list.map(([k, t]) => { const b = h('button', '', t); b.onclick = () => { set(k); on(k); }; el.append(b); return [k, b]; }), set = (v) => bs.forEach(([k, b]) => { b.classList.toggle('on', k === v); b.setAttribute('aria-pressed', k === v); if (k === v) el.scrollTo({ left: b.offsetLeft - 60, behavior: soft() }); }); return { el, set }; }
  function openOver(tab) {
    pause(); overTab = tab || overTab; if (!over) { over = h('div', 'et-over', '<div class="et-obar"></div><div class="et-obody panel-body"></div>'); const s = pills([['steps', 'All steps'], ['who', 'Who'], ['places', 'Places'], ['long', 'How long'], ['ask', 'Questions']], (v) => { overTab = v; fill(); }), x = h('button', 'et-x', ICON.close); x.setAttribute('aria-label', 'Close'); x.onclick = closeOver; $('.et-obar', over).append(s.el, x); over.seg = s; root.append(over); over.offsetWidth; }
    over.seg.set(overTab); fill(); requestAnimationFrame(() => { over?.classList.add('on'); over?.seg.set(overTab); });
  }
  function closeOver() { if (!over) return; const e = over; over = null; e.classList.remove('on'); setTimeout(() => e.remove(), calm() ? 0 : 280); stage.touch(); }
  function fill() {
    const b = $('.et-obody', over); b.scrollTop = 0;
    if (overTab === 'ask') { b.replaceChildren(...ASK.map((x) => { const q = h('button', 'et-q', `<b>${esc(x.q)}</b><span>${esc(x.a)}</span><small>${esc(x.s.t)}${ICON.go}</small>`); q.style.cssText = tint(x.s.ch.hue); q.onclick = () => jump(x.s.i); return q; })); return; }
    if (overTab === 'who') { const w = h('div', 'et-where', '<p class="et-lead">Tap a group to follow its whole road.</p>'); for (const g of GROUPS) w.append(row(g, g.line, () => groupSheet(g))); b.replaceChildren(w); return; }
    if (overTab === 'places') { const w = h('div', 'et-where', '<p class="et-lead">Every place in the story, from the highest to the lowest.</p>'); for (const p of SPOTS.filter((q, k) => SPOTS.findIndex((z) => z.id === q.id) === k)) w.append(row(p, p.line, () => placeSheet(p))); b.replaceChildren(w); return; }
    if (overTab === 'long') { b.replaceChildren(...SPANS.map((t) => { const q = h('button', 'et-long', `<b>${esc(t.len)}</b><span>${esc(t.n)}<small>${esc(t.line)}</small></span>${ICON.go}`); q.style.cssText = tint(STEPS[t.i].ch.hue); q.onclick = () => jump(t.i); return q; })); return; }
    b.replaceChildren(...CHAPTERS.map((c) => { const w = h('section', 'et-list', `<header><b>${esc(c.full)}</b><small>${esc(c.r)}</small></header>`); if (c.era) w.prepend(h('div', 'et-era', esc(c.era))); w.style.cssText = tint(c.hue); c.steps.forEach((s, i) => { const r = h('button', s.i === at ? 'on' : '', `<i>${i + 1}</i><span>${esc(s.t)}</span>`); r.onclick = () => jump(s.i); w.append(r); }); return w; }), credit()); const on = $('.et-list .on', b); if (on) b.scrollTop = on.offsetTop - b.clientHeight / 2;
  }

  window.addEventListener('themes-changed', () => { if (built && mode.value === 'read' && ctx.visible()) { fillRead(); toStep(); } });
  paintPlay();
  return {
    show(opt) { ctx.topicFresh?.(); if (opt?.id) { const i = STEPS.findIndex((s) => s.id === opt.id); if (i >= 0) at = i; closeOver(); } const k = P.bg + P.ink; if (built === k && !opt?.id) { mode.set(mode.value); if (mode.value === 'watch') { start(); stage.touch(); } return; } built = k; setMode(); requestAnimationFrame(() => mode.set(mode.value)); },
    hide: stop, theme() { if (!built) return; built = P.bg + P.ink; wide = 0; setMode(); if (over) fill(); },
    top() { if (over) $('.et-obody', over).scrollTo({ top: 0, behavior: soft() }); else if (sevO) sevB.scrollTo({ top: 0, behavior: soft() }); else if (mode.value !== 'watch') read.scrollTo({ top: 0, behavior: soft() }); else { pause(); go(STEPS[at] === STEPS[at].ch.steps[0] ? 0 : STEPS[at].ch.steps[0].i, -1); } }, destroy() {},
  };
}
// the first step that belongs with a page elsewhere on the Timeline, e.g. ('beasts', 'duel')
export const stepFor = (k, id) => (k === 'revanim' ? revStep(id) : STEPS.find((s) => s.see?.[0] === k && s.see[1] === id));
