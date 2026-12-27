// Schedule math checks for adaptive plan pacing. Runs the real plans.js in a browser against the dev server.
//   npx vite --port 5179 &   then   node scripts/test-plan-pacing.mjs [http://localhost:5179]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // the copy installed on the machine

const base = process.argv[2] || 'http://localhost:5179';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(base + '/?test=1');
const out = await page.evaluate(async () => {
  const P = await import('/src/plans.js');
  const D = await import('/src/data.js');
  const U = await import('/src/user.js');
  const S = await import('/src/streak.js');
  await D.loadBooks();
  const read = U.getStore('read'), lsread = U.getStore('lsread');
  const results = [];
  const ok = (name, cond, info) => results.push({ name, pass: !!cond, info: cond ? undefined : info });
  const reset = () => { for (const k of Object.keys(read)) delete read[k]; for (const k of Object.keys(lsread)) delete lsread[k]; };
  const at = (day, h = 12) => new Date(P.dateOf(day).getTime() + h * 3600e3).toISOString();
  const mark = (book, a, b, day) => { for (let c = a; c <= b; c++) read[`${book}.${c}`] = at(day); };
  const chs = (units) => units.filter((u) => u.t === 'c').length;
  const label = (units) => P.runs(units).map(P.runLabel).join(', ');
  let n = 0;
  const plan = (o) => ({ ...P.newPlan(), id: 'test' + ++n, created: at('2027-01-01', 0), start: '2027-01-01', ...o });

  // Mark (16 chapters) in 8 days by a finish date: 2 a day
  const base = { scope: 'custom', books: ['Mrk'], pace: 'days', days: 8, end: '2027-01-08' };
  reset();
  let p = plan(base);
  let s = await P.planStatus(p, '2027-01-01');
  ok('deadline: day 1 is 2 chapters', chs(s.today.units) === 2, label(s.today.units));
  ok('deadline: finish date is Jan 8', s.end === '2027-01-08', s.end);

  // read ahead: days 1-3 (6 chapters) on day 1 -> on day 2, 10 left over 7 days: about 1-2 a day, still Jan 8
  mark('Mrk', 1, 6, '2027-01-01');
  s = await P.planStatus(p, '2027-01-01');
  ok('deadline: reading ahead today keeps today\'s portion', chs(s.today.units) === 2 && s.today.units.every((u) => P.unitDone(p, u)), label(s.today.units));
  s = await P.planStatus(p, '2027-01-02');
  ok('deadline: after reading ahead, today starts at Mark 7', s.today.units[0].ch === 7, label(s.today.units));
  ok('deadline: after reading ahead, portions shrink (1-2 a day)', s.schedule.every((d) => chs(d.units) >= 1 && chs(d.units) <= 2), s.schedule.map((d) => chs(d.units)).join(','));
  ok('deadline: after reading ahead, still ends Jan 8', s.end === '2027-01-08' && s.schedule.length === 7, s.end);
  ok('deadline: shows 1 day ahead (read through day 3, today is day 2)', s.ahead === 1, s.ahead);
  ok('deadline: no empty "nothing scheduled" days', s.schedule.every((d) => d.units.length), '');

  // missed days: nothing read, now Jan 5 -> 16 chapters over 4 days = 4 a day, still Jan 8
  reset();
  s = await P.planStatus(p, '2027-01-05');
  ok('deadline: after missing 4 days, 4 a day', s.schedule.every((d) => chs(d.units) === 4), s.schedule.map((d) => chs(d.units)).join(','));
  ok('deadline: after missing, still ends Jan 8', s.end === '2027-01-08', s.end);
  ok('deadline: after missing, says behind', s.behind === 4, s.behind);
  ok('deadline: no catch-up list (it is folded in)', s.catchUp.length === 0, s.catchUp.length);

  // last day / past the deadline
  s = await P.planStatus(p, '2027-01-08');
  ok('deadline: last day holds everything left', chs(s.today.units) === 16, chs(s.today.units));
  s = await P.planStatus(p, '2027-01-10');
  ok('deadline passed: keeps the usual pace (2 a day), finish moves', chs(s.today.units) === 2 && s.end === '2027-01-17' && s.pastDeadline, `${chs(s.today.units)} ${s.end}`);

  // days off: weekdays only (Mon-Fri). Jan 1 2027 is a Friday.
  reset();
  p = plan({ ...base, week: [1, 2, 3, 4, 5], days: 14, end: '2027-01-14' });
  s = await P.planStatus(p, '2027-01-02'); // Saturday
  ok('days off: no portion on a day off', !s.today, s.today && label(s.today.units));
  ok('days off: next reading day is Monday', s.upcoming[0].date === '2027-01-04', s.upcoming[0].date);
  ok('days off: only weekdays scheduled', s.schedule.every((d) => ![0, 6].includes(P.dateOf(d.date).getDay())), '');
  mark('Mrk', 1, 8, '2027-01-02'); // read half on Saturday
  s = await P.planStatus(p, '2027-01-04');
  ok('days off: 8 left over 9 weekdays left -> 0-1 a day, all from Mark 9', s.schedule.length === 9 && s.schedule.flatMap((d) => d.units)[0].ch === 9, s.schedule.map((d) => chs(d.units)).join(','));

  // per day: 3 chapters a day of Mark (16) -> 6 days
  reset();
  p = plan({ scope: 'custom', books: ['Mrk'], pace: 'perDay', perDay: 3 });
  s = await P.planStatus(p, '2027-01-01');
  ok('per day: 3 chapters today, ends Jan 6', chs(s.today.units) === 3 && s.end === '2027-01-06', `${chs(s.today.units)} ${s.end}`);
  mark('Mrk', 1, 6, '2027-01-01');
  s = await P.planStatus(p, '2027-01-02');
  ok('per day: after reading ahead, still 3 a day from Mark 7', chs(s.today.units) === 3 && s.today.units[0].ch === 7, label(s.today.units));
  ok('per day: after reading ahead, finishes a day sooner', s.end === '2027-01-05', s.end);
  reset();
  s = await P.planStatus(p, '2027-01-04');
  ok('per day: after missing 3 days, still 3 a day', chs(s.today.units) === 3 && s.today.units[0].ch === 1, label(s.today.units));
  ok('per day: after missing, finishes later', s.end === '2027-01-09', s.end);
  p = plan({ scope: 'custom', books: ['Mrk'], pace: 'perDay', perDay: 2.5 });
  s = await P.planStatus(p, '2027-01-01');
  ok('per day 2.5: alternates 3 and 2', s.schedule.slice(0, 4).map((d) => chs(d.units)).join(',') === '3,2,3,2', s.schedule.map((d) => chs(d.units)).join(','));

  // out of order reading and ranges: John 1-3 + Romans 5-8 (books given out of order)
  reset();
  p = plan({ scope: 'custom', books: ['Rom', 'Jhn'], ranges: { Jhn: [[1, 3]], Rom: [[5, 8]] }, pace: 'days', days: 7, end: '2027-01-07' });
  s = await P.planStatus(p, '2027-01-01');
  ok('ranges: John comes before Romans', s.today.units[0].book === 'Jhn' && s.today.units[0].ch === 1, label(s.today.units));
  mark('Rom', 7, 8, '2027-01-01'); // read the end first
  s = await P.planStatus(p, '2027-01-02');
  const flat = s.schedule.flatMap((d) => d.units).map((u) => `${u.book}${u.ch}`).join(' ');
  ok('ranges: reading out of order drops just those chapters', flat === 'Jhn1 Jhn2 Jhn3 Rom5 Rom6', flat);
  ok('ranges: still ends Jan 7', s.end === '2027-01-07', s.end);

  // whole plan read -> finished
  mark('Jhn', 1, 3, '2027-01-02'); mark('Rom', 5, 6, '2027-01-02');
  s = await P.planStatus(p, '2027-01-03');
  ok('end of plan: finished, nothing scheduled', s.finished && !s.today && !s.upcoming.length, JSON.stringify({ f: s.finished }));

  // created-day rule: reading before the plan was made and before its start does not count
  reset();
  p = plan({ ...base, created: at('2027-01-03', 0), start: '2027-01-05', end: '2027-01-12' });
  mark('Mrk', 1, 2, '2027-01-02'); mark('Mrk', 3, 4, '2027-01-04');
  s = await P.planStatus(p, '2027-01-05');
  ok('created rule: reading before made day is not counted, after made day is', s.done === 2 && s.today.units[0].ch === 1, `${s.done} ${label(s.today.units)}`);

  // a plan made before it starts that counts earlier reading begins with the first unread chapters
  reset();
  mark('Mrk', 1, 6, '2026-11-01');
  p = plan({ ...base, countPrior: true, created: at('2026-12-31', 20) });
  s = await P.planStatus(p, '2026-12-31');
  let first = s.schedule.find((x) => x.units.length);
  ok('not started, counts earlier: first reading is Mark 7 on the start day', s.notStarted && first.date === '2027-01-01' && first.units[0].ch === 7 && first.units.every((u) => !P.unitDone(p, u)), `${first?.date} ${label(first?.units || [])}`);
  ok('not started, counts earlier: 10 left over the 8 days, still ends Jan 8', s.end === '2027-01-08' && s.schedule.every((d) => chs(d.units) >= 1 && chs(d.units) <= 2), `${s.end} ${s.schedule.map((d) => chs(d.units)).join(',')}`);
  ok('not started, counts earlier: read chapters are not in the schedule', !s.schedule.some((d) => d.units.some((u) => P.unitDone(p, u))), '');
  let pv = await P.previewPlan(p);
  ok('preview, counts earlier: first reading is Mark 7', pv.first[0]?.ch === 7, label(pv.first));
  // without counting earlier reading, the old reading stays in the plan
  p = plan({ ...base, countPrior: false, created: at('2026-12-31', 20) });
  s = await P.planStatus(p, '2026-12-31');
  ok('not started, earlier reading not counted: starts at Mark 1', s.schedule[0].units[0].ch === 1 && chs(s.schedule[0].units) === 2, label(s.schedule[0].units));
  // per-day plan: the earlier reading makes it finish sooner
  p = plan({ ...base, pace: 'perDay', perDay: 2, countPrior: true, created: at('2026-12-31', 20) });
  s = await P.planStatus(p, '2026-12-31');
  ok('not started, per day, counts earlier: starts at Mark 7, ends Jan 5', s.schedule[0].units[0].ch === 7 && s.end === '2027-01-05', `${label(s.schedule[0].units)} ${s.end}`);
  // once started, it carries on the same way
  s = await P.planStatus({ ...base, ...plan({ ...base, countPrior: true, created: at('2026-12-31', 20) }) }, '2027-01-01');
  ok('started, counts earlier: today starts at Mark 7', s.today.units[0].ch === 7, label(s.today.units));

  // Life-study plan made before it starts: messages already read drop out
  reset();
  lsread['john.1'] = at('2026-10-01'); lsread['john.2'] = at('2026-10-01');
  p = plan({ name: 'LS', ls: 'only', scope: 'custom', books: [], lsBooks: ['john'], split: true, pace: 'by', end: '2027-03-31', countPrior: true, created: at('2026-12-31', 20) });
  s = await P.planStatus(p, '2026-12-31');
  first = s.schedule.find((x) => x.units.length);
  ok('not started, LS counts earlier: starts at message 3', first.units[0].n === 3 && !s.schedule.some((d) => d.units.some((u) => P.unitDone(p, u))), label(first.units));

  // group plans stay fixed
  reset();
  p = plan({ ...base, group: 'ABCD1234', behind: 'fixed' });
  s = await P.planStatus(p, '2027-01-05');
  ok('group plan: fixed schedule with catch-up list', !s.mode && s.catchUp.length === 8 && chs(s.today.units) === 2, `${s.mode} ${s.catchUp.length}`);

  // paired Bible + Life-study, split
  reset();
  p = plan({ scope: 'custom', books: ['Jhn'], ls: 'paired', split: true, pace: 'by', end: '2027-03-31' });
  s = await P.planStatus(p, '2027-01-01');
  const s2 = await P.planStatus(p, '2027-02-15');
  ok('paired: has chapters and Life-study, finish date kept', s.today.units.length && s2.end === '2027-03-31' && s2.schedule.length === 45, `${label(s.today.units)} | ${s2.end} ${s2.schedule.length}`);
  ok('paired: missed 6 weeks -> more per day', s2.todayPace.mins > s.todayPace.mins * 1.4, `${s.todayPace.mins} -> ${s2.todayPace.mins} min`);

  // Life-study only, split, per day 1 message
  reset();
  p = plan({ name: 'LS', ls: 'only', scope: 'custom', books: [], lsBooks: ['john'], split: true, pace: 'perDay', perDay: 1 });
  s = await P.planStatus(p, '2027-01-01');
  const firstDay = s.today.units;
  ok('LS only: day 1 has about one message', firstDay.length >= 1, label(firstDay));
  for (const u of firstDay) { if (u.t === 'm') lsread[`${u.slug}.${u.n}`] = at('2027-01-01'); else { const pr = U.getStore('lsprog'); const k = `${u.slug}.${u.n}`; pr[k] = pr[k] || {}; for (let i = u.s1; i <= u.s2; i++) pr[k][i] = at('2027-01-01'); } }
  s = await P.planStatus(p, '2027-01-02');
  ok('LS only: the next day starts where day 1 ended', label(s.today.units) !== label(firstDay), label(s.today.units));

  // streak uses the re-laid portion (from ADAPT_FROM on)
  reset();
  p = plan({ ...base, start: '2027-01-01', created: at('2027-01-01', 0) });
  P.savePlan; // not saved: streak reads by plan object
  mark('Mrk', 1, 2, '2027-01-01'); mark('Mrk', 3, 4, '2027-01-02'); mark('Mrk', 5, 6, '2027-01-03');
  let st = await S.computePlanStreak(p, '2027-01-03');
  ok('streak: 3 days of portions = 3', st.count === 3, JSON.stringify(st));
  mark('Mrk', 7, 12, '2027-01-04'); // read ahead a lot on Jan 4
  st = await S.computePlanStreak(p, '2027-01-05');
  ok('streak: after reading ahead, the next day still has a (smaller) portion due', st.today === 'due' && st.count === 4, JSON.stringify(st));
  mark('Mrk', 13, 13, '2027-01-05');
  st = await S.computePlanStreak(p, '2027-01-05');
  ok('streak: reading that smaller portion keeps it going', st.today === 'done' && st.count === 5, JSON.stringify(st));
  // missed Jan 6 -> grace; Jan 7 portion larger, read it
  mark('Mrk', 14, 15, '2027-01-07');
  st = await S.computePlanStreak(p, '2027-01-07');
  ok('streak: one missed day forgiven, catching up keeps it', st.count === 6 && st.today === 'done', JSON.stringify(st));
  // before ADAPT_FROM: old fixed portions (read ahead days are neutral)
  reset();
  p = plan({ ...base, start: '2026-12-08', end: '2026-12-15', created: at('2026-12-08', 0) });
  mark('Mrk', 1, 8, '2026-12-08');
  st = await S.computePlanStreak(p, '2026-12-11');
  ok('streak history before the change keeps old fixed rules', st.count === 1 && st.today === 'rest', JSON.stringify(st));
  // Per week: Mark (16 chapters), 5 a week, every day -> 3 full weeks + 1 day of the 4th = 22 reading days
  reset();
  p = plan({ scope: 'custom', books: ['Mrk'], pace: 'perWeek', perWeek: 5 });
  s = await P.planStatus(p, '2027-01-01');
  ok('per week: 5 a week read daily (by verses) finishes Jan 23 (22.4 days of reading)', s.originalEnd === '2027-01-23' && s.daysTotal === 23, `${s.originalEnd} ${s.daysTotal}`);
  let wk = 0;
  for (const d of s.schedule) if (d.date <= '2027-01-07') wk += d.units.reduce((a, u) => a + (u.t === 'c' ? 1 : (u.v2 - u.v1 + 1) / u.of), 0);
  ok('per week: the first 7 days hold 5 chapters', Math.abs(wk - 5) < 0.2 && s.schedule.slice(0, 7).every((d) => d.units.length), wk);
  // weekdays only: 5 a week = 1 per reading day
  p = plan({ scope: 'custom', books: ['Mrk'], pace: 'perWeek', perWeek: 5, week: [1, 2, 3, 4, 5] });
  s = await P.planStatus(p, '2027-01-01');
  ok('per week on weekdays: 1 chapter each reading day, 16 days', s.daysTotal === 16 && s.schedule.filter((d) => d.units.length).every((d) => chs(d.units) === 1), s.daysTotal);
  // read ahead: finishes sooner at the same weekly pace
  mark('Mrk', 1, 5, '2027-01-01');
  s = await P.planStatus(p, '2027-01-04');
  ok('per week: reading a week ahead finishes a week sooner', s.end < s.originalEnd, `${s.end} vs ${s.originalEnd}`);
  // Short plans are read by verses: Philippians (104 verses) by Jan 31, every day, never blank days or whole chapters every few days
  reset();
  const vp = plan({ scope: 'custom', books: ['Php'], pace: 'by', end: '2027-01-31' });
  let vs = await P.planStatus(vp, '2027-01-01');
  const vdays = vs.schedule.filter((d) => d.units.length);
  const vcount = (us) => us.reduce((a, u) => a + (u.t === 'c' ? P.versesIn(u.book, u.ch) : u.v2 - u.v1 + 1), 0);
  ok('Philippians by Jan 31: all 31 days have a reading', vs.schedule.length === 31 && vdays.length === 31, `${vs.schedule.length}/${vdays.length}`);
  ok('Philippians: 3-4 verses a day', vdays.every((d) => vcount(d.units) >= 3 && vcount(d.units) <= 4), vdays.map((d) => vcount(d.units)).join());
  ok('Philippians: covers 104 verses', vdays.reduce((a, d) => a + vcount(d.units), 0) === 104, 0);
  ok('Philippians: ranges look right', label(vdays[0].units) === 'Philippians 1:1–3', vdays.slice(0, 9).map((d) => label(d.units)).join(' | '));
  const v40 = await P.planStatus(plan({ scope: 'custom', books: ['Php'], pace: 'days', days: 40, end: '2027-02-09' }), '2027-01-01');
  ok('chapter-spanning ranges when a day crosses a chapter', v40.schedule.some((d) => /\d+:\d+–\d+:\d+/.test(label(d.units))), v40.schedule.map((d) => label(d.units)).join(' | '));
  // reading ahead re-spreads by verses
  const vv = U.getStore('vprog'); for (const k of Object.keys(vv)) delete vv[k];
  vv['Php.1'] = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i, at('2027-01-01')]));
  vs = await P.planStatus(vp, '2027-01-02');
  const nd = vs.schedule.filter((d) => d.units.length);
  ok('verse plan: partial chapter progress is kept and re-spread', nd.length === 30 && vcount(nd[0].units) >= 3 && label(nd[0].units).startsWith('Philippians 1:9'), label(nd[0].units) + ' / ' + nd.length);
  // 1 a day by chapter count but fewer chapters than days: per-day below 1 chapter
  const pp = plan({ scope: 'custom', books: ['Php'], pace: 'perDay', perDay: 0.25 });
  const ps = await P.planStatus(pp, '2027-01-01');
  ok('per day 1/4 chapter: about 7-8 verses a day', ps.schedule[0] && vcount(ps.schedule[0].units) >= 6 && vcount(ps.schedule[0].units) <= 8, label(ps.schedule[0].units));
  // many chapters still read by whole chapters
  const mp = plan({ scope: 'custom', books: ['Mrk'], pace: 'days', days: 8, end: '2027-01-08' });
  ok('plans with enough chapters stay whole chapters', (await P.planStatus(mp, '2027-01-01')).schedule[0].units.every((u) => u.t === 'c'), 0);
  // chronological order
  {
    const C = await import('/src/chrono.js');
    const cs = C.chronoChapters(D.getBooks());
    const total = D.getBooks().reduce((a, b) => a + b.chapters, 0);
    ok('chrono: every chapter exactly once', cs.length === total && new Set(cs.map((x) => x.join('.'))).size === total, cs.length + '/' + total);
    const at2 = (id, ch) => cs.findIndex((x) => x[0] === id && x[1] === ch);
    ok('chrono: whole books: Job first, Job before Genesis, Psalms after 2 Samuel, Revelation last', cs[0][0] === 'Job' && at2('Job', 42) < at2('Gen', 1) && at2('Psa', 1) > at2('2Sa', 24) && cs[cs.length - 1][0] === 'Rev', 0);
    reset();
    const cp = plan({ scope: 'bible', books: D.getBooks().map((b) => b.id), pace: 'days', days: 365, end: '2027-12-31', order: 'chrono' });
    const cst = await P.planStatus(cp, '2027-01-01');
    ok('chrono: day 1 starts at Job 1', cst.today.units[0].book === 'Job' && cst.today.units[0].ch === 1, label(cst.today.units));
    ok('chrono: 365 days, ends Dec 31', cst.end === '2027-12-31' && cst.schedule.length === 365, cst.end + ' ' + cst.schedule.length);
    const flat = cst.schedule.flatMap((d) => d.units).filter((u) => u.t === 'c');
    ok('chrono: plan covers all chapters in chrono order', flat.length === total && flat.every((u, i) => u.book === cs[i][0] && u.ch === cs[i][1]), flat.length);
    // read ahead (all of Job + Genesis 1-11 on day 1) -> day 2 continues at Genesis 12 and still ends Dec 31
    mark('Job', 1, 42, '2027-01-01'); mark('Gen', 1, 11, '2027-01-01');
    const c2 = await P.planStatus(cp, '2027-01-02');
    ok('chrono: after reading ahead, next is Genesis 12', c2.today.units[0].book === 'Gen' && c2.today.units[0].ch === 12 && c2.end === '2027-12-31', label(c2.today.units) + c2.end);
    reset();
    const sub = plan({ scope: 'custom', books: ['Gen', 'Job', 'Exo'], pace: 'perDay', perDay: 5, order: 'chrono' });
    const ss = await P.planStatus(sub, '2027-01-01');
    ok('chrono: custom books keep chrono order (Job, Gen, Exo)', ss.schedule[0].units[0].book === 'Job' && ss.schedule.flatMap((d) => d.units).map((u) => u.book).filter((b, i, a) => b !== a[i - 1]).join() === 'Job,Gen,Exo', label(ss.schedule[0].units));
  }
  return results;
});
let fail = 0;
for (const r of out) { console.log(`${r.pass ? 'ok  ' : 'FAIL'} ${r.name}${r.pass ? '' : '  -> ' + r.info}`); if (!r.pass) fail++; }
console.log(`\n${out.length - fail}/${out.length} passed`);
await browser.close();
process.exit(fail ? 1 : 0);
