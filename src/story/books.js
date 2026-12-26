// All 66 books at once: the pale line is the time a book tells about, the solid bar is when it was written.
// Slide a finger down the chart and the book under it opens up, like a magnifying glass.
import { lines } from './data.js';
import { SPANS, ERAS, TOTAL, toP, fmtYear } from './where.js';
import { P, $, h, esc, hue, seg, clamp, lerp, fit, onTick, poke, calm, roundRect, holdHide } from './fx.js';

export const KINDS = [['law', 'Law', 32], ['story', 'History', 96], ['poem', 'Poetry', 300], ['prophet', 'Prophets', 212], ['gospel', 'Gospels and Acts', 350], ['letter', 'Letters', 150], ['rev', 'Revelation', 46]].map(([id, n, hu]) => ({ id, n, hue: hu }));
// book | kind | who | written from | to | how the date reads | theme in a line
export const BOOKS = lines(`
Gen|law|Moses|-1446|-1406|c. 1446–1406 BC|God creates, man falls, and God calls one family.
Exo|law|Moses|-1446|-1406|c. 1446–1406 BC|God brings His people out and comes to live with them.
Lev|law|Moses|-1446|-1406|c. 1446–1406 BC|How to come near to a holy God and stay near.
Num|law|Moses|-1446|-1406|c. 1446–1406 BC|An army for God, forty years in the wilderness.
Deu|law|Moses|-1407|-1406|c. 1406 BC|Moses says it all again to the children, at the edge of the land.
Jos|story|Joshua|-1406|-1377|c. 1400–1377 BC|Taking the good land and dividing it up.
Jdg|story|Probably Samuel|-1050|-1010|11th century BC|Without a king, everyone does what is right in his own eyes.
Rut|story|Probably Samuel|-1035|-1005|11th century BC|A foreigner finds rest, and a place in the line of Christ.
1Sa|story|Samuel, and Nathan and Gad after him|-1050|-1000|11th century BC, finished later|From the last judge to the first king.
2Sa|story|Nathan and Gad|-1005|-965|c. 1000 BC|David's kingdom, his fall, and God's promise of a Son.
1Ki|story|Not named|-562|-540|After 562 BC|The temple is built, and the kingdom breaks in two.
2Ki|story|Not named|-562|-540|After 562 BC|Two kingdoms go down into captivity, one after the other.
1Ch|story|Probably Ezra|-457|-440|After 457 BC|From Adam to David: God's own line through history.
2Ch|story|Probably Ezra|-457|-440|After 457 BC|The kings of Judah, measured by how they treated God's house.
Ezr|story|Ezra|-457|-440|After 457 BC|The captives come home and build God's house again.
Neh|story|Nehemiah|-433|-425|After 433 BC|The wall goes up, and the people return to the Word.
Est|story|Probably Mordecai|-474|-460|c. 474 BC|God is never named, and He is behind everything.
Job|poem|Probably Job|-2100|-1900|Not known; perhaps the days of Abraham|A good man loses everything and gains God.
Psa|poem|David, Asaph, the sons of Korah and others|-1406|-440|Moses to after the exile|The heart of God's people, singing, crying and praising.
Pro|poem|Solomon and others|-970|-700|c. 970–700 BC|Wisdom for every day.
Ecc|poem|Solomon|-945|-931|c. 935 BC|Everything under the sun is vanity.
Sng|poem|Solomon|-970|-950|c. 960 BC|A love story: Christ and the one who seeks Him.
Isa|prophet|Isaiah|-740|-681|c. 740–681 BC|Jehovah saves, through His Servant.
Jer|prophet|Jeremiah|-627|-580|c. 627–580 BC|Tears over a city that would not listen, and a new covenant.
Lam|prophet|Jeremiah|-586|-580|c. 586 BC|Weeping in the ruins. His compassions are new every morning.
Ezk|prophet|Ezekiel|-593|-571|c. 593–571 BC|The glory leaves, dry bones live, and the glory returns.
Dan|prophet|Daniel|-605|-535|c. 605–535 BC|Heaven rules over every empire.
Hos|prophet|Hosea|-755|-715|c. 755–715 BC|God loves a wife who keeps leaving Him.
Jol|prophet|Joel|-835|-796|Uncertain; perhaps c. 800 BC|Locusts, the day of Jehovah, and the Spirit poured out.
Amo|prophet|Amos|-765|-755|c. 760 BC|Let justice roll down like water.
Oba|prophet|Obadiah|-586|-570|Uncertain; perhaps c. 586 BC|Judgment on Edom, who stood by and watched.
Jon|prophet|Jonah|-780|-760|c. 770 BC|A prophet runs, and a cruel city repents.
Mic|prophet|Micah|-735|-700|c. 735–700 BC|A ruler will come out of little Bethlehem.
Nam|prophet|Nahum|-663|-612|c. 650 BC|Nineveh's time is up.
Hab|prophet|Habakkuk|-609|-603|c. 607 BC|The righteous one will live by his faith.
Zep|prophet|Zephaniah|-640|-622|c. 630 BC|The day of Jehovah is near, and then He sings over His people.
Hag|prophet|Haggai|-520|-519|520 BC|Consider your ways, and build the house.
Zec|prophet|Zechariah|-520|-480|From 520 BC|Your King comes to you, humble, riding on a donkey.
Mal|prophet|Malachi|-440|-430|c. 430 BC|God has loved you. The Sun of righteousness will rise.
Mat|gospel|Matthew|37|60|Between c. AD 37 and the 60s|Christ the King, and His kingdom.
Mrk|gospel|Mark|55|69|c. AD 55–69|Christ the Slave of God, always serving.
Luk|gospel|Luke|58|62|c. AD 60|Christ the perfect Man, who came to save the lost.
Jhn|gospel|John|85|95|c. AD 90|Christ is God, coming to us as life.
Act|gospel|Luke|62|68|c. AD 62–68|The risen Christ spreads, from Jerusalem to Rome.
Rom|letter|Paul|56|60|c. AD 57|The gospel of God, from sinners to sons in one Body.
1Co|letter|Paul|55|59|c. AD 55–59|Christ crucified is the answer to every problem in the church.
2Co|letter|Paul|56|60|c. AD 56–60|A treasure in earthen vessels.
Gal|letter|Paul|49|54|c. AD 49–54|Christ, not the law.
Eph|letter|Paul|60|64|c. AD 60–64|The church, His Body, in God's eternal purpose.
Php|letter|Paul|61|64|c. AD 61–64|To live is Christ. Joy from a prison.
Col|letter|Paul|60|64|c. AD 60–64|Christ is first in everything.
1Th|letter|Paul|50|54|c. AD 50–54|A holy life while we wait for Him.
2Th|letter|Paul|51|54|c. AD 51–54|Stand firm. The day has not come yet.
1Ti|letter|Paul|63|65|c. AD 63–65|God's household, the pillar and base of the truth.
2Ti|letter|Paul|65|67|c. AD 67|Paul's last words: be strong in the grace.
Tit|letter|Paul|63|65|c. AD 63–65|Set things in order in the churches.
Phm|letter|Paul|60|64|c. AD 60–64|A runaway slave comes home as a brother.
Heb|letter|Not named; perhaps Paul|64|69|c. AD 64–69|Jesus is better than everything that went before.
Jas|letter|James, the Lord's brother|45|50|c. AD 45–50|Faith you can see.
1Pe|letter|Peter|62|65|c. AD 62–65|Living hope in the middle of suffering.
2Pe|letter|Peter|64|69|c. AD 64–69|Grow, and do not be led astray.
1Jn|letter|John|90|95|c. AD 90–95|God is light and God is love. Abide in Him.
2Jn|letter|John|90|96|c. AD 90–95|Walk in the truth, and guard the door.
3Jn|letter|John|90|96|c. AD 90–95|Open the door to those who carry the truth.
Jud|letter|Jude, the Lord's brother|65|69|c. AD 65–69|Contend for the faith once for all delivered.
Rev|rev|John|90|96|c. AD 90–96|Jesus Christ unveiled: the Lamb wins, and the city comes down.
`).map(([id, k, who, a, b, when, theme], i) => ({ i, id, k: KINDS.find((q) => q.id === k), who, a: +a, b: +b, when, theme }));

