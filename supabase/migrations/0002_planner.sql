-- =============================================================================
-- 0002_planner
-- Tasks, calendar events, and a lightweight notes table (backs quick-add "note").
-- Cross-module link columns (goal_id, milestone_id, assignment_id) are added in
-- 0004 once those tables exist, via ALTER, to keep migrations ordered.
-- =============================================================================

-- Reusable helper: apply the standard own-row RLS policy set to a table whose
-- ownership column is user_id. Keeps every table's security identical and
-- auditable. (profiles in 0001 is the one exception: its PK is the user id.)
create or replace function public.apply_owner_rls(tbl regclass)
returns void
language plpgsql
set search_path = ''
as $$
declare
  name text := tbl::text;
begin
  execute format('alter table %s enable row level security', name);
  execute format($p$create policy "own: select" on %s for select using (auth.uid() = user_id)$p$, name);
  execute format($p$create policy "own: insert" on %s for insert with check (auth.uid() = user_id)$p$, name);
  execute format($p$create policy "own: update" on %s for update using (auth.uid() = user_id) with check (auth.uid() = user_id)$p$, name);
  execute format($p$create policy "own: delete" on %s for delete using (auth.uid() = user_id)$p$, name);
end;
$$;

-- ----------------------------------------------------------------------------- tasks
create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  notes       text,
  status      text not null default 'todo'
              check (status in ('todo','in_progress','done','cancelled')),
  priority    text not null default 'none'
              check (priority in ('none','low','medium','high','urgent')),
  due_at      timestamptz,
  completed_at timestamptz,
  recurrence  jsonb,
  area        text,
  sort_order  numeric not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index tasks_user_due_idx on public.tasks (user_id, due_at);
create index tasks_user_status_idx on public.tasks (user_id, status);
create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.tasks');

-- ----------------------------------------------------------------------------- events
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text,
  start_at    timestamptz not null,
  end_at      timestamptz,
  all_day     boolean not null default false,
  location    text,
  recurrence  jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index events_user_start_idx on public.events (user_id, start_at);
create trigger events_set_updated_at before update on public.events
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.events');

-- ----------------------------------------------------------------------------- notes
create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text,
  content     text,
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index notes_user_idx on public.notes (user_id, created_at desc);
create trigger notes_set_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.notes');
