-- =============================================================================
-- 0005_finances
-- Accounts, transactions, budgets, holdings. Money is ALWAYS integer minor units
-- (cents) in bigint columns, never floats. Every monetary row carries a currency
-- code (USD default) so multi-currency is a later addition, not a rewrite.
-- =============================================================================

create table public.accounts (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null,
  type      text not null default 'checking'
            check (type in ('cash','checking','savings','credit','investment')),
  currency  char(3) not null default 'USD',
  opening_balance bigint not null default 0,  -- cents
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index accounts_user_idx on public.accounts (user_id);
create trigger accounts_set_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.accounts');

create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  account_id  uuid references public.accounts (id) on delete set null,
  type        text not null default 'expense'
              check (type in ('income','expense','transfer')),
  amount      bigint not null check (amount >= 0),  -- cents, sign implied by type
  currency    char(3) not null default 'USD',
  category    text,
  occurred_on date not null default current_date,
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index tx_user_date_idx on public.transactions (user_id, occurred_on desc);
create index tx_user_category_idx on public.transactions (user_id, category);
create trigger tx_set_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.transactions');

create table public.budgets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  category    text not null,
  month       date not null,              -- first of month
  limit_amount bigint not null,           -- cents
  created_at  timestamptz not null default now(),
  unique (user_id, category, month)
);
create index budgets_user_month_idx on public.budgets (user_id, month);
select public.apply_owner_rls('public.budgets');

create table public.holdings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  account_id  uuid references public.accounts (id) on delete set null,
  label       text not null,
  quantity    numeric,
  value_amount bigint not null default 0,  -- current value, cents
  as_of       date not null default current_date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index holdings_user_idx on public.holdings (user_id);
create trigger holdings_set_updated_at before update on public.holdings
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.holdings');
