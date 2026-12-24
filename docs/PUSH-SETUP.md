# Push notifications setup (one time, ~10 minutes)

The app side is deployed. These steps switch on the server side (the same Supabase project Together uses).

1. **Database.** Supabase > SQL Editor > New query > paste `supabase/push.sql` > Run.
2. **Function.** Install the Supabase CLI, then from this repo:
   ```
   supabase login
   supabase link --project-ref xnljwcfcnyuashisshnq
   supabase secrets set VAPID_PUBLIC_KEY=<public> VAPID_PRIVATE_KEY=<private> VAPID_SUBJECT=mailto:you@example.com CRON_SECRET=<any long random text>
   supabase functions deploy send-push --no-verify-jwt
   ```
   (The VAPID public key is also in `src/notify.js`; it must match. The private key is kept out of the repo.)
3. **Schedule** (SQL Editor; enable the pg_cron and pg_net extensions first under Database > Extensions):
   ```sql
   select cron.schedule('send-push', '*/10 * * * *', $$
     select net.http_post(
       url := 'https://xnljwcfcnyuashisshnq.supabase.co/functions/v1/send-push',
       headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json'));
   $$);
   ```
4. **On the iPhone:** open the Home Screen app, Settings > Notifications, turn on the reminder (iOS asks permission), pick a time.

Notes: reminders skip a day once you have read; the streak alert fires at 8:30 PM local if you have a streak and haven't read. The day starts at 3 AM, as everywhere else in the app.
