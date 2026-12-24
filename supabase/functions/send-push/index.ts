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

Deno.serve(async (req) => {
  if (req.headers.get('authorization') !== `Bearer ${Deno.env.get('CRON_SECRET')}`) return new Response('no', { status: 401 });
  const { data: subs, error } = await db.from('push_subs').select('*').gt('updated_at', new Date(Date.now() - 60 * 864e5).toISOString());
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0, gone = 0;
  for (const s of subs || []) {
    const now = local(s.tz || 'America/Chicago');
    const read = s.last_read === now.day;
    const jobs: Array<[string, string, string, string]> = []; // [kind, column, title, body]
    if (s.remind_min != null && !read && s.sent_remind !== now.day && now.min >= s.remind_min && now.min < s.remind_min + WINDOW)
      jobs.push(['remind', 'sent_remind', 'Time to read', s.streak > 0 ? `Keep your ${s.streak}-day streak going. Open the Word today.` : 'Take a few quiet minutes in the Word today.']);
    if (s.risk_on && !read && s.streak > 0 && s.last_read && s.last_read >= addDays(now.day, -2) && s.sent_risk !== now.day && now.min >= s.risk_min && now.min < s.risk_min + WINDOW)
      jobs.push(['risk', 'sent_risk', 'Your streak is at risk', `You haven’t read today yet. Keep your ${s.streak}-day streak alive.`]);
    for (const [kind, col, title, body] of jobs) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body, tag: kind, url: './' }), { TTL: 3 * 3600 });
        await db.from('push_subs').update({ [col]: now.day }).eq('id', s.id);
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
