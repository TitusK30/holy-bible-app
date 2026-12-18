-- =============================================================================
--  Holy Bible app · "Together" reading groups · Supabase setup
--  Paste ALL of this into Supabase > SQL Editor > New query, then press Run.
--  It is safe to run again (it only adds what is missing and refreshes the functions).
--
--  Privacy design:
--  * The invite code is the only key to a group. The tables are closed to the public
--    (row level security on, no policies); the app can only call the functions below,
--    and every function needs the group's code. Anyone holding a code can see that
--    group's names, colors, streaks and which readings were done on which day.
--  * Each phone also keeps a private member secret, so nobody else in a group can
--    change your marks or your name.
--  * Stored per person: a display name, a color, a streak number, and for the group's
--    plan, item keys like "Jhn.3" or "ls:john.3" with the day they were read.
--    No notes, highlights, prayers, emails, accounts, or Bible/Life-study text.
-- =============================================================================

create table if not exists public.together_groups (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  name        text not null check (char_length(name) between 1 and 60),
  plan        jsonb not null check (jsonb_typeof(plan) = 'object' and pg_column_size(plan) <= 16000),
  created_at  timestamptz not null default now()
);

create table if not exists public.together_members (
  code        text not null references public.together_groups(code) on delete cascade,
  id          text not null check (id ~ '^[a-z0-9]{6,32}$'),
  secret      text not null check (char_length(secret) between 16 and 64),
  name        text not null check (char_length(name) between 1 and 30),
  color       text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  streak      int  not null default 0 check (streak between 0 and 100000),
  streak_day  date,
  joined_at   timestamptz not null default now(),
  seen_at     timestamptz not null default now(),
  primary key (code, id)
);

create table if not exists public.together_marks (
  code    text not null,
  member  text not null,
  item    text not null check (char_length(item) between 1 and 64),
  day     date not null,
  primary key (code, member, item),
  foreign key (code, member) references public.together_members(code, id) on delete cascade
);

create table if not exists public.together_nudges (
  code         text not null,
  from_member  text not null,
  to_member    text not null,
  day          date not null,
  primary key (code, from_member, to_member, day),
  foreign key (code, from_member) references public.together_members(code, id) on delete cascade,
  foreign key (code, to_member)   references public.together_members(code, id) on delete cascade
);

-- Closed to direct access: row level security with no policies, and no table rights.
alter table public.together_groups  enable row level security;
alter table public.together_members enable row level security;
alter table public.together_marks   enable row level security;
alter table public.together_nudges  enable row level security;
revoke all on public.together_groups, public.together_members, public.together_marks, public.together_nudges from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.together_groups, public.together_members, public.together_marks, public.together_nudges from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on public.together_groups, public.together_members, public.together_marks, public.together_nudges from authenticated;
  end if;
end $$;

-- ---------- internal helpers (not callable from the app) ----------
create or replace function public.together_auth(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_members where code = p_code and id = p_member and secret = p_secret) then
    raise exception 'not a member of this group' using errcode = '42501';
  end if;
end $$;

-- ---------- what the app calls ----------

-- Everything about one group (never the member secrets)
create or replace function public.together_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'group', jsonb_build_object('code', g.code, 'name', g.name, 'plan', g.plan, 'created', g.created_at),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'streak', m.streak,
                                          'streakDay', m.streak_day, 'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_members m where m.code = g.code), '[]'::jsonb),
    'marks', coalesce((
      select jsonb_object_agg(x.member, x.items) from (
        select member, jsonb_object_agg(item, day) as items from together_marks where code = g.code group by member
      ) x), '{}'::jsonb),
    'nudges', coalesce((
      select jsonb_agg(jsonb_build_object('from', n.from_member, 'to', n.to_member, 'day', n.day))
      from together_nudges n where n.code = g.code and n.day >= current_date - 7), '[]'::jsonb)
  )
  from together_groups g where g.code = p_code;
$$;

