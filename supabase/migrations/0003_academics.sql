-- =============================================================================
-- 0003_academics
-- Courses, assignments (incl. exams via type), and study sessions.
-- Promoted to an early phase: assignment deadlines feed the unified Planner.
-- =============================================================================

-- ----------------------------------------------------------------------------- courses
create table public.courses (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  name      text not null,
  code      text,
  term      text,
  credits   numeric,
  schedule  jsonb,
  color     text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_user_idx on public.courses (user_id);
create trigger courses_set_updated_at before update on public.courses
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.courses');

-- ----------------------------------------------------------------------------- assignments
create table public.assignments (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  course_id     uuid not null references public.courses (id) on delete cascade,
  title         text not null,
  type          text not null default 'homework'
                check (type in ('homework','project','quiz','exam','paper','other')),
  due_at        timestamptz,
  weight        numeric,          -- percent of course grade
  status        text not null default 'todo'
                check (status in ('todo','in_progress','submitted','graded')),
  grade_received numeric,
  grade_max      numeric,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index assignments_user_due_idx on public.assignments (user_id, due_at);
create index assignments_course_idx on public.assignments (course_id);
create trigger assignments_set_updated_at before update on public.assignments
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.assignments');

-- ----------------------------------------------------------------------------- study_sessions
create table public.study_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  course_id   uuid references public.courses (id) on delete set null,
  started_at  timestamptz not null,
  ended_at    timestamptz,
  duration_min int,
  notes       text,
  created_at  timestamptz not null default now()
);
create index study_user_idx on public.study_sessions (user_id, started_at desc);
select public.apply_owner_rls('public.study_sessions');
