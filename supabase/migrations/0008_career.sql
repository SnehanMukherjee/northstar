-- =============================================================================
-- 0008_career
-- Applications pipeline, projects (linked to professional goals), and skills.
-- =============================================================================

create table public.applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  company     text not null,
  role        text,
  stage       text not null default 'saved'
              check (stage in ('saved','applied','screen','interview','offer','rejected','accepted')),
  applied_on  date,
  link        text,
  notes       text,
  sort_order  numeric not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index applications_user_stage_idx on public.applications (user_id, stage);
create trigger applications_set_updated_at before update on public.applications
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.applications');

create table public.projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text,
  tech        text[] not null default '{}',
  status      text not null default 'idea'
              check (status in ('idea','building','shipped','archived')),
  repo_url    text,
  live_url    text,
  goal_id     uuid references public.goals (id) on delete set null,  -- career <-> professional goal
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index projects_user_idx on public.projects (user_id, status);
create trigger projects_set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.projects');

create table public.skills (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  level       int not null default 1 check (level between 1 and 5),
  target_level int check (target_level between 1 and 5),
  category    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index skills_user_idx on public.skills (user_id);
create trigger skills_set_updated_at before update on public.skills
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.skills');
