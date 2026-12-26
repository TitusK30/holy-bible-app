// The whole Bible on one winding line: drag, fling, pinch into an era, hold to peek, tap to open.
import { ERAS, SPANS, DEBATED, TOTAL, toP, eraOfP, eraDates, fmtYear, whereIs } from './where.js';
import { EVENTS, PEOPLE, PLACES, PHASES } from './data.js';
import { P, $, h, esc, hue, clamp, lerp, ease, easeOut, fit, gestures, onTick, poke, tween, calm, holdCard, holdHide, roundRect, seg, swipe, ICON } from './fx.js';
import { StoryMap } from './map.js';

for (const e of EVENTS) { e.p = toP(e.y); e.era = eraOfP(e.p); }
for (const ph of PHASES) { ph.p0 = toP(ph.y0); ph.p1 = toP(ph.y1 - 1e-7); }
export const phaseDates = (ph) => { const l = ph.events.filter((e) => e.y > 30.19).length ? ['c. AD 30–33'] : [...new Set([ph.events[0], ph.events[ph.events.length - 1]].map((e) => fmtYear(e.y)))]; return l.length > 1 ? `${l[0]} – ${l[1].replace(/^c\. (AD )?/, l[0].includes('BC') ? 'AD ' : '')}` : l[0]; };
export const eventDate = (e) => (e.d ? e.d.replace(/^-$/, '') : e.era.undated ? '' : e.era.id === 'judges' ? 'Days of the judges' : e.y > 30.19 && e.y < 30.6 ? 'c. AD 30–33' : fmtYear(e.y, !(e.y === -701 || e.y === -63 || e.y === -332 || e.y === 70 || e.y === -164)));

// Books as bars. Chapters that follow the story get their own spot on the line.
const SEC = { Gen: 32, Exo: 32, Lev: 32, Num: 32, Deu: 32, Psa: 300, Pro: 300, Ecc: 300, Sng: 300, Isa: 205, Jer: 205, Lam: 205, Ezk: 205, Dan: 205, Mat: 350, Mrk: 350, Luk: 350, Jhn: 350, Act: 22, Rev: 320 };
const MINOR = new Set('Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal'.split(' ')), HIST = new Set('Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est'.split(' '));
const hueOf = (b) => SEC[b] ?? (MINOR.has(b) ? 175 : HIST.has(b) ? 96 : 235);
const BARS = [];
for (const [book, ss] of Object.entries(SPANS)) {
  let run = null;
  for (const [c1, c2, y0, y1, n] of ss) {
    const p0 = toP(y0), p1 = toP(y1 - 1e-7);
    const cells = n ? Array.from({ length: c2 - c1 + 1 }, (_, i) => [c1 + i, lerp(p0, p1, i / (c2 - c1 + 1)), lerp(p0, p1, (i + 1) / (c2 - c1 + 1))]) : null;
    if (run && cells && p0 - run.p1 < 0.35) { run.p1 = p1; run.cells.push(...cells); } else { run = { book, p0, p1, cells: cells || [] }; BARS.push(run); }
  }
}
// rows: the story books first, then what was written alongside
const ORDER = [...'Gen Exo Lev Num Deu Jos Jdg 1Sa 2Sa 1Ki 2Ki Ezr Est Neh Mat Act Rev'.split(' ')];
const rowsEnd = [];
BARS.sort((a, b) => (ORDER.includes(b.book) - ORDER.includes(a.book)) || a.p0 - b.p0);
for (const b of BARS) { const w = Math.max(b.p1, b.p0 + 0.16); let r = 0; while ((rowsEnd[r] ||= []).some(([x0, x1]) => b.p0 < x1 + 0.012 && w > x0 - 0.012)) r++; rowsEnd[r].push([b.p0, w]); b.row = r; }
const PBARS = PEOPLE.map((x) => ({ ...x, p0: toP(x.a), p1: toP(Math.min(x.b, 99.9)) })); { const e = []; for (const b of PBARS) { let r = 0; while ((e[r] ??= -1) > b.p0 - 0.05) r++; e[r] = Math.max(b.p1, b.p0 + 0.5); b.row = r; } }

