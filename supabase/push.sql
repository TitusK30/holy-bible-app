-- ============================================================================
--  PUSH NOTIFICATIONS (daily reading reminder + streak-at-risk alert)
--  Run this once in Supabase: SQL Editor > New query > paste > Run.
--  Safe to run again. See docs/PUSH-SETUP.md.
-- ============================================================================
create table if not exists public.push_subs (
  id text primary key,                 -- random id made by the phone
  secret text not null,                -- random secret made by the phone (proves it owns the row)
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  tz text not null default 'America/Chicago',
  remind_min int,                      -- daily reminder, minutes after local midnight (null = off)
  risk_on boolean not null default false,
  risk_min int not null default 1230,  -- streak alert time (8:30 PM)
  last_read date,                      -- latest app day with a reading (the app's 3 AM day)
  streak int not null default 0,
  sent_remind date,
  sent_risk date,
  updated_at timestamptz not null default now()
);
alter table public.push_subs enable row level security; -- no policies: only the functions below (and the service role) can touch it

create or replace function public.push_save(
  p_id text, p_secret text, p_endpoint text, p_p256dh text, p_auth text, p_tz text,
  p_remind_min int, p_risk_on boolean, p_last_read date, p_streak int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(p_id, '')) < 8 or length(coalesce(p_secret, '')) < 16 then raise exception 'bad id' using errcode = '22023'; end if;
  insert into push_subs (id, secret, endpoint, p256dh, auth, tz, remind_min, risk_on, last_read, streak)
  values (p_id, p_secret, p_endpoint, p_p256dh, p_auth, coalesce(p_tz, 'America/Chicago'), p_remind_min, p_risk_on, p_last_read, coalesce(p_streak, 0))
  on conflict (id) do update set
    endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz,
    remind_min = excluded.remind_min, risk_on = excluded.risk_on, last_read = excluded.last_read,
    streak = excluded.streak, updated_at = now()
  where push_subs.secret = p_secret;
  if not found and exists (select 1 from push_subs where id = p_id and secret <> p_secret) then
    raise exception 'not yours' using errcode = '42501';
  end if;
end $$;

create or replace function public.push_remove(p_id text, p_secret text)
returns void language sql security definer set search_path = public as $$
  delete from push_subs where id = p_id and secret = p_secret;
$$;

revoke all on function public.push_save(text, text, text, text, text, text, int, boolean, date, int) from public;
revoke all on function public.push_remove(text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.push_save(text, text, text, text, text, text, int, boolean, date, int) to %I', r);
      execute format('grant execute on function public.push_remove(text, text) to %I', r);
    end if;
  end loop;
end $$;
