-- ============================================================================
--  PUSH NOTIFICATIONS, part 3: weekly reminder schedule. Run once in the SQL Editor
--  (after push.sql and push-2.sql). Safe to run again.
-- ============================================================================
alter table public.push_subs add column if not exists remind_days jsonb not null default '[]'::jsonb; -- 7 entries, Sunday first: minutes after midnight or null

drop function if exists public.push_save(text, text, text, text, text, text, int, boolean, date, int, boolean, boolean, text, jsonb, jsonb, int, jsonb, boolean, boolean);
create or replace function public.push_save(
  p_id text, p_secret text, p_endpoint text, p_p256dh text, p_auth text, p_tz text,
  p_remind_min int, p_risk_on boolean, p_last_read date, p_streak int,
  p_votd_on boolean, p_friends_on boolean, p_member_id text, p_watch jsonb, p_votd jsonb,
  p_plan_min int, p_plan_text jsonb, p_nudges_on boolean, p_last_on boolean, p_remind_days jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(p_id, '')) < 8 or length(coalesce(p_secret, '')) < 16 then raise exception 'bad id' using errcode = '22023'; end if;
  insert into push_subs (id, secret, endpoint, p256dh, auth, tz, remind_min, risk_on, last_read, streak, votd_on, friends_on, member_id, watch, votd, plan_min, plan_text, nudges_on, last_on, remind_days)
  values (p_id, p_secret, p_endpoint, p_p256dh, p_auth, coalesce(p_tz, 'America/Chicago'), p_remind_min, p_risk_on, p_last_read, coalesce(p_streak, 0),
          coalesce(p_votd_on, false), coalesce(p_friends_on, false), p_member_id, coalesce(p_watch, '{}'::jsonb), coalesce(p_votd, '{}'::jsonb),
          p_plan_min, coalesce(p_plan_text, '{}'::jsonb), coalesce(p_nudges_on, false), coalesce(p_last_on, false), coalesce(p_remind_days, '[]'::jsonb))
  on conflict (id) do update set
    endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz,
    remind_min = excluded.remind_min, risk_on = excluded.risk_on, last_read = excluded.last_read,
    streak = excluded.streak, votd_on = excluded.votd_on, friends_on = excluded.friends_on,
    member_id = excluded.member_id, watch = excluded.watch, votd = excluded.votd, plan_min = excluded.plan_min,
    plan_text = excluded.plan_text, nudges_on = excluded.nudges_on, last_on = excluded.last_on,
    remind_days = excluded.remind_days, updated_at = now()
  where push_subs.secret = p_secret;
  if not found and exists (select 1 from push_subs where id = p_id and secret <> p_secret) then
    raise exception 'not yours' using errcode = '42501';
  end if;
end $$;

revoke all on function public.push_save(text, text, text, text, text, text, int, boolean, date, int, boolean, boolean, text, jsonb, jsonb, int, jsonb, boolean, boolean, jsonb) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.push_save(text, text, text, text, text, text, int, boolean, date, int, boolean, boolean, text, jsonb, jsonb, int, jsonb, boolean, boolean, jsonb) to %I', r);
    end if;
  end loop;
end $$;
grant usage on schema public to service_role;
grant all on table public.push_subs to service_role;
