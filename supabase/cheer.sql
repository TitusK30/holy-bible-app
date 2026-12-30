-- Congratulate (works like a nudge, but says "well done"). Safe to run again.
create table if not exists public.together_cheers (
  scope      text not null check (scope in ('friend', 'group')),
  code       text not null,
  from_id    text not null,
  to_id      text not null,
  day        date not null,
  at         timestamptz not null default now(),
  primary key (scope, code, from_id, to_id, day)
);
alter table public.together_cheers enable row level security;
revoke all on public.together_cheers from public;
do $$ declare r text; begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then execute format('revoke all on public.together_cheers from %I', r); end if;
  end loop;
end $$;

create or replace function public.together_cheer_auth(p_scope text, p_code text, p_member text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_scope = 'friend' and exists (select 1 from together_friend_members where code = p_code and id = p_member and secret = p_secret) then return; end if;
  if p_scope = 'group' and exists (select 1 from together_members where code = p_code and id = p_member and secret = p_secret) then return; end if;
  raise exception 'not a member' using errcode = '42501';
end $$;

create or replace function public.together_cheer(p_scope text, p_code text, p_member text, p_secret text, p_to text, p_day date)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform together_cheer_auth(p_scope, p_code, p_member, p_secret);
  if p_to = p_member then raise exception 'not yourself' using errcode = '42501'; end if;
  if p_day not between current_date - 1 and current_date + 1 then raise exception 'bad day'; end if;
  if p_scope = 'friend' and not exists (select 1 from together_friend_members where code = p_code and id = p_to) then raise exception 'not a member' using errcode = '42501'; end if;
  if p_scope = 'group' and not exists (select 1 from together_members where code = p_code and id = p_to) then raise exception 'not a member' using errcode = '42501'; end if;
  insert into together_cheers (scope, code, from_id, to_id, day) values (p_scope, p_code, p_member, p_to, p_day) on conflict do nothing;
  delete from together_cheers where day < current_date - 30;
end $$;

create or replace function public.together_cheers_get(p_scope text, p_code text, p_member text, p_secret text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform together_cheer_auth(p_scope, p_code, p_member, p_secret);
  return coalesce((select jsonb_agg(jsonb_build_object('from', from_id, 'to', to_id, 'day', day))
    from together_cheers where scope = p_scope and code = p_code and day >= current_date - 3), '[]'::jsonb);
end $$;

revoke all on function public.together_cheer_auth(text, text, text, text) from public;
revoke all on function public.together_cheer(text, text, text, text, text, date) from public;
revoke all on function public.together_cheers_get(text, text, text, text) from public;
do $$ declare r text; begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.together_cheer(text, text, text, text, text, date) to %I', r);
      execute format('grant execute on function public.together_cheers_get(text, text, text, text) to %I', r);
    end if;
  end loop;
end $$;
