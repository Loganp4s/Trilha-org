-- Trilha: schema inicial do Supabase
-- Execute este arquivo no SQL Editor do projeto Supabase.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Participante',
  avatar_url text,
  show_in_ranking boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null,
  exam_title text not null,
  level text not null check (level in ('Ensino Médio', 'Ensino Superior')),
  answers jsonb not null default '[]'::jsonb,
  correct integer not null check (correct between 0 and 60),
  total integer not null default 60 check (total between 1 and 60),
  percent integer not null check (percent between 0 and 100),
  points integer not null check (points >= 0),
  created_at timestamptz not null default now()
);

create index if not exists attempts_user_created_idx
  on public.attempts (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "Profiles: read own" on public.profiles;
create policy "Profiles: read own" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Attempts: read own" on public.attempts;
create policy "Attempts: read own" on public.attempts
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Attempts: insert own" on public.attempts;
create policy "Attempts: insert own" on public.attempts
  for insert to authenticated with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'Participante'))
  on conflict (id) do update
    set display_name = excluded.display_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.get_public_leaderboard()
returns table (
  user_id uuid,
  name text,
  avatar_url text,
  attempts_count bigint,
  avg_percent integer,
  points bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id as user_id,
    p.display_name as name,
    p.avatar_url as avatar_url,
    count(a.id) as attempts_count,
    coalesce(round(avg(a.percent))::integer, 0) as avg_percent,
    coalesce(sum(a.points), 0)::bigint as points
  from public.profiles p
  join public.attempts a on a.user_id = p.id
  where coalesce(p.show_in_ranking, true)
  group by p.id, p.display_name, p.avatar_url
  order by coalesce(round(avg(a.percent))::integer, 0) desc,
           coalesce(sum(a.points), 0) desc,
           p.display_name asc
  limit 100;
$$;

revoke all on function public.get_public_leaderboard() from public;
grant execute on function public.get_public_leaderboard() to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.attempts to authenticated;