-- Start a group with its first member
create or replace function public.together_create(p_code text, p_name text, p_plan jsonb, p_member text, p_secret text, p_member_name text, p_color text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into together_groups (code, name, plan) values (p_code, p_name, p_plan);  -- a used code fails with 23505
  insert into together_members (code, id, secret, name, color) values (p_code, p_member, p_secret, p_member_name, p_color);
  return together_get(p_code);
end $$;

-- Change the group's plan (any member): the layout settings every member's copy follows
create or replace function public.together_update_plan(p_code text, p_member text, p_secret text, p_plan jsonb, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform together_auth(p_code, p_member, p_secret);
  update together_groups set plan = p_plan, name = coalesce(nullif(left(p_name, 60), ''), name) where code = p_code;
  return together_get(p_code);
end $$;

-- Join a group, or update your name, color and streak in it. Returns null when there is no such group.
create or replace function public.together_join(p_code text, p_member text, p_secret text, p_name text, p_color text, p_streak int default 0, p_streak_day date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old_secret text;
begin
  if not exists (select 1 from together_groups where code = p_code) then return null; end if;
  select secret into old_secret from together_members where code = p_code and id = p_member;
  if found then
    if old_secret <> p_secret then raise exception 'not a member of this group' using errcode = '42501'; end if;
    update together_members set name = p_name, color = p_color, streak = greatest(0, least(p_streak, 100000)),
      streak_day = p_streak_day, seen_at = now() where code = p_code and id = p_member;
  else
    if (select count(*) from together_members where code = p_code) >= 50 then
      raise exception 'This group is full.' using errcode = '54000';
    end if;
    insert into together_members (code, id, secret, name, color, streak, streak_day)
      values (p_code, p_member, p_secret, p_name, p_color, greatest(0, least(p_streak, 100000)), p_streak_day);
  end if;
  return together_get(p_code);
end $$;

-- Mark readings done (p_set = {"Jhn.3": "2027-01-05", ...}) or not done (p_unset = ["Jhn.3", ...])
create or replace function public.together_mark(p_code text, p_member text, p_secret text, p_set jsonb default '{}'::jsonb, p_unset text[] default '{}')
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_auth(p_code, p_member, p_secret);
  if jsonb_typeof(p_set) <> 'object' then raise exception 'bad marks'; end if;
  if (select count(*) from jsonb_object_keys(p_set)) > 5000 or coalesce(array_length(p_unset, 1), 0) > 20000 then
    raise exception 'too many marks at once' using errcode = '54000';
  end if;
  insert into together_marks (code, member, item, day)
    select p_code, p_member, key, value::date from jsonb_each_text(p_set)
    on conflict (code, member, item) do update set day = excluded.day;
  delete from together_marks where code = p_code and member = p_member and item = any(p_unset);
  if (select count(*) from together_marks where code = p_code and member = p_member) > 30000 then
    raise exception 'too many marks' using errcode = '54000';
  end if;
  update together_members set seen_at = now() where code = p_code and id = p_member;
end $$;

-- A quiet nudge (at most one per person per day; only seen on the Together page)
create or replace function public.together_nudge(p_code text, p_member text, p_secret text, p_to text, p_day date)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_auth(p_code, p_member, p_secret);
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad day'; end if;
  if not exists (select 1 from together_members where code = p_code and id = p_to) then raise exception 'not a member of this group'; end if;
  insert into together_nudges (code, from_member, to_member, day) values (p_code, p_member, p_to, p_day) on conflict do nothing;
  delete from together_nudges where code = p_code and day < current_date - 30;
end $$;

-- Leave a group (the last one out removes the group)
create or replace function public.together_leave(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_auth(p_code, p_member, p_secret);
  delete from together_members where code = p_code and id = p_member;
  if not exists (select 1 from together_members where code = p_code) then
    delete from together_groups where code = p_code;
  end if;
end $$;

-- Only these functions may be called with the public (anon) key.
revoke all on function public.together_auth(text, text, text) from public;
revoke all on function public.together_get(text) from public;
revoke all on function public.together_create(text, text, jsonb, text, text, text, text) from public;
revoke all on function public.together_join(text, text, text, text, text, int, date) from public;
revoke all on function public.together_mark(text, text, text, jsonb, text[]) from public;
revoke all on function public.together_nudge(text, text, text, text, date) from public;
revoke all on function public.together_leave(text, text, text) from public;
revoke all on function public.together_update_plan(text, text, text, jsonb, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant usage on schema public to %I', r);
      execute format('revoke all on function public.together_auth(text, text, text) from %I', r);
      execute format('grant execute on function public.together_get(text) to %I', r);
      execute format('grant execute on function public.together_create(text, text, jsonb, text, text, text, text) to %I', r);
      execute format('grant execute on function public.together_join(text, text, text, text, text, int, date) to %I', r);
      execute format('grant execute on function public.together_mark(text, text, text, jsonb, text[]) to %I', r);
      execute format('grant execute on function public.together_nudge(text, text, text, text, date) to %I', r);
      execute format('grant execute on function public.together_leave(text, text, text) to %I', r);
      execute format('grant execute on function public.together_update_plan(text, text, text, jsonb, text) to %I', r);
    end if;
  end loop;
end $$;

-- Live updates use Supabase Realtime "broadcast" pings (on by default in every project); no setup needed here.
-- Done. Copy the Project URL and the anon public key into src/together-config.js.


-- =============================================================================
--  FRIENDS (added later; safe to run again)
--  Two people become friends through an invite link. Stored per person: a display name,
--  a color, the list of days they read (dates only), and for plans they marked public to
--  friends: the plan's name, percent done and whether today's reading is done.
--  Never notes, highlights, prayers, or any Bible or Life-study text.
-- =============================================================================
create table if not exists public.together_friends (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  created_at  timestamptz not null default now()
);
create table if not exists public.together_friend_members (
  code      text not null references public.together_friends(code) on delete cascade,
  id        text not null check (id ~ '^[a-z0-9]{6,32}$'),
  secret    text not null check (char_length(secret) between 16 and 64),
  name      text not null check (char_length(name) between 1 and 30),
  color     text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  days      jsonb not null default '[]'::jsonb check (jsonb_typeof(days) = 'array' and pg_column_size(days) <= 20000),
  plans     jsonb not null default '[]'::jsonb check (jsonb_typeof(plans) = 'array' and pg_column_size(plans) <= 12000),
  joined_at timestamptz not null default now(),
  seen_at   timestamptz not null default now(),
  primary key (code, id)
);
create table if not exists public.together_friend_nudges (
  code         text not null,
  from_member  text not null,
  to_member    text not null,
  day          date not null,
  primary key (code, from_member, to_member, day),
  foreign key (code, from_member) references public.together_friend_members(code, id) on delete cascade,
  foreign key (code, to_member)   references public.together_friend_members(code, id) on delete cascade
);
alter table public.together_friends        enable row level security;
alter table public.together_friend_members enable row level security;
alter table public.together_friend_nudges  enable row level security;
revoke all on public.together_friends, public.together_friend_members, public.together_friend_nudges from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.together_friends, public.together_friend_members, public.together_friend_nudges from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on public.together_friends, public.together_friend_members, public.together_friend_nudges from authenticated;
  end if;
end $$;

create or replace function public.together_friend_auth(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_friend_members where code = p_code and id = p_member and secret = p_secret) then
    raise exception 'not a friend here' using errcode = '42501';
  end if;
end $$;

create or replace function public.together_friend_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', f.code, 'created', f.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'days', m.days,
                                          'plans', m.plans, 'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_friend_members m where m.code = f.code), '[]'::jsonb),
    'nudges', coalesce((
      select jsonb_agg(jsonb_build_object('from', n.from_member, 'to', n.to_member, 'day', n.day))
      from together_friend_nudges n where n.code = f.code and n.day >= current_date - 7), '[]'::jsonb))
  from together_friends f where f.code = p_code;
$$;

create or replace function public.together_friend_create(p_code text, p_member text, p_secret text, p_name text, p_color text, p_days jsonb default '[]'::jsonb, p_plans jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into together_friends (code) values (p_code);  -- a used code fails with 23505
  insert into together_friend_members (code, id, secret, name, color, days, plans) values (p_code, p_member, p_secret, p_name, p_color, p_days, p_plans);
  return together_friend_get(p_code);
end $$;

-- Join (two people at most), or update your own name, color, days and public plans. Null when there is no such link.
create or replace function public.together_friend_sync(p_code text, p_member text, p_secret text, p_name text, p_color text, p_days jsonb default '[]'::jsonb, p_plans jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old_secret text;
begin
  if not exists (select 1 from together_friends where code = p_code) then return null; end if;
  select secret into old_secret from together_friend_members where code = p_code and id = p_member;
  if found then
    if old_secret <> p_secret then raise exception 'not a friend here' using errcode = '42501'; end if;
    update together_friend_members set name = p_name, color = p_color, days = p_days, plans = p_plans, seen_at = now()
      where code = p_code and id = p_member;
  else
    if (select count(*) from together_friend_members where code = p_code) >= 2 then
      raise exception 'This invite was already used.' using errcode = '54000';
    end if;
    insert into together_friend_members (code, id, secret, name, color, days, plans) values (p_code, p_member, p_secret, p_name, p_color, p_days, p_plans);
  end if;
  return together_friend_get(p_code);
end $$;

create or replace function public.together_friend_nudge(p_code text, p_member text, p_secret text, p_to text, p_day date)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_friend_auth(p_code, p_member, p_secret);
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad day'; end if;
  if not exists (select 1 from together_friend_members where code = p_code and id = p_to) then raise exception 'not a friend here'; end if;
  insert into together_friend_nudges (code, from_member, to_member, day) values (p_code, p_member, p_to, p_day) on conflict do nothing;
  delete from together_friend_nudges where code = p_code and day < current_date - 30;
end $$;

create or replace function public.together_friend_leave(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_friend_auth(p_code, p_member, p_secret);
  delete from together_friend_members where code = p_code and id = p_member;
  if not exists (select 1 from together_friend_members where code = p_code) then
    delete from together_friends where code = p_code;
  end if;
end $$;

revoke all on function public.together_friend_auth(text, text, text) from public;
revoke all on function public.together_friend_get(text) from public;
revoke all on function public.together_friend_create(text, text, text, text, text, jsonb, jsonb) from public;
revoke all on function public.together_friend_sync(text, text, text, text, text, jsonb, jsonb) from public;
revoke all on function public.together_friend_nudge(text, text, text, text, date) from public;
revoke all on function public.together_friend_leave(text, text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on function public.together_friend_auth(text, text, text) from %I', r);
      execute format('grant execute on function public.together_friend_get(text) to %I', r);
      execute format('grant execute on function public.together_friend_create(text, text, text, text, text, jsonb, jsonb) to %I', r);
      execute format('grant execute on function public.together_friend_sync(text, text, text, text, text, jsonb, jsonb) to %I', r);
      execute format('grant execute on function public.together_friend_nudge(text, text, text, text, date) to %I', r);
      execute format('grant execute on function public.together_friend_leave(text, text, text) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  FRIEND READING DETAILS (added later; safe to run again)
--  Each person may choose to share which Bible chapters and Life-study messages they read on which
--  days (book / chapter / message names only, never notes, highlights, prayers or text). Null = not shared.
-- =============================================================================
alter table public.together_friend_members add column if not exists reads jsonb;
alter table public.together_friend_members drop constraint if exists together_friend_reads_ck;
alter table public.together_friend_members add constraint together_friend_reads_ck
  check (reads is null or (jsonb_typeof(reads) = 'object' and pg_column_size(reads) <= 60000));

create or replace function public.together_friend_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', f.code, 'created', f.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'days', m.days,
                                          'plans', m.plans, 'reads', m.reads, 'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_friend_members m where m.code = f.code), '[]'::jsonb),
    'nudges', coalesce((
      select jsonb_agg(jsonb_build_object('from', n.from_member, 'to', n.to_member, 'day', n.day))
      from together_friend_nudges n where n.code = f.code and n.day >= current_date - 7), '[]'::jsonb))
  from together_friends f where f.code = p_code;
$$;

create or replace function public.together_friend_reads(p_code text, p_member text, p_secret text, p_reads jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_friend_auth(p_code, p_member, p_secret);
  update together_friend_members set reads = p_reads, seen_at = now() where code = p_code and id = p_member;
end $$;

revoke all on function public.together_friend_reads(text, text, text, jsonb) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_friend_reads(text, text, text, jsonb) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  STREAK CIRCLES (added later; safe to run again)
--  Two or more people opt in to one shared streak, whatever plans each one follows. Stored per person:
--  a display name, a color, the dates they read (dates only) and, only if they choose, which chapters and
--  messages they read each day (names only). Never notes, highlights, prayers or text.
-- =============================================================================
create table if not exists public.together_circles (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  created_at  timestamptz not null default now()
);
create table if not exists public.together_circle_members (
  code      text not null references public.together_circles(code) on delete cascade,
  id        text not null check (id ~ '^[a-z0-9]{6,32}$'),
  secret    text not null check (char_length(secret) between 16 and 64),
  name      text not null check (char_length(name) between 1 and 30),
  color     text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  days      jsonb not null default '[]'::jsonb check (jsonb_typeof(days) = 'array' and pg_column_size(days) <= 20000),
  reads     jsonb check (reads is null or (jsonb_typeof(reads) = 'object' and pg_column_size(reads) <= 60000)),
  joined_at timestamptz not null default now(),
  seen_at   timestamptz not null default now(),
  primary key (code, id)
);
alter table public.together_circles        enable row level security;
alter table public.together_circle_members enable row level security;
revoke all on public.together_circles, public.together_circle_members from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on public.together_circles, public.together_circle_members from %I', r);
    end if;
  end loop;
end $$;

create or replace function public.together_circle_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', c.code, 'created', c.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'days', m.days,
                                          'reads', m.reads, 'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_circle_members m where m.code = c.code), '[]'::jsonb))
  from together_circles c where c.code = p_code;
$$;

-- Makes the circle (when p_create) or joins / updates my own entry. Returns null when the circle doesn't exist.
create or replace function public.together_circle_sync(p_code text, p_member text, p_secret text, p_name text, p_color text, p_days jsonb, p_reads jsonb, p_create boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old_secret text;
begin
  if p_create then
    insert into together_circles (code) values (p_code);  -- a used code fails with 23505
  elsif not exists (select 1 from together_circles where code = p_code) then
    return null;
  end if;
  select secret into old_secret from together_circle_members where code = p_code and id = p_member;
  if found then
    if old_secret <> p_secret then raise exception 'not in this circle' using errcode = '42501'; end if;
    update together_circle_members set name = p_name, color = p_color, days = p_days, reads = p_reads, seen_at = now()
      where code = p_code and id = p_member;
  else
    if (select count(*) from together_circle_members where code = p_code) >= 30 then
      raise exception 'This circle is full.' using errcode = '54000';
    end if;
    insert into together_circle_members (code, id, secret, name, color, days, reads) values (p_code, p_member, p_secret, p_name, p_color, p_days, p_reads);
  end if;
  return together_circle_get(p_code);
end $$;

create or replace function public.together_circle_leave(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_circle_members where code = p_code and id = p_member and secret = p_secret) then
    raise exception 'not in this circle' using errcode = '42501';
  end if;
  delete from together_circle_members where code = p_code and id = p_member;
  if not exists (select 1 from together_circle_members where code = p_code) then
    delete from together_circles where code = p_code;
  end if;
end $$;

revoke all on function public.together_circle_get(text) from public;
revoke all on function public.together_circle_sync(text, text, text, text, text, jsonb, jsonb, boolean) from public;
revoke all on function public.together_circle_leave(text, text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_circle_get(text) to %I', r);
      execute format('grant execute on function public.together_circle_sync(text, text, text, text, text, jsonb, jsonb, boolean) to %I', r);
      execute format('grant execute on function public.together_circle_leave(text, text, text) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  INVITES BETWEEN FRIENDS (added later; safe to run again)
--  A person can invite a friend to a streak circle or a group from inside the app. The invite is a small
--  list (kind, code, name) kept on the inviter's side of the friendship; only that friend can see it.
-- =============================================================================
alter table public.together_friend_members add column if not exists invites jsonb not null default '[]'::jsonb;
alter table public.together_friend_members drop constraint if exists together_friend_invites_ck;
alter table public.together_friend_members add constraint together_friend_invites_ck
  check (jsonb_typeof(invites) = 'array' and pg_column_size(invites) <= 8000);

create or replace function public.together_friend_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', f.code, 'created', f.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'days', m.days,
                                          'plans', m.plans, 'reads', m.reads, 'invites', m.invites,
                                          'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_friend_members m where m.code = f.code), '[]'::jsonb),
    'nudges', coalesce((
      select jsonb_agg(jsonb_build_object('from', n.from_member, 'to', n.to_member, 'day', n.day))
      from together_friend_nudges n where n.code = f.code and n.day >= current_date - 7), '[]'::jsonb))
  from together_friends f where f.code = p_code;
$$;

create or replace function public.together_friend_invites(p_code text, p_member text, p_secret text, p_invites jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_friend_auth(p_code, p_member, p_secret);
  update together_friend_members set invites = coalesce(p_invites, '[]'::jsonb), seen_at = now() where code = p_code and id = p_member;
end $$;

revoke all on function public.together_friend_invites(text, text, text, jsonb) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_friend_invites(text, text, text, jsonb) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  ADD A FRIEND FROM A CIRCLE OR GROUP (added later; safe to run again)
--  Two people in the same streak circle or reading group who aren't friends yet: one taps "add friend"
--  (the app makes a friend code and leaves it here for them) and the other app accepts it quietly.
-- =============================================================================
create table if not exists public.together_offers (
  id          bigint generated always as identity primary key,
  to_member   text not null,
  from_member text not null,
  from_name   text not null,
  friend_code text not null,
  created_at  timestamptz not null default now(),
  unique (to_member, friend_code)
);
alter table public.together_offers enable row level security;
revoke all on public.together_offers from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on public.together_offers from %I', r);
    end if;
  end loop;
end $$;

create or replace function public.together_offer_send(p_kind text, p_scope text, p_member text, p_secret text, p_to text, p_friend_code text)
returns void language plpgsql security definer set search_path = public as $$
declare nm text; ok_to boolean;
begin
  if p_kind = 'circle' then
    select name into nm from together_circle_members where code = p_scope and id = p_member and secret = p_secret;
    select exists (select 1 from together_circle_members where code = p_scope and id = p_to) into ok_to;
  elsif p_kind = 'group' then
    select name into nm from together_members where code = p_scope and id = p_member and secret = p_secret;
    select exists (select 1 from together_members where code = p_scope and id = p_to) into ok_to;
  else
    raise exception 'bad kind';
  end if;
  if nm is null or not ok_to then raise exception 'not in this circle or group' using errcode = '42501'; end if;
  if not exists (select 1 from together_friends where code = p_friend_code) then raise exception 'no such invite'; end if;
  insert into together_offers (to_member, from_member, from_name, friend_code) values (p_to, p_member, nm, p_friend_code) on conflict do nothing;
  delete from together_offers where created_at < now() - interval '30 days';
end $$;

create or replace function public.together_offers_get(p_member text, p_secret text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not (exists (select 1 from together_members where id = p_member and secret = p_secret)
       or exists (select 1 from together_circle_members where id = p_member and secret = p_secret)
       or exists (select 1 from together_friend_members where id = p_member and secret = p_secret)) then
    raise exception 'unknown member' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'from', o.from_member, 'name', o.from_name, 'code', o.friend_code) order by o.id)
    from together_offers o where o.to_member = p_member), '[]'::jsonb);
end $$;

create or replace function public.together_offers_ack(p_member text, p_secret text, p_ids jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (exists (select 1 from together_members where id = p_member and secret = p_secret)
       or exists (select 1 from together_circle_members where id = p_member and secret = p_secret)
       or exists (select 1 from together_friend_members where id = p_member and secret = p_secret)) then
    raise exception 'unknown member' using errcode = '42501';
  end if;
  delete from together_offers where to_member = p_member and id in (select (jsonb_array_elements_text(p_ids))::bigint);
end $$;

revoke all on function public.together_offer_send(text, text, text, text, text, text) from public;
revoke all on function public.together_offers_get(text, text) from public;
revoke all on function public.together_offers_ack(text, text, jsonb) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_offer_send(text, text, text, text, text, text) to %I', r);
      execute format('grant execute on function public.together_offers_get(text, text) to %I', r);
      execute format('grant execute on function public.together_offers_ack(text, text, jsonb) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  STREAK CIRCLE TITLES (added later; safe to run again)
-- =============================================================================
alter table public.together_circles add column if not exists name text check (name is null or char_length(name) <= 60);

create or replace function public.together_circle_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', c.code, 'created', c.created_at, 'name', c.name,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'days', m.days,
                                          'reads', m.reads, 'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_circle_members m where m.code = c.code), '[]'::jsonb))
  from together_circles c where c.code = p_code;
$$;

create or replace function public.together_circle_rename(p_code text, p_member text, p_secret text, p_name text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_circle_members where code = p_code and id = p_member and secret = p_secret) then
    raise exception 'not in this circle' using errcode = '42501';
  end if;
  update together_circles set name = nullif(left(btrim(coalesce(p_name, '')), 60), '') where code = p_code;
end $$;

revoke all on function public.together_circle_rename(text, text, text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_circle_rename(text, text, text, text) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  REACTIONS (added later; safe to run again)
--  A single quiet tap of encouragement on a friend's or circle member's reading day. One reaction per
--  person, per recipient, per day; tap again to change or remove it. No text, no notifications.
-- =============================================================================
create table if not exists public.together_reactions (
  scope   text not null check (scope in ('friend', 'circle')),
  code    text not null,
  from_id text not null,
  to_id   text not null,
  day     date not null,
  emoji   text not null check (emoji in ('🙏', '❤️', '🙌', '👏')),
  at      timestamptz not null default now(),
  primary key (scope, code, from_id, to_id, day)
);
alter table public.together_reactions enable row level security;
revoke all on public.together_reactions from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on public.together_reactions from %I', r);
    end if;
  end loop;
end $$;

create or replace function public.together_react_auth(p_scope text, p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_scope = 'friend' and exists (select 1 from together_friend_members where code = p_code and id = p_member and secret = p_secret) then return; end if;
  if p_scope = 'circle' and exists (select 1 from together_circle_members where code = p_code and id = p_member and secret = p_secret) then return; end if;
  raise exception 'not a member' using errcode = '42501';
end $$;

-- p_emoji null (or empty) removes my reaction
create or replace function public.together_react(p_scope text, p_code text, p_member text, p_secret text, p_to text, p_day date, p_emoji text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_react_auth(p_scope, p_code, p_member, p_secret);
  if p_to = p_member then raise exception 'not yourself' using errcode = '42501'; end if;
  if p_scope = 'friend' and not exists (select 1 from together_friend_members where code = p_code and id = p_to) then
    raise exception 'not a member' using errcode = '42501'; end if;
  if p_scope = 'circle' and not exists (select 1 from together_circle_members where code = p_code and id = p_to) then
    raise exception 'not a member' using errcode = '42501'; end if;
  if coalesce(p_emoji, '') = '' then
    delete from together_reactions where scope = p_scope and code = p_code and from_id = p_member and to_id = p_to and day = p_day;
  else
    insert into together_reactions (scope, code, from_id, to_id, day, emoji) values (p_scope, p_code, p_member, p_to, p_day, p_emoji)
    on conflict (scope, code, from_id, to_id, day) do update set emoji = excluded.emoji, at = now();
  end if;
end $$;

create or replace function public.together_reactions_get(p_scope text, p_code text, p_member text, p_secret text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform together_react_auth(p_scope, p_code, p_member, p_secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object('from', from_id, 'to', to_id, 'day', day, 'emoji', emoji))
    from together_reactions where scope = p_scope and code = p_code and day >= current_date - 60), '[]'::jsonb);
end $$;

revoke all on function public.together_react_auth(text, text, text, text) from public;
revoke all on function public.together_react(text, text, text, text, text, date, text) from public;
revoke all on function public.together_reactions_get(text, text, text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_react(text, text, text, text, text, date, text) to %I', r);
      execute format('grant execute on function public.together_reactions_get(text, text, text, text) to %I', r);
    end if;
  end loop;
end $$;


-- =============================================================================
--  VERSE CARDS + GROUP CHALLENGES (added later; safe to run again)
--  Verse cards: a friend sends a verse reference (e.g. Php.4.6) with a short note. Only the reference and
--  the note travel; the verse text is shown from the receiver's own Bible. Cards expire after 30 days.
--  Challenges: a one-week goal ("everyone read Philippians"). Each member shares only their name, color
--  and the chapter numbers they finished. Milestones need no server (they are worked out on the phone).
-- =============================================================================
create table if not exists public.together_cards (
  id         bigint generated always as identity primary key,
  code       text not null,
  from_id    text not null,
  to_id      text not null,
  from_name  text not null check (char_length(from_name) between 1 and 30),
  from_color text not null check (from_color ~ '^#[0-9a-fA-F]{6}$'),
  ref        text not null check (ref ~ '^[A-Za-z0-9]{2,5}\.[0-9]{1,3}\.[0-9]{1,3}$'),
  note       text check (note is null or char_length(note) <= 140),
  sent_at    timestamptz not null default now()
);
create index if not exists together_cards_to_idx on public.together_cards (to_id, sent_at);
alter table public.together_cards enable row level security;
revoke all on public.together_cards from public;

create table if not exists public.together_challenges (
  code       text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  book       text not null check (book ~ '^[A-Za-z0-9]{2,5}$'),
  start_day  date not null,
  end_day    date not null,
  created_at timestamptz not null default now()
);
create table if not exists public.together_challenge_members (
  code      text not null references public.together_challenges(code) on delete cascade,
  id        text not null check (id ~ '^[a-z0-9]{6,32}$'),
  secret    text not null check (char_length(secret) between 16 and 64),
  name      text not null check (char_length(name) between 1 and 30),
  color     text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  done      jsonb not null default '[]'::jsonb check (jsonb_typeof(done) = 'array' and pg_column_size(done) <= 2000),
  joined_at timestamptz not null default now(),
  seen_at   timestamptz not null default now(),
  primary key (code, id)
);
alter table public.together_challenges        enable row level security;
alter table public.together_challenge_members enable row level security;
revoke all on public.together_challenges, public.together_challenge_members from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on public.together_cards, public.together_challenges, public.together_challenge_members from %I', r);
    end if;
  end loop;
end $$;

create or replace function public.together_card_send(p_code text, p_member text, p_secret text, p_to text, p_ref text, p_note text)
returns bigint language plpgsql security definer set search_path = public as $$
declare me record; new_id bigint;
begin
  select name, color into me from together_friend_members where code = p_code and id = p_member and secret = p_secret;
  if not found then raise exception 'not a friend here' using errcode = '42501'; end if;
  if p_to = p_member or not exists (select 1 from together_friend_members where code = p_code and id = p_to) then
    raise exception 'not a friend here' using errcode = '42501'; end if;
  if (select count(*) from together_cards where from_id = p_member and sent_at > now() - interval '1 day') >= 30 then
    raise exception 'Too many cards today.' using errcode = '54000'; end if;
  insert into together_cards (code, from_id, to_id, from_name, from_color, ref, note)
    values (p_code, p_member, p_to, me.name, me.color, p_ref, nullif(btrim(coalesce(p_note, '')), ''))
    returning id into new_id;
  delete from together_cards where sent_at < now() - interval '30 days';
  return new_id;
end $$;

create or replace function public.together_cards_get(p_member text, p_secret text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_friend_members where id = p_member and secret = p_secret) then
    raise exception 'not a member' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', id, 'code', code, 'from', from_id, 'name', from_name, 'color', from_color,
                                        'ref', ref, 'note', note, 'at', sent_at) order by sent_at desc)
    from together_cards where to_id = p_member and sent_at > now() - interval '30 days'), '[]'::jsonb);
end $$;

create or replace function public.together_cards_dismiss(p_member text, p_secret text, p_ids jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_friend_members where id = p_member and secret = p_secret) then
    raise exception 'not a member' using errcode = '42501'; end if;
  delete from together_cards where to_id = p_member
    and id in (select (value)::bigint from jsonb_array_elements_text(p_ids));
end $$;

create or replace function public.together_challenge_get(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', c.code, 'book', c.book, 'start', c.start_day, 'end', c.end_day, 'created', c.created_at,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'color', m.color, 'done', m.done,
                                          'joined', m.joined_at, 'seen', m.seen_at) order by m.joined_at)
      from together_challenge_members m where m.code = c.code), '[]'::jsonb))
  from together_challenges c where c.code = p_code;
$$;

create or replace function public.together_challenge_sync(p_code text, p_member text, p_secret text, p_name text, p_color text, p_done jsonb, p_create boolean default false, p_book text default null, p_start date default null, p_end date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare old_secret text;
begin
  if p_create then
    insert into together_challenges (code, book, start_day, end_day) values (p_code, p_book, p_start, p_end);  -- a used code fails with 23505
  elsif not exists (select 1 from together_challenges where code = p_code) then
    return null;
  end if;
  select secret into old_secret from together_challenge_members where code = p_code and id = p_member;
  if found then
    if old_secret <> p_secret then raise exception 'not in this challenge' using errcode = '42501'; end if;
    update together_challenge_members set name = p_name, color = p_color, done = p_done, seen_at = now()
      where code = p_code and id = p_member;
  else
    if (select count(*) from together_challenge_members where code = p_code) >= 30 then
      raise exception 'This challenge is full.' using errcode = '54000';
    end if;
    insert into together_challenge_members (code, id, secret, name, color, done) values (p_code, p_member, p_secret, p_name, p_color, p_done);
  end if;
  return together_challenge_get(p_code);
end $$;

create or replace function public.together_challenge_leave(p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from together_challenge_members where code = p_code and id = p_member and secret = p_secret) then
    raise exception 'not in this challenge' using errcode = '42501';
  end if;
  delete from together_challenge_members where code = p_code and id = p_member;
  if not exists (select 1 from together_challenge_members where code = p_code) then
    delete from together_challenges where code = p_code;
  end if;
end $$;

revoke all on function public.together_card_send(text, text, text, text, text, text) from public;
revoke all on function public.together_cards_get(text, text) from public;
revoke all on function public.together_cards_dismiss(text, text, jsonb) from public;
revoke all on function public.together_challenge_get(text) from public;
revoke all on function public.together_challenge_sync(text, text, text, text, text, jsonb, boolean, text, date, date) from public;
revoke all on function public.together_challenge_leave(text, text, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_card_send(text, text, text, text, text, text) to %I', r);
      execute format('grant execute on function public.together_cards_get(text, text) to %I', r);
      execute format('grant execute on function public.together_cards_dismiss(text, text, jsonb) to %I', r);
      execute format('grant execute on function public.together_challenge_get(text) to %I', r);
      execute format('grant execute on function public.together_challenge_sync(text, text, text, text, text, jsonb, boolean, text, date, date) to %I', r);
      execute format('grant execute on function public.together_challenge_leave(text, text, text) to %I', r);
    end if;
  end loop;
end $$;