// ---------- View ----------
export function riverView(host, ctx) {
  host.innerHTML = `<div class="rv-top"><button class="rv-nav" data-d="-1" aria-label="Earlier">${ICON.left}</button><div class="rv-era"><b></b><small></small></div><button class="rv-nav" data-d="1" aria-label="Later">${ICON.right}</button></div>
    <div class="rv-bar"></div>
    <div class="rv-stage"><canvas class="rv-cv" aria-label="Bible timeline"></canvas></div><div class="rv-list panel-body" hidden></div>
    <button class="rv-card"><span class="rv-mini"><canvas></canvas></span><span class="rv-txt"><small></small><b></b><em></em></span><i class="rv-go">${ICON.right}</i></button>
    <div class="rv-over"><canvas aria-label="The whole story"></canvas></div>`;
  const cv = $('.rv-cv', host), top = $('.rv-top', host), card = $('.rv-card', host), over = $('.rv-over canvas', host);
  const view = seg([['line', 'Line'], ['list', 'List']], localStorage.getItem('storyView') === 'list' ? 'list' : 'line', (v) => setView(v), 'View');
  const lane = seg([['books', 'Books'], ['people', 'People']], localStorage.getItem('storyLane') || 'books', (v) => { S.lane = v; localStorage.setItem('storyLane', v); laneT = 0; dirty = true; poke(); }, 'Bars under the line');
  const tourB = h('button', 'rv-play', ICON.play); tourB.setAttribute('aria-label', 'Play the whole story'); $('.rv-bar', host).append(view.el, lane.el, tourB);
  const listEl = $('.rv-list', host);
  const S = { p: 0, s: 150, lane: localStorage.getItem('storyLane') || 'books' }; // p: story place at the middle; s: pixels per unit
  let dirty = true, focus = null, era = null, fly = null, tour = null, dots = [], held = null, rowsNow = 1, laneT = 1, topGlow = null, seen = false;
  const v = fit(cv, () => { if (!seen) { seen = true; start(); } layout(); dirty = true; }), ov = fit(over, () => { dirty = true; });
  const mini = new StoryMap($('.rv-mini canvas', host), { mini: true, pad: { t: 0, l: 0, r: 0, b: 0 } });
  const minS = () => (v.w * 0.92) / TOTAL, maxS = 1500;
  const X = (p) => (p - S.p) * S.s + v.w / 2, PX = (x) => S.p + (x - v.w / 2) / S.s;
  const geo = () => { const H = v.h, rows = H < 360 ? 3 : 5, rh = clamp((H - 200) / 9.5, 21, 29), used = Math.min(rowsNow, rows), room = H - used * rh, ribbon = clamp(room * 0.52, 88, 260), full = H - rows * rh, two = full / 4.5 >= 40, bars = H - used * rh - 8; return { H, rows, rh, ribbon, gap: Math.min(Math.min(50, full / 4.5) * (two ? clamp(room / full, 1, 1.25) : 1), (bars - ribbon - 30) / (two ? 2.02 : 1)), two, bars }; };
  // only as many rows of bars as this part of the story needs; the line moves up or down to use the space
  function wantRows() { const l = S.lane === 'books' ? BARS : PBARS; let n = 0; for (const b of l) if (X(b.p1) > v.w * 0.08 && X(b.p0) < v.w * 0.92) n = Math.max(n, b.row + 1); return n; }
  const wave = (p) => geo().ribbon + Math.sin(p * 2.5) * clamp(S.s / 11, 3, 15);
  const eraZoom = (e) => clamp((v.w * 0.96) / e.w, minS(), maxS);

  // where labels go depends only on zoom, so dragging never makes them jump
  let laidFor = 0; const L = new Map();
  const mctx = document.createElement('canvas').getContext('2d');
  function layout() {
    if (!v.w) return; laidFor = S.s; const g = geo(), slots = g.two ? [-1, 1, -2, 2] : [-1, 1], used = {}; slots.forEach((k) => { used[k] = []; });
    for (const e of EVENTS.slice().sort((a, b) => a.s - b.s || a.y - b.y)) {
      let st = L.get(e); if (!st) L.set(e, st = { a: 0, off: 0 });
      const f = e.s === 1 ? 14.5 : 13; mctx.font = `${e.s === 1 ? 700 : 600} ${f * P.ts}px ${P.ui}`; if (st.ts !== P.ts + P.ui) { st.ts = P.ts + P.ui; st.lines = split(e.t); st.w = Math.max(...st.lines.map((x) => mctx.measureText(x).width)); }
      const x = e.p * S.s, w = st.w + 14; let slot = 0;
      const okZoom = e.s === 1 ? S.s > 26 : e.s === 2 ? S.s > 58 : S.s > 105;
      if (okZoom) for (const k of [st.slot, ...slots].filter((q) => used[q])) if (!used[k].some(([a, b]) => x - w / 2 < b && x + w / 2 > a) && (Math.abs(k) === 1 || !used[Math.sign(k)].some(([, , c]) => Math.abs(c - x) < 0 ))) { slot = k; break; }
      if (slot) { used[slot].push([x - w / 2, x + w / 2, x]); if (Math.abs(slot) === 2) (used[Math.sign(slot)] || []).push([x - 5, x + 5, x]); st.slot = slot; st.to = 1; } else st.to = 0;
    }
  }
  function split(t) { if (t.length < 17) return [t]; const w = t.split(' '); let a = w[0], i = 1; while (i < w.length && (a + ' ' + w[i]).length <= Math.ceil(t.length / 2) + 2) a += ' ' + w[i++]; return i < w.length ? [a, w.slice(i).join(' ')] : [a]; }

  function draw(dt, now) {
    const c = v.ctx, { w } = v, g = geo(), e = eraOfP(S.p); if (!w) return false;
    let busy = false; const k = 1 - Math.exp(-dt / 100);
    { const n = wantRows(); if (Math.abs(n - rowsNow) > 0.01) { rowsNow = lerp(rowsNow, n, 1 - Math.exp(-dt / 190)); busy = true; } else rowsNow = n; }
    c.clearRect(0, 0, w, g.H);
    // the light of the era you are in, blending into its neighbours
    const col = e.hue; topGlow = topGlow ?? col; let dh = ((col - topGlow + 540) % 360) - 180; if (Math.abs(dh) > 0.5) { topGlow = (topGlow + dh * k * 0.5 + 360) % 360; busy = true; } else topGlow = col;
    c.save(); c.translate(w / 2, g.ribbon); c.scale(1, (g.ribbon - 2) / (w * 0.7)); const gl = c.createRadialGradient(0, 0, 10, 0, 0, w * 0.7); gl.addColorStop(0, hue(topGlow, P.dark ? 0.2 : 0.17)); gl.addColorStop(1, hue(topGlow, 0)); c.fillStyle = gl; c.fillRect(-w, -w, w * 2, w * 2); c.restore();
    // sparks where the story is outside of time: the beginning and the end
    const out = Math.max(1 - Math.abs(S.p - 0.6) / 1.6, 1 - Math.abs(S.p - (TOTAL - 0.6)) / 1.8);
    if (out > 0.02) { for (let i = 0; i < 46; i++) { const sx = ((i * 97.3 - S.p * S.s * (0.12 + (i % 5) * 0.05)) % (w + 20) + w + 20) % (w + 20) - 10, sy = (i * 61.7) % (g.bars - 10) + 4, tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 900 + i * 1.7)); c.globalAlpha = out * tw * (P.dark ? 0.75 : 0.55); c.fillStyle = hue(46, 1, P.dark ? 14 : 4); c.beginPath(); c.arc(sx, sy, 0.8 + (i % 3) * 0.6, 0, 7); c.fill(); } c.globalAlpha = 1; if (!calm()) busy = true; }

    // ribbon
    const x0 = X(0), x1 = X(TOTAL), th = clamp(S.s / 11, 9, 17);
    c.lineCap = 'butt'; c.lineJoin = 'round';
    const run = (a, b) => { c.beginPath(); let first = true; for (let x = a; ; x += 5) { x = Math.min(x, b); const y = wave(PX(x)); if (first) c.moveTo(x, y); else c.lineTo(x, y); first = false; if (x >= b) break; } };
    c.save(); c.shadowColor = P.dark ? 'rgba(0,0,0,.5)' : 'rgba(60,45,30,.18)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.lineCap = 'round'; run(Math.max(-30, x0), Math.min(w + 30, x1)); c.strokeStyle = P.card; c.lineWidth = th + 7; c.stroke(); c.restore();
    for (const q of ERAS) { const a = X(q.p0), b = X(q.p1); if (b < -20 || a > w + 20) continue; run(Math.max(-25, a), Math.min(w + 25, b)); const gr = c.createLinearGradient(a, 0, b, 0), nx = ERAS[q.i + 1] || q; gr.addColorStop(0, hue(q.hue)); gr.addColorStop(0.75, hue(q.hue)); gr.addColorStop(1, hue(lerp(q.hue, q.hue + ((nx.hue - q.hue + 540) % 360) - 180, 0.5))); c.strokeStyle = gr; c.lineWidth = th; c.lineCap = q.i === 0 || q.i === ERAS.length - 1 ? 'round' : 'butt'; c.stroke(); }
    // a light running along it
    if (!calm() && (tour || out > 0.02)) busy = true;

    // era names when zoomed out
    const far = clamp((62 - S.s) / 22, 0, 1);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (far > 0) { c.globalAlpha = far; let lastR = [-1e9, -1e9, -1e9, -1e9]; for (const q of ERAS) { const m = X((q.p0 + q.p1) / 2); if (m < 0 || m > w) continue; c.font = `600 ${12.5 * P.ts}px ${P.ui}`; const t = q.name.replace(/^The /, ''), tw = c.measureText(t).width / 2 + 5, tx = clamp(m, tw, w - tw); const r = lastR.findIndex((z) => tx - tw > z); if (r < 0) continue; lastR[r] = tx + tw; const y = wave((q.p0 + q.p1) / 2) + 32 + r * 21; c.strokeStyle = hue(q.hue, 0.6); c.lineWidth = 1.5; c.beginPath(); c.moveTo(m, wave((q.p0 + q.p1) / 2) + th / 2 + 4); c.lineTo(m, y - 9); c.stroke(); c.fillStyle = P.ink2; c.fillText(t, tx, y); } c.globalAlpha = 1; }

    // events
    let bd = 1e9, bf = null;
    for (const ev of EVENTS) {
      const st = L.get(ev); if (!st) continue; const x = X(ev.p), to = st.to || 0; if (st.a !== to) { st.a = Math.abs(to - st.a) < 0.02 ? to : lerp(st.a, to, k); busy = true; }
      const oy = Math.sign(st.slot || 1) * (g.gap + (Math.abs(st.slot || 1) - 1) * g.gap * 1.02); if (Math.abs(oy - st.off) > 0.3) { st.off = st.a < 0.1 ? oy : lerp(st.off, oy, k); busy = true; } else st.off = oy;
      if (x < -140 || x > w + 140) continue;
      if (to && Math.abs(x - w / 2) < bd) { bd = Math.abs(x - w / 2); bf = ev; }
    }
    if (!bf) for (const ev of EVENTS) { const q = Math.abs(ev.p - S.p); if (ev.s === 1 && q < bd) { bd = q; bf = ev; } }
    if (bf && bf !== focus) setFocus(bf);
    const vis = EVENTS.filter((ev) => { const x = X(ev.p); return x > -140 && x < w + 140 && S.s > 34; });
    for (const ev of vis) { const st = L.get(ev); if (st.a < 0.02) { if (S.s > (ev.ph ? 330 : 60)) { const x = X(ev.p); c.globalAlpha = 0.55; c.fillStyle = P.card; c.beginPath(); c.arc(x, wave(ev.p), 2.2, 0, 7); c.fill(); c.globalAlpha = 1; } } }
    for (const ev of vis) {
      const st = L.get(ev); if (st.a < 0.02) continue; const x = X(ev.p), y = wave(ev.p), on = ev === focus || ev === held, r = (ev.s === 1 ? 7.5 : 5.5) + (on ? 2.5 : 0), ly = y + st.off, up = st.off < 0, ec = hue(ev.era.hue, 1, P.dark ? 8 : -8);
            c.globalAlpha = st.a; c.strokeStyle = hue(ev.era.hue, on ? 0.9 : 0.4); c.lineWidth = on ? 2 : 1.4; const lh = 15.5 * P.ts, hh = (st.lines.length * lh) / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, up ? ly + hh + 1 : ly - hh - 1); c.stroke();
      if (on) { c.globalAlpha = st.a * 0.25; c.fillStyle = ec; c.beginPath(); c.arc(x, y, r + 7, 0, 7); c.fill(); c.globalAlpha = st.a; }
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = P.card; c.fill(); c.beginPath(); c.arc(x, y, r - 2.6, 0, 7); c.fillStyle = ec; c.fill();
      const f = (ev.s === 1 ? 14.5 : 13) * P.ts; c.font = `${ev.s === 1 ? 700 : 600} ${f}px ${P.ui}`; c.lineWidth = 5; c.strokeStyle = P.bg; c.fillStyle = on ? ec : ev.s === 1 ? P.ink : P.ink2;
      st.lines.forEach((t, i) => { const yy = ly + (i - (st.lines.length - 1) / 2) * lh; c.globalAlpha = st.a * 0.7; c.strokeText(t, x, yy); c.globalAlpha = st.a; c.fillText(t, x, yy); });
      c.globalAlpha = 1;
    }
    // you, and your plans
    for (const dt0 of dots) {
      if (dt0.from != null) { dt0.t = Math.min(1, (dt0.t || 0) + dt / 1600); dt0.p = lerp(dt0.from, dt0.to, ease(dt0.t)); if (dt0.t >= 1) dt0.from = null; busy = true; }
      const x = X(dt0.p); if (x < -40 || x > w + 40) continue; const y = wave(dt0.p), pc = dt0.plan ? P.accent : P.ink, t = calm() ? 0 : ((now + (dt0.plan ? 0 : 800)) % 1800) / 1800;
      c.globalAlpha = (1 - t) * 0.5; c.fillStyle = pc; c.beginPath(); c.arc(x, y, 7 + t * 17, 0, 7); c.fill(); c.globalAlpha = 1; if (!calm()) busy = true;
      c.beginPath(); c.arc(x, y, 8.5, 0, 7); c.fillStyle = P.card; c.fill(); c.beginPath(); c.arc(x, y, 5.6, 0, 7); c.fillStyle = pc; c.fill();
      dt0.box = null; if (dt0.plan && far > 0.5) continue;
      c.font = `700 ${11.5 * P.ts}px ${P.ui}`; const tw = c.measureText(dt0.label).width + 16, ty = dt0.plan ? y + 25 : y - 25; dt0.box = [x - tw / 2, ty - 11, x + tw / 2, ty + 11]; roundRect(c, x - tw / 2, ty - 10.5, tw, 21, 10.5); c.fillStyle = pc; c.fill(); c.fillStyle = dt0.plan ? P.on : P.bg; c.fillText(dt0.label, x, ty + 0.5);
    }
    // bars
    laneT = Math.min(1, laneT + dt / 260); if (laneT < 1) busy = true;
    const la = easeOut(laneT); c.save(); c.globalAlpha = la; c.translate(0, (1 - la) * 14);
    c.beginPath(); c.rect(0, g.bars - 4, w, g.rows * g.rh + 20); c.clip();
    if (S.lane === 'books') for (const b of BARS) bar(c, b, g, hueOf(b.book), ctx.short(b.book), true); else for (const b of PBARS) bar(c, b, g, eraOfP(b.p0).hue, b.n, false);
    c.restore();
    overview(now);
    paintTop(e);
    return busy;
  }
  function bar(c, b, g, hx, name, book) {
    if (b.row >= g.rows) return; const w = v.w, a = X(b.p0), z = Math.max(X(b.p1), a + 9); if (z < -4 || a > w + 4) return;
    const y = g.bars + b.row * g.rh, bh = g.rh - 5, cw = b.cells?.length ? ((b.p1 - b.p0) * S.s) / b.cells.length : 0; b.rect = [a, y, z, y + bh];
    const deb = book && DEBATED.has(b.book); roundRect(c, a + 1, y, z - a - 2, bh, 7); c.fillStyle = hue(hx, P.dark ? 0.24 : 0.17); c.fill(); if (deb) { c.setLineDash([4, 4]); c.strokeStyle = hue(hx, 0.8); c.lineWidth = 1.3; c.stroke(); c.setLineDash([]); }
    c.font = `600 ${12 * P.ts}px ${P.ui}`; c.textAlign = 'center';
    const showCells = clamp((cw - 13) / 6, 0, 1);
    if (book && b.cells?.length) for (const [ch, p0, p1] of b.cells) { const x0 = X(p0), x1 = X(p1); if (x1 < 0 || x0 > w) continue; const read = ctx.read(b.book, ch); if (read || showCells > 0) { roundRect(c, x0 + 1.5, y + 1.5, Math.max(1, x1 - x0 - 3), bh - 3, 5); c.fillStyle = hue(hx, read ? 0.85 : 0.14 * showCells); c.fill(); } if (showCells > 0 && x1 - x0 > 14) { c.globalAlpha *= 1; c.fillStyle = read ? P.on : P.ink2; const old = c.globalAlpha; c.globalAlpha = old * clamp(showCells * 2 - 1, 0, 1); c.fillText(ch, (x0 + x1) / 2, y + bh / 2 + 0.5); c.globalAlpha = old; } }
    // the name stays in view while its bar is on screen
    const tw = c.measureText(name).width, vis = [Math.max(a, 0), Math.min(z, w)];
    if (showCells < 1 || !b.cells?.length) { if (vis[1] - vis[0] > tw + 10) { const old = c.globalAlpha; c.globalAlpha = old * (b.cells?.length ? clamp(1 - showCells * 2, 0, 1) : 1); const nx = clamp((a + z) / 2, vis[0] + tw / 2 + 7, vis[1] - tw / 2 - 7); if (book && b.cells?.some(([ch]) => ctx.read(b.book, ch))) { c.lineWidth = 3; c.strokeStyle = P.bg; c.strokeText(name, nx, y + bh / 2 + 0.5); } c.fillStyle = hue(hx, 1, P.dark ? 16 : -14); c.fillText(name, nx, y + bh / 2 + 0.5); c.globalAlpha = old; } } else { const old = c.globalAlpha; c.textAlign = 'left'; const nx = clamp(8, a + 5, z - tw - 6); if (vis[1] - vis[0] > tw + 26) { roundRect(c, nx - 5, y, tw + 11, bh, 7); c.fillStyle = hue(hx, 1, P.dark ? -6 : 0); c.fill(); c.fillStyle = P.on; c.fillText(name, nx, y + bh / 2 + 0.5); } c.globalAlpha = old; }
  }
  function overview(now) {
    const c = ov.ctx, { w, h: ht } = ov; if (!w) return; const pad = 14, sx = (p) => pad + (p / TOTAL) * (w - pad * 2), y = ht / 2; c.clearRect(0, 0, w, ht);
    for (const q of ERAS) { roundRect(c, sx(q.p0) + 1, y - 5, sx(q.p1) - sx(q.p0) - 2, 10, 4); c.fillStyle = hue(q.hue, q === era ? 1 : 0.55); c.fill(); }
    const hw = Math.max(9, ((v.w / S.s / 2) / TOTAL) * (w - pad * 2)), cx = sx(S.p); roundRect(c, clamp(cx - hw, 3, w - 3 - hw * 2), y - 13, Math.min(hw * 2, w - 6), 26, 9); c.strokeStyle = P.ink; c.lineWidth = 2; c.stroke();
    for (const dd of dots) { c.beginPath(); c.arc(sx(dd.p), y, 4.6, 0, 7); c.fillStyle = P.bg; c.fill(); c.beginPath(); c.arc(sx(dd.p), y, 3.2, 0, 7); c.fillStyle = dd.plan ? P.accent : P.ink; c.fill(); }
  }
  function setFocus(ev) {
    focus = ev; card.style.setProperty('--c', hue(ev.era.hue, 1, P.dark ? 8 : -8)); $('small', card).textContent = eventDate(ev) || ev.era.name; $('b', card).textContent = ev.t; $('em', card).textContent = ev.pl || (ev.refs[0] ? ctx.label(ev.refs[0]) : '');
    if (!calm()) $('.rv-txt', card).animate([{ opacity: 0.1, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    const pl = ev.pl && PLACES[ev.pl]; card.classList.toggle('noplace', !pl);
    if (pl) { mini.set({ focus: pl }); clearTimeout(setFocus.t); setFocus.t = setTimeout(() => mini.flyTo({ x: pl.x, y: pl.y, z: pl.lo > 38 || pl.lo < 30 || pl.la > 36 || pl.la < 30 ? 0.8 : 2.4 }, 700), 60); }
  }
  const bound = () => { S.s = clamp(S.s, minS(), maxS); const m = Math.min(TOTAL / 2, (v.w / 2 / S.s) * 0.9) * clamp((44 - S.s) / 18, 0, 1); /* zoomed out, the line fills the screen */ S.p = clamp(S.p, m, TOTAL - m); if (Math.abs(Math.log(S.s / (laidFor || 1))) > 0.012) layout(); dirty = true; };
  function flyTo(p, s = S.s, ms = 700, done) {
    fly?.(); const a = { ...S }, far = Math.abs(p - a.p) * Math.min(a.s, s) / Math.max(1, v.w), dip = calm() ? 0 : clamp((far - 0.8) * 0.16, 0, 0.62); s = clamp(s, minS(), maxS);
    fly = tween(ms * clamp(0.75 + far * 0.25, 0.75, 1.8), (t) => { S.p = lerp(a.p, p, t); S.s = Math.exp(lerp(Math.log(a.s), Math.log(s), t)) * (1 - dip * Math.sin(Math.PI * t)); bound(); }, () => { fly = null; done?.(); });
  }
  const goEra = (e) => flyTo((e.p0 + e.p1) / 2, eraZoom(e), 750);
  const stopAll = () => { fly?.(); fly = null; stopTour(); };
  // The whole story, big moment by big moment
  function stopTour() { if (tour) { clearTimeout(tour.t); tour = null; tourB.innerHTML = ICON.play; } }
  function playTour() {
    if (tour) { stopTour(); fly?.(); fly = null; return; }
    const list = EVENTS.filter((e) => e.s === 1); let i = list.findIndex((e) => e.p > S.p + 0.02); if (i < 0) i = 0; tour = { t: 0 }; tourB.innerHTML = ICON.pause;
    const go = () => { if (!tour) return; const ev = list[i++]; if (!ev) { stopTour(); return; } flyTo(ev.p, clamp(S.s, 120, 230), 1050, () => { if (tour) tour.t = setTimeout(go, 1250); }); }; go();
  }
  const near = (x, y, rad = 30) => {
    let best = null, bd = rad;
    for (const e of EVENTS) { const st = L.get(e); if (!st || st.a < 0.4) continue; const ex = X(e.p), ey = wave(e.p); let d = Math.hypot(ex - x, ey - y); if (Math.abs(x - ex) < st.w / 2 + 6 && Math.abs(y - (ey + st.off)) < 8.5 * st.lines.length + 6) d = Math.min(d, 5); if (d < bd) { bd = d; best = e; } }
    return best;
  };
  const barAt = (x, y) => { const g = geo(); if (y < g.bars - 3) return null; const list = (S.lane === 'books' ? BARS : PBARS).filter((b) => b.row < g.rows && b.rect && X(b.p1) > 0 && X(b.p0) < v.w); return list.find((b) => x >= X(b.p0) - 4 && x <= Math.max(X(b.p1), X(b.p0) + 9) + 4 && y >= g.bars + b.row * g.rh - 2 && y <= g.bars + (b.row + 1) * g.rh - 2); };
  const peekAt = (ev, x) => holdCard($('.rv-stage', host), x, wave(ev.p), { key: ev, title: ev.t, sub: [eventDate(ev), ev.pl].filter(Boolean).join(' · '), color: hue(ev.era.hue), text: () => ev.refs[0] && ctx.snippet(ev.refs[0]) });
  gestures(cv, {
    wheelX: true, down: stopAll,
    pan: (dx) => { const p = S.p; S.p -= dx / S.s; bound(); return S.p !== p || !dx; },
    pinch: (k, x) => { const a = PX(x); S.s = clamp(S.s * k, minS(), maxS); S.p = a - (x - v.w / 2) / S.s; bound(); },
    dbl: (x) => { const e = eraOfP(PX(x)); if (Math.abs(S.s - eraZoom(e)) < 8 && Math.abs(S.p - (e.p0 + e.p1) / 2) < 0.3) flyTo(TOTAL / 2, minS(), 900); else goEra(e); },
    tap: (x, y) => {
      for (const d of dots) if (d.box && x > d.box[0] - 6 && x < d.box[2] + 6 && y > d.box[1] - 8 && y < d.box[3] + 8) { ctx.openChapter(d.book, d.ch); return; }
      const b = barAt(x, y); if (b) { if (S.lane === 'people') { ctx.sheets.person(b); return; } const cell = b.cells.find(([, p0, p1]) => x >= X(p0) && x < X(p1)); if (cell && X(cell[2]) - X(cell[1]) > 17) ctx.openChapter(b.book, cell[0]); else ctx.sheets.book(b.book); return; }
      const ev = near(x, y); if (ev) { flyTo(ev.p, S.s, 420); ctx.sheets.event(ev); return; }
      if (S.s < 50 && Math.abs(y - wave(PX(x))) < 110) goEra(eraOfP(PX(x)));
    },
    hold: (x, y) => { const ev = near(x, y, 60); if (!ev) return false; held = ev; dirty = true; poke(); peekAt(ev, X(ev.p)); },
    holdMove: (x, y) => { const ev = near(x, y, 90); if (ev && ev !== held) { held = ev; dirty = true; poke(); peekAt(ev, X(ev.p)); } },
    holdEnd: () => { held = null; dirty = true; poke(); holdHide(); },
  });
  // drag the small strip at the bottom to travel the whole Bible
  { let on = false; const go = (e) => { const r = over.getBoundingClientRect(); S.p = clamp(((e.clientX - r.left - 14) / (r.width - 28)) * TOTAL, 0, TOTAL); if (isList()) { listTo(S.p); overview(); return; } bound(); poke(); };
    over.style.touchAction = 'none'; over.addEventListener('pointerdown', (e) => { stopAll(); on = true; try { over.setPointerCapture(e.pointerId); } catch {} if (isList()) { go(e); return; } const r = over.getBoundingClientRect(); flyTo(clamp(((e.clientX - r.left - 14) / (r.width - 28)) * TOTAL, 0, TOTAL), S.s, 320); });
    over.addEventListener('pointermove', (e) => { if (on) { fly?.(); fly = null; go(e); } }); for (const n of ['pointerup', 'pointercancel']) over.addEventListener(n, () => { on = false; }); }
  // swipe the era's name to step through the eras
  { let x0 = null; top.style.touchAction = 'pan-y'; top.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); top.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 36) stepEra(e.clientX < x0 ? 1 : -1); x0 = null; }); }
  function stepEra(d) { stopAll(); if (isList()) { listTo((ERAS[clamp(secAt()._e.i + d, 0, ERAS.length - 1)]).p0 + 0.001, true); return; } goEra(ERAS[clamp(eraOfP(S.p).i + d, 0, ERAS.length - 1)]); }
  host.querySelectorAll('.rv-nav').forEach((b) => { b.onclick = () => stepEra(+b.dataset.d); });
  $('.rv-era', host).onclick = () => { stopAll(); if (isList()) return; if (S.s > minS() * 1.4) flyTo(TOTAL / 2, minS(), 900); else goEra(eraOfP(S.p)); };
  tourB.onclick = playTour;
  card.onclick = () => { if (focus) { stopAll(); ctx.sheets.event(focus); } };
  // swipe the card: the next or the previous moment
  function stepEvent(d) { stopAll(); const l = EVENTS.filter((e) => e === focus || L.get(e)?.to), i = l.indexOf(focus), n = l[i + d] || EVENTS[EVENTS.indexOf(focus) + d]; if (n) { setFocus(n); flyTo(n.p, Math.max(S.s, 60), 420); } }
  swipe(card, stepEvent);

  // ---------- the same story as a list ----------
  let built = ''; const openPh = new Set();
  function listRow(ev, date) { const b = h('button', `rl-row s${ev.s}`, `<i></i><span class="rl-d">${esc(date)}</span><span class="rl-t"><b>${esc(ev.t)}</b>${ev.pl && ev.s < 3 ? `<small>${esc(ev.pl)}</small>` : ''}</span>`); b._p = [ev.p, ev.p]; b.onclick = () => { S.p = ev.p; setFocus(ev); ctx.sheets.event(ev); }; return b; }
  // the life of Jesus has far more moments than any other era, so its parts open and close
  function phaseBox(ph) {
    const box = h('div', 'rl-ph'), head = h('button', 'rl-row rl-phh', `<i></i><span class="rl-d">${ph.events.length}<br>events</span><span class="rl-t"><b>${esc(ph.name)}</b><small>${esc(phaseDates(ph))}</small><em>${ph.events.filter((e) => e.s < 3).map((e) => esc(e.t)).join('&nbsp;· ')}</em></span>${ICON.down}`), body = h('div', 'rl-phb', '<div></div>'), inner = body.firstChild;
    let last = ''; for (const ev of ph.events) { const d = eventDate(ev); inner.append(listRow(ev, d === last ? '' : d)); last = d; }
    const set = (on) => { box.classList.toggle('open', on); head.setAttribute('aria-expanded', on); body.inert = !on; }; set(openPh.has(ph.i)); head._p = [ph.p0, ph.p1];
    head.onclick = () => { const on = !box.classList.contains('open'); openPh[on ? 'add' : 'delete'](ph.i); const top = box.offsetTop + box.offsetParent.offsetTop; if (!on && top < listEl.scrollTop) listEl.scrollTop = top; set(on); };
    box.append(head, body); return box;
  }
  function buildList() {
    const key = P.ink + P.bg + P.ts; if (built === key) return; built = key; listEl.replaceChildren();
    for (const e of ERAS) {
      const sec = h('section', 'rl-era'); sec.style.setProperty('--c', hue(e.hue)); sec.style.setProperty('--t', hue(e.hue, 1, P.dark ? 8 : -8)); sec._e = e;
      if (e === PHASES[0].events[0].era) sec.append(...PHASES.map(phaseBox)); else for (const ev of EVENTS.filter((x) => x.era === e)) sec.append(listRow(ev, eventDate(ev).replace('Days of the judges', '')));
      listEl.append(sec);
    }
  }
  const secAt = () => { const t = listEl.scrollTop + 30; return [...listEl.children].filter((x) => x.offsetTop <= t).pop() || listEl.firstChild; };
  const paintTop = (e) => { if (e === era) return; era = e; $('b', top).textContent = e.name; $('small', top).textContent = eraDates(e); if (!calm()) $('.rv-era', top).animate([{ opacity: 0.2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); top.style.setProperty('--c', hue(e.hue, 1, P.dark ? 8 : -8)); };
  let lq = 0; listEl.addEventListener('scroll', () => { lq ||= requestAnimationFrame(() => { lq = 0; const x = secAt(); if (!x || !isList()) return; const k = clamp((listEl.scrollTop + 30 - x.offsetTop) / x.offsetHeight, 0, 1); S.p = lerp(x._e.p0, x._e.p1 - 0.001, k); paintTop(x._e); overview(); }); }, { passive: true });
  const isList = () => view.value === 'list';
  function listTo(p, smooth) { const e = eraOfP(p), x = [...listEl.children].find((q) => q._e === e); if (!x) return; const away = (q) => Math.max(q._p[0] - p, p - q._p[1], 0), row = [...x.querySelectorAll('.rl-row')].filter((q) => !q.closest('[inert]') && !q.closest('.rl-ph.open > .rl-phh')).reduce((a, q) => (!a || away(q) < away(a) ? q : a), null); listEl.scrollTo({ top: smooth ? x.offsetTop - 4 : row ? row.getBoundingClientRect().top - listEl.getBoundingClientRect().top + listEl.scrollTop - 90 : x.offsetTop, behavior: smooth && !calm() ? 'smooth' : 'auto' }); }
  function setView(v) { stopAll(); localStorage.setItem('storyView', v); const l = v === 'list'; host.classList.toggle('list', l); $('.rv-stage', host).hidden = card.hidden = lane.el.hidden = tourB.hidden = l; listEl.hidden = !l; const p = S.p; if (l) { buildList(); listTo(p); overview(); } else { v0(); S.p = p; bound(); draw.b = true; poke(); } }
  const v0 = () => { v.size(); ov.size(); };

  function start() { // opens at the chapter you are reading, zooming in from the whole story
    const w = whereIs(ctx.pos().book, ctx.pos().ch); S.p = TOTAL / 2; S.s = minS(); layout();
    const e = w?.era || ERAS[0]; const to = pending ?? { p: w ? w.p : (e.p0 + e.p1) / 2, s: clamp(eraZoom(e) * 1.15, 90, 260) }; pending = null; setTimeout(() => flyTo(to.p, to.s, 1300), 260);
  }
  let pending = null;
  async function refreshDots() {
    const cur = ctx.pos(), w = whereIs(cur.book, cur.ch), list = [];
    if (w) list.push({ p: w.p, to: w.p, label: `${ctx.short(cur.book)} ${cur.ch}`, book: cur.book, ch: cur.ch });
    let old = {}; try { old = JSON.parse(localStorage.getItem('storyPlanDots') || '{}'); } catch {}
    const nw = {};
    for (const d of await ctx.planSpots().catch(() => [])) { const q = whereIs(d.book, d.ch); if (!q) continue; nw[d.id] = q.p; const from = old[d.id]; list.push({ plan: true, p: from ?? q.p, from: from != null && Math.abs(from - q.p) > 0.01 ? from : null, to: q.p, label: d.name, book: d.book, ch: d.ch }); }
    localStorage.setItem('storyPlanDots', JSON.stringify(nw)); dots = list; dirty = true; poke();
  }
  const off = onTick((dt, now) => { if (!cv.isConnected || !host.classList.contains('on') || !ctx.visible() || isList()) return false; const b = dirty || draw.b; dirty = false; if (b) draw.b = draw(dt, now); return draw.b || dirty; });
  return {
    show() { setView(view.value); v.size(); ov.size(); mini.v.size(); refreshDots(); dirty = true; draw.b = true; poke(); }, hide() { stopTour(); holdHide(); },
    theme() { if (isList()) { const t = listEl.scrollTop; buildList(); listEl.scrollTop = t; } layout(); mini.dirty = true; era = null; if (focus) { const f = focus; focus = null; setFocus(f); } dirty = true; draw.b = true; poke(); },
    goTo(p, s = 200) { if (isList()) { view.set('line'); setView('line'); } if (!seen || !v.w) { pending = { p, s }; return; } stopAll(); flyTo(p, s, 1100); }, S, flyTo, refreshDots, destroy() { off(); mini.destroy(); v.off(); ov.off(); },
  };
}
