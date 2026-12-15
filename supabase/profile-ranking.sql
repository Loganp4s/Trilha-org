-- Trilha: foto de perfil, ranking opcional e treinos por matéria (total variável)
-- Execute no SQL Editor do Supabase. Idempotente.

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists show_in_ranking boolean not null default true;

alter table public.attempts drop constraint if exists attempts_total_check;
alter table public.attempts add constraint attempts_total_check check (total between 1 and 60);

drop function if exists public.get_public_leaderboard();
create function public.get_public_leaderboard()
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
