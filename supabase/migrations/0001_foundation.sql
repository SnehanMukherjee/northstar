-- =============================================================================
-- 0001_foundation
-- Profiles table, automatic profile creation on signup, an updated_at trigger,
-- and the Row-Level Security (RLS) baseline every later table will follow.
-- =============================================================================

-- gen_random_uuid() lives in pgcrypto (available on Supabase by default).
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- updated_at helper: set NEW.updated_at = now() on every update.
-- -----------------------------------------------------------------------------
-- search_path is pinned to '' (empty) so the function never resolves unqualified
-- names against a caller-controlled schema — a standard Postgres hardening step
-- that also satisfies Supabase's function_search_path_mutable linter.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: one row per user, 1:1 with auth.users.
-- ON DELETE CASCADE from auth.users means deleting the auth account removes the
-- profile. Every user-owned table in later migrations uses the same cascade on
-- its user_id, so account deletion is a single clean operation.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url  text,
  timezone    text not null default 'America/New_York',
  preferences jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Row-Level Security: a user may only touch their own profile row.
-- RLS is DENY-by-default once enabled; the policies below grant the narrow
-- access we want. This is the security backbone of the whole app.
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "profiles: select own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles: delete own"
  on public.profiles for delete
  using (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- Auto-create a profile when a new auth user is created.
-- SECURITY DEFINER lets this run with the privileges needed to insert the row;
-- search_path is pinned to avoid a hijacked-search-path security issue.
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER so it can insert the profile row regardless of the invoker.
-- search_path is pinned to '' and every object is schema-qualified, so a
-- malicious search_path cannot redirect these references (CVE-class hardening).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', null));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
