-- Trilha: estrutura de pagamentos e controle de acesso
-- Execute uma única vez no SQL Editor do Supabase.

create table if not exists public.billing_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_nsu text not null unique,
  amount_cents integer not null check (amount_cents > 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'refunded', 'canceled')),
  checkout_url text,
  transaction_nsu text,
  invoice_slug text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists billing_orders_user_created_idx
  on public.billing_orders (user_id, created_at desc);

create table if not exists public.access_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  source text not null check (source in ('purchase', 'gift')),
  updated_at timestamptz not null default now()
);

alter table public.billing_orders enable row level security;
alter table public.access_entitlements enable row level security;

revoke all on public.billing_orders from anon, authenticated;
revoke all on public.access_entitlements from anon, authenticated;

-- Tentativas passam a ser gravadas pelo Worker, que verifica a regra da prova grátis.
drop policy if exists "Attempts: insert own" on public.attempts;
revoke insert on public.attempts from authenticated;

-- O Worker usa a chave service_role, que ignora RLS. Usuários não podem conceder acesso a si mesmos.

-- O Worker acessa as tabelas via PostgREST com a chave secreta (role service_role).
-- Sem estes grants, o banco responde 403 (42501) mesmo com a chave correta.
grant select, insert, update, delete on public.attempts to service_role;
grant select, insert, update on public.billing_orders to service_role;
grant select, insert, update on public.access_entitlements to service_role;
