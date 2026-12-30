-- =============================================================================
-- 0004_goals_habits
-- Goals, milestones, habits, habit logs. Plus the cross-module link columns on
-- tasks (added here now that goals/milestones/assignments all exist). Links are
-- nullable + ON DELETE SET NULL so deleting one module's row never destroys
-- another module's row — it only unlinks.
-- =============================================================================

-- ----------------------------------------------------------------------------- goals
create table public.goals (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  title         text not null,
  description   text,
  category      text,
  target_date   date,
  metric_label  text,
  metric_target numeric,
  metric_current numeric not null default 0,
  status        text not null default 'active'
                check (status in ('active','paused','done','abandoned')),
  progress      numeric not null default 0 check (progress between 0 and 100),
  color         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index goals_user_idx on public.goals (user_id, status);
create trigger goals_set_updated_at before update on public.goals
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.goals');

-- ----------------------------------------------------------------------------- goal_milestones
create table public.goal_milestones (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  goal_id   uuid not null references public.goals (id) on delete cascade,
  title     text not null,
  done      boolean not null default false,
  due_date  date,
  sort_order numeric not null default 0,
  created_at timestamptz not null default now()
);
create index milestones_goal_idx on public.goal_milestones (goal_id);
select public.apply_owner_rls('public.goal_milestones');

-- ----------------------------------------------------------------------------- habits
create table public.habits (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null,
  cadence   jsonb not null default '{"type":"daily"}'::jsonb,
  color     text,
  icon      text,
  archived  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index habits_user_idx on public.habits (user_id) where archived = false;
create trigger habits_set_updated_at before update on public.habits
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.habits');

-- ----------------------------------------------------------------------------- habit_logs
create table public.habit_logs (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  habit_id  uuid not null references public.habits (id) on delete cascade,
  date      date not null,
  value     numeric not null default 1,
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);
create index habit_logs_user_date_idx on public.habit_logs (user_id, date);
select public.apply_owner_rls('public.habit_logs');

-- ----------------------------------------------------------------------------- cross-module links on tasks
alter table public.tasks
  add column goal_id uuid references public.goals (id) on delete set null,
  add column milestone_id uuid references public.goal_milestones (id) on delete set null,
  add column assignment_id uuid references public.assignments (id) on delete set null;
create index tasks_goal_idx on public.tasks (goal_id);
create index tasks_assignment_idx on public.tasks (assignment_id);