export function booksView(host, ctx) {
  host.innerHTML = '<div class="re-bar"></div><div class="bk-stage"><canvas aria-label="All the books of the Bible by when they were written"></canvas></div><button class="bk-card"><small></small><b></b><span></span></button>';
  const cv = $('canvas', host), card = $('.bk-card', host); let cur = null, order = [], y = [], ty = [], focus = 0, amt = 0, to = 0, fy = 0, dirty = true, down = false;
  const v = fit(cv, () => { dirty = true; }); const T0 = 14, B0 = 24;
  const view = seg([['bible', 'Bible order'], ['date', 'By date written']], localStorage.getItem('storyBooks') === 'date' ? 'date' : 'bible', (x) => { localStorage.setItem('storyBooks', x); sort(); }, 'Order'); $('.re-bar', host).append(view.el);
  function sort(first) { order = view.value === 'date' ? [...BOOKS].sort((a, b) => a.a - b.a || a.b - b.b || a.i - b.i) : BOOKS; order.forEach((b, i) => { ty[b.i] = i; if (first) y[b.i] = i; }); dirty = true; poke(); }
  // position of a row when the glass is over row f
  const place = (r) => { const n = 66, H = v.h - T0 - B0, base = H / n, R = 4.2, big = 30 * P.ts, d = r - focus, bump = (q) => { const u = clamp(q / R, -1, 1); return (u + Math.sin(u * Math.PI) / Math.PI) / 2 * R; }; const extra = (big - base) * amt, whole = bump(1e9) - bump(-1e9), shr = 1 - (extra * whole) / H; const lo = bump(-focus - 0.5); return T0 + ((r + 0.5) * base * shr) + extra * (bump(d) - lo); };
  const size = (r) => place(r + 0.5) - place(r - 0.5);
  const X0 = () => 48, xOf = (yr) => X0() + (toP(yr) / TOTAL) * (v.w - X0() - 12);
  function tell(b) { cur = b; card.children[0].textContent = b ? `${b.k.n} · ${b.when}` : '66 books, about 1,500 years'; card.children[1].textContent = b ? ctx.name(b.id) : 'The whole Bible at once'; card.children[2].textContent = b ? `${b.who}. ${b.theme}` : 'Slide down the chart to open up each book.'; card.style.setProperty('--c', b ? hue(b.k.hue, 1, P.dark ? 8 : -8) : P.accent); }
  card.onclick = () => { if (cur) ctx.sheets.bookOf(cur); };
  const rowAt = (py) => { let b = 0, bd = 1e9; for (let i = 0; i < 66; i++) { const d = Math.abs(place(i) - py); if (d < bd) { bd = d; b = i; } } return b; };
  cv.style.touchAction = 'none'; const move = (e) => { const r = cv.getBoundingClientRect(); fy = clamp(((e.clientY - r.top - T0) / (v.h - T0 - B0)) * 66 - 0.5, 0, 65); const b = order[Math.round(fy)]; if (b !== cur) tell(b); to = 1; dirty = true; poke(); };
  let sy = 0, moved = false; cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), py = e.clientY - r.top, was = cur && amt > 0.8 ? order[rowAt(py)] : null; down = true; moved = false; sy = e.clientY; cv._was = was === cur ? was : null; try { cv.setPointerCapture(e.pointerId); } catch {} if (!cv._was) { move(e); if (amt < 0.05) focus = fy; } });
  cv.addEventListener('pointermove', (e) => { if (!down) return; if (Math.abs(e.clientY - sy) > 4) moved = true; if (moved) { cv._was = null; move(e); } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (down && cv._was && !moved) ctx.sheets.bookOf(cv._was); down = false; });
  function draw() {
    const c = v.ctx, w = v.w, H = v.h; c.clearRect(0, 0, w, H); c.textBaseline = 'middle';
    // eras as faint columns
    ERAS.forEach((e, i) => { const a = X0() + (e.p0 / TOTAL) * (w - X0() - 12), b = X0() + (e.p1 / TOTAL) * (w - X0() - 12); if (i % 2 === 0) { c.fillStyle = P.dark ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.028)'; c.fillRect(a, T0 - 6, b - a, H - T0 - B0 + 12); } });
    c.font = `600 ${10.5 * Math.min(P.ts, 1.15)}px ${P.ui}`; c.fillStyle = P.ink3; c.textAlign = 'center'; for (const [yr, t] of [[-2091, 'Abraham'], [-1446, 'Moses'], [-1003, 'David'], [-586, 'Exile'], [28, 'Christ']]) { const x = xOf(yr); if (t === 'Abraham' && xOf(-1446) - x < c.measureText('AbrahamMoses').width / 2 + 17) continue; c.fillText(t, t === 'Abraham' ? x - 12 : x, H - 9); c.fillRect(x - 0.5, T0 - 4, 1, 3); c.globalAlpha = 0.25; c.fillRect(x - 0.5, T0 - 4, 1, H - T0 - B0 + 6); c.globalAlpha = 1; }
    let pk = null, ps = 0;
    for (const b of BOOKS) {
      const r = y[b.i], py = place(r), sz = Math.max(3, size(r)), hg = clamp(sz * 0.62, 3.2, 17), on = b === cur, dim = cur && !on ? 0.62 : 1; c.globalAlpha = dim;
      const ss = SPANS[b.id]; if (ss && !ss[0][4]?.letter) { const lo = Math.min(...ss.map((q) => q[2])), hi = Math.max(...ss.map((q) => q[3])), a = xOf(lo), z = xOf(hi); if (b.k.id !== 'letter') { roundRect(c, a, py - hg * 0.3, Math.max(3, z - a), hg * 0.6, hg * 0.3); c.fillStyle = hue(b.k.hue, 0.26); c.fill(); } }
      const a = xOf(b.a), z = xOf(b.b), wd = Math.max(8, z - a), x = clamp((a + z) / 2 - wd / 2, X0(), w - wd - 4); roundRect(c, x, py - hg / 2, wd, hg, hg / 2); c.fillStyle = hue(b.k.hue); c.fill();
      const k = clamp((sz - 9) / 14, 0, 1); if (k > 0) { c.globalAlpha = k * dim; c.font = `${on ? 700 : 600} ${lerp(9, 13.5, k) * Math.min(P.ts, 1.2)}px ${P.ui}`; const t = ctx.name(b.id), tw = c.measureText(t).width, left = x > X0() + tw + 14; c.textAlign = left ? 'right' : 'left'; const tx = left ? x - 7 : x + wd + 7; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = P.bg; c.strokeText(t, tx, py); c.fillStyle = P.ink; c.fillText(t, tx, py); }
      c.globalAlpha = 1;
    }
    // names of the groups down the side, or each book's short name if there is room
    if (view.value === 'bible' || true) { c.textAlign = 'center'; for (const g of KINDS) { const L = BOOKS.filter((b) => b.k === g), rs = L.map((b) => y[b.i]).sort((a, b) => a - b); if (view.value === 'date') continue; const a = place(rs[0] - 0.42), z = place(rs[rs.length - 1] + 0.42); roundRect(c, 10, a, 5, Math.max(3, z - a), 2.5); c.fillStyle = hue(g.hue); c.fill(); if (z - a > 26) { c.save(); c.translate(27, (a + z) / 2); c.rotate(-Math.PI / 2); c.font = `600 ${11 * Math.min(P.ts, 1.1)}px ${P.ui}`; c.fillStyle = hue(g.hue, 1, P.dark ? 8 : -10); const t = g.id === 'gospel' ? 'Gospels' : g.n; if (c.measureText(t).width < z - a + 2) c.fillText(t, 0, 0); c.restore(); } } }
  }
  const off = onTick((dt) => {
    if (!host.classList.contains('on') || !ctx.visible() || !v.w) return false; let busy = false; const k = calm() ? 1 : 1 - Math.exp(-dt / 90);
    if (Math.abs(to - amt) > 0.004) { amt = lerp(amt, to, k); busy = dirty = true; } if (Math.abs(fy - focus) > 0.01) { focus = lerp(focus, fy, calm() ? 1 : 1 - Math.exp(-dt / 55)); busy = dirty = true; }
    for (const b of BOOKS) if (Math.abs(ty[b.i] - y[b.i]) > 0.01) { y[b.i] = lerp(y[b.i], ty[b.i], calm() ? 1 : 1 - Math.exp(-dt / 150)); busy = dirty = true; } else y[b.i] = ty[b.i];
    if (dirty) { dirty = false; draw(); } return busy;
  });
  sort(true); tell(null);
  return { show(opt) { v.size(); if (opt?.id) { const b = BOOKS.find((q) => q.id === opt.id); tell(b); fy = focus = ty[b.i]; to = amt = 1; } dirty = true; poke(); requestAnimationFrame(() => view.set(view.value)); }, hide() { holdHide(); }, theme() { tell(cur); dirty = true; poke(); }, destroy() { off(); v.off(); } };
}
