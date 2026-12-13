-- Suba — Hardened Supabase schema with Row Level Security (RLS)
-- Already applied via migration `init_suba_schema` on project `suba` (eu-central-1).

create table if not exists public.subscriptions (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  price numeric(12, 2) not null check (price >= 0),
  currency text not null check (currency in ('USD', 'EUR', 'RUB', 'KZT')),
  cycle text not null check (cycle in ('weekly', 'monthly', 'quarterly', 'yearly')),
  next_billing_date date not null,
  category text not null,
  status text not null check (status in ('active', 'paused')),
  color text not null default '#102A21',
  reminder_days integer not null default 3 check (reminder_days >= 0),
  payment_method text,
  note text,
  encrypted_payload text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions (user_id);

alter table public.subscriptions enable row level security;

revoke all on public.subscriptions from anon;
grant select, insert, update, delete on public.subscriptions to authenticated;

create policy "Users select own subscriptions"
  on public.subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert own subscriptions"
  on public.subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own subscriptions"
  on public.subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete own subscriptions"
  on public.subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  language text not null default 'ru' check (language in ('ru', 'en')),
  base_currency text not null default 'RUB' check (base_currency in ('USD', 'EUR', 'RUB', 'KZT')),
  theme text not null default 'dark' check (theme in ('light', 'dark')),
  rates jsonb not null default '{"USD": 1, "EUR": 0.92, "RUB": 92, "KZT": 495}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

revoke all on public.user_settings from anon;
grant select, insert, update, delete on public.user_settings to authenticated;

create policy "Users select own settings"
  on public.user_settings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert own settings"
  on public.user_settings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own settings"
  on public.user_settings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete own settings"
  on public.user_settings for delete
  to authenticated
  using ((select auth.uid()) = user_id);
