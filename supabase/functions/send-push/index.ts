// Sends the daily reading reminder and the streak-at-risk alert. Called every 10 minutes by pg_cron
// (see docs/PUSH-SETUP.md). Deploy with:  supabase functions deploy send-push --no-verify-jwt
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:you@example.com), CRON_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const DAY_START = 3; // the app's day begins at 3 AM local time (src/plans.js)
const WINDOW = 240;  // minutes after the chosen time during which a late run may still send

webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') || 'mailto:admin@example.com', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

// Local clock in a time zone: { day: app day 'YYYY-MM-DD' (3 AM rule), min: minutes since local midnight }
function local(tz: string, now = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(now)) p[x.type] = x.value;
  const hour = +p.hour, min = hour * 60 + +p.minute;
  const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  if (hour < DAY_START) d.setUTCDate(d.getUTCDate() - 1);
  return { day: d.toISOString().slice(0, 10), min };
}
const addDays = (s: string, n: number) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, apikey', 'access-control-allow-methods': 'POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // The app's "Send a test notification" button: proves itself with the phone's own id + secret, gets the real result back.
  let body: { test?: { id?: string; secret?: string } } = {};
  try { body = await req.clone().json(); } catch { /* the cron call has no body */ }
  if (body?.test) {
    const { data: s } = await db.from('push_subs').select('*').eq('id', body.test.id || '').maybeSingle();
    if (!s) return json({ ok: false, step: 'lookup', message: 'The server has no record of this phone yet. Reopen the app and flip Notifications off and on.' });
    if (s.secret !== body.test.secret) return json({ ok: false, step: 'lookup', message: 'Secret mismatch.' });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: 'Test notification', body: 'If you can read this, notifications work.', tag: 'test', url: './' }), { TTL: 600 });
      return json({ ok: true, tz: s.tz, remind_min: s.remind_min, plan_min: s.plan_min, votd_on: s.votd_on, nudges_on: s.nudges_on, friends_on: s.friends_on, last_read: s.last_read, watch: s.watch });
    } catch (e) {
      const x = e as { statusCode?: number; body?: string; message?: string };
      return json({ ok: false, step: 'send', status: x.statusCode, message: x.message, body: x.body });
    }
  }
  if (req.headers.get('authorization') !== `Bearer ${Deno.env.get('CRON_SECRET')}`) return new Response('no', { status: 401 });
  const { data: subs, error } = await db.from('push_subs').select('*').gt('updated_at', new Date(Date.now() - 60 * 864e5).toISOString());
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0, gone = 0;
  for (const s of subs || []) {
    const now = local(s.tz || 'America/Chicago');
    const read = s.last_read === now.day;
    // [kind, column to stamp (or ''), title, body, extra keys to remember as seen]
    const jobs: Array<[string, string, string, string, string[]]> = [];
    // weekly schedule: remind_days[weekday of the app day, 0 = Sunday] = minutes after local midnight (older rows: remind_min every day)
    const wd = new Date(now.day + 'T00:00:00Z').getUTCDay();
    const days: Array<number | null> = Array.isArray(s.remind_days) && s.remind_days.length === 7 ? s.remind_days : Array(7).fill(s.remind_min);
    const at = days[wd];
    const planToday = s.plan_text?.[now.day];
    if (at != null && !read && s.sent_remind !== now.day && now.min >= at && now.min < at + WINDOW)
      jobs.push(['remind', 'sent_remind', 'Time to read', planToday ? `Today: ${planToday}. Tap to open.` : s.streak > 0 ? `Keep your ${s.streak}-day streak going. Tap to open.` : 'Take a few quiet minutes in the Word. Tap to open.', []]);
    if (s.risk_on && !read && s.streak > 0 && s.last_read && s.last_read >= addDays(now.day, -2) && s.sent_risk !== now.day && now.min >= s.risk_min && now.min < s.risk_min + WINDOW)
      jobs.push(['risk', 'sent_risk', 'Your streak is at risk', `You haven’t read today yet. Keep your ${s.streak}-day streak alive.`, []]);
    const vd = s.votd?.[now.day];
    if (s.votd_on && s.sent_votd !== now.day && now.min >= 180 && now.min < 180 + WINDOW)
      jobs.push(['votd', 'sent_votd', vd ? `Verse of the day · ${vd.r}` : 'Verse of the day', vd ? `${vd.t} Tap to open.` : 'Tap to open today’s verse.', []]);

    // Others: reads and nudges since the last run (remembered per app day in seen_keys)
    let seen: string[] = s.seen_day === now.day ? s.seen_keys || [] : [];
    const w = s.watch || {};
    if (s.member_id && now.min >= 180) {
      if (s.nudges_on) {
        const fresh: Array<[string, string]> = []; // [key, name]
        const nd = async (table: string, memTable: string, codes: string[]) => {
          if (!codes?.length) return;
          const { data } = await db.from(table).select('code, from_member').in('code', codes).eq('to_member', s.member_id).eq('day', now.day);
          for (const n of data || []) {
            const key = `n:${n.code}:${n.from_member}`;
            if (seen.includes(key)) continue;
            const { data: m } = await db.from(memTable).select('name').eq('code', n.code).eq('id', n.from_member).maybeSingle();
            fresh.push([key, m?.name || 'Someone']);
          }
        };
        await nd('together_nudges', 'together_members', w.g);
        await nd('together_friend_nudges', 'together_friend_members', w.f);
        for (const [key, name] of fresh) jobs.push(['nudge', '', `${name} nudged you`, 'Tap to open and read together.', [key]]);
        // congratulations (table from supabase/cheer.sql; skipped quietly until it exists)
        const cheered: Array<[string, string]> = [];
        for (const [scope, memTable, codes] of [['group', 'together_members', w.g], ['friend', 'together_friend_members', w.f]] as Array<[string, string, string[]]>) {
          if (!codes?.length) continue;
          const { data } = await db.from('together_cheers').select('code, from_id').eq('scope', scope).in('code', codes).eq('to_id', s.member_id).eq('day', now.day);
          for (const n of data || []) {
            const key = `c:${n.code}:${n.from_id}`;
            if (seen.includes(key)) continue;
            const { data: m } = await db.from(memTable).select('name').eq('code', n.code).eq('id', n.from_id).maybeSingle();
            cheered.push([key, m?.name || 'Someone']);
          }
        }
        for (const [key, name] of cheered) jobs.push(['nudge', '', `${name} congratulated you`, 'Well done on reading today. Tap to open.', [key]]);
      }
      if (s.last_on && !read) {
        // everyone else in a group or circle has read today, and I haven't
        const lastIn: string[] = [];
        if (w.c?.length) {
          const { data } = await db.from('together_circle_members').select('code, id, name, days').in('code', w.c);
          const by: Record<string, typeof data> = {};
          for (const m of data || []) (by[m.code] ||= []).push(m);
          for (const [code, ms] of Object.entries(by)) {
            const others = (ms || []).filter((m) => m.id !== s.member_id);
            if (others.length && others.every((m) => Array.isArray(m.days) && m.days.includes(now.day))) lastIn.push(`l:${code}`);
          }
        }
        if (w.g?.length) {
          const { data: ms } = await db.from('together_members').select('code, id').in('code', w.g);
          const { data: mk } = await db.from('together_marks').select('code, member').in('code', w.g).eq('day', now.day);
          const done = new Set((mk || []).map((x) => `${x.code}|${x.member}`));
          const by: Record<string, string[]> = {};
          for (const m of ms || []) (by[m.code] ||= []).push(m.id);
          for (const [code, ids] of Object.entries(by)) {
            const others = ids.filter((id) => id !== s.member_id);
            if (others.length && others.every((id) => done.has(`${code}|${id}`))) lastIn.push(`l:${code}`);
          }
        }
        const fresh = lastIn.filter((k) => !seen.includes(k));
        if (fresh.length) jobs.push(['last', '', 'You’re the last one', 'Everyone in your group has read today. Tap to open and join them.', fresh]);
      }
      if (s.friends_on) {
        const names = new Map<string, string>(); // key -> name
        const add = (code: string, id: string, name: string) => { const k = `r:${code}:${id}`; if (id !== s.member_id && !seen.includes(k)) names.set(k, name); };
        for (const [table, codes] of [['together_friend_members', w.f], ['together_circle_members', w.c]] as Array<[string, string[]]>) {
          if (!codes?.length) continue;
          const { data } = await db.from(table).select('code, id, name, days').in('code', codes);
          for (const m of data || []) if (Array.isArray(m.days) && m.days.includes(now.day)) add(m.code, m.id, m.name);
        }
        if (w.g?.length) {
          const { data } = await db.from('together_marks').select('code, member').in('code', w.g).eq('day', now.day);
          const ids = [...new Set((data || []).map((x) => `${x.code}|${x.member}`))];
          for (const k of ids) {
            const [code, id] = k.split('|');
            const { data: m } = await db.from('together_members').select('name').eq('code', code).eq('id', id).maybeSingle();
            add(code, id, m?.name || 'Someone');
          }
        }
        if (names.size) {
          const list = [...new Set(names.values())];
          const who = list.length === 1 ? list[0] : list.length === 2 ? `${list[0]} and ${list[1]}` : `${list[0]}, ${list[1]} and ${list.length - 2} more`;
          jobs.push(['others', '', `${who} read today`, 'Tap to open the app.', [...names.keys()]]);
        }
      }
    }
    for (const [kind, col, title, body, keys] of jobs) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body, tag: kind === 'nudge' || kind === 'others' ? kind + title : kind, url: './' }), { TTL: 3 * 3600 });
        const upd: Record<string, unknown> = {};
        if (col) upd[col] = now.day;
        if (keys.length) { seen = [...seen, ...keys]; upd.seen_day = now.day; upd.seen_keys = seen; }
        if (Object.keys(upd).length) await db.from('push_subs').update(upd).eq('id', s.id);
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) { await db.from('push_subs').delete().eq('id', s.id); gone++; break; }
        console.error('push failed', code, (e as Error).message);
      }
    }
  }
  return Response.json({ checked: subs?.length || 0, sent, gone });
});
