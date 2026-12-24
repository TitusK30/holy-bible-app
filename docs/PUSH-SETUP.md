# Push notifications setup (one time, all on the Supabase website, no installs)

Project: https://supabase.com/dashboard/project/xnljwcfcnyuashisshnq

1. **Database.** Open the [SQL Editor](https://supabase.com/dashboard/project/xnljwcfcnyuashisshnq/sql/new), paste the contents of `supabase/push.sql` (in this repo), tap Run.
2. **Secrets.** Open [Edge Function Secrets](https://supabase.com/dashboard/project/xnljwcfcnyuashisshnq/functions/secrets) and add: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:` plus your email), `CRON_SECRET` (any long random text). The public key is in `src/notify.js`. The private key is kept out of the repo.
3. **Function.** [Edge Functions](https://supabase.com/dashboard/project/xnljwcfcnyuashisshnq/functions) > Deploy a new function > Via Editor. Name it `send-push`, paste `supabase/functions/send-push/index.ts`, Deploy. Then open the function's Details and turn OFF "Verify JWT" (the function checks CRON_SECRET itself).
4. **Schedule.** In the SQL Editor run:
```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('send-push', '*/10 * * * *', $$
  select net.http_post(
    url := 'https://xnljwcfcnyuashisshnq.supabase.co/functions/v1/send-push',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json'));
$$);
```
5. On the iPhone, open the Home Screen app > Settings > Notifications and turn it on.
