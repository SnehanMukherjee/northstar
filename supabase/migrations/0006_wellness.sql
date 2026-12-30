-- =============================================================================
-- 0006_wellness
-- Workouts (+ optional exercises), nutrition logs, and a flexible metrics table
-- for weight / sleep / water / mood / steps.
-- =============================================================================

create table public.workouts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  type        text not null,
  performed_at timestamptz not null default now(),
  duration_min int,
  intensity   text check (intensity in ('low','medium','high')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index workouts_user_idx on public.workouts (user_id, performed_at desc);
create trigger workouts_set_updated_at before update on public.workouts
  for each row execute function public.set_updated_at();
select public.apply_owner_rls('public.workouts');

create table public.workout_exercises (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  workout_id  uuid not null references public.workouts (id) on delete cascade,
  name        text not null,
  sets        int,
  reps        int,
  weight      numeric
);
create index wexercises_workout_idx on public.workout_exercises (workout_id);
select public.apply_owner_rls('public.workout_exercises');

create table public.nutrition_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  logged_at   timestamptz not null default now(),
  meal        text check (meal in ('breakfast','lunch','dinner','snack')),
  description text,
  calories    int,
  protein_g   numeric,
  carbs_g     numeric,
  fat_g       numeric,
  created_at  timestamptz not null default now()
);
create index nutrition_user_idx on public.nutrition_logs (user_id, logged_at desc);
select public.apply_owner_rls('public.nutrition_logs');

create table public.wellness_metrics (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  metric      text not null
              check (metric in ('weight','sleep_hours','water_ml','mood','steps')),
  value       numeric not null,
  recorded_on date not null default current_date,
  created_at  timestamptz not null default now(),
  unique (user_id, metric, recorded_on)
);
create index wmetrics_user_idx on public.wellness_metrics (user_id, metric, recorded_on);
select public.apply_owner_rls('public.wellness_metrics');
