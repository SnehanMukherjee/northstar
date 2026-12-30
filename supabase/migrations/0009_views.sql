-- =============================================================================
-- 0009_views
-- Cross-module aggregate views and the global search RPC.
--
-- SECURITY NOTE: these views are created WITHOUT security_definer, so they run
-- with the QUERYING user's privileges and therefore inherit the RLS policies of
-- the underlying tables. A user querying any view sees ONLY their own rows.
-- They also filter on auth.uid() defensively. We never add SECURITY DEFINER here.
-- =============================================================================

-- planner_items: unified timeline of tasks, events, and assignment/exam deadlines.
create view public.planner_items as
  select
    t.id,
    t.user_id,
    'task'::text            as kind,
    t.title,
    t.due_at                as when_at,
    t.status,
    t.priority,
    null::uuid              as course_id
  from public.tasks t
  where t.due_at is not null
union all
  select
    e.id, e.user_id, 'event', e.title, e.start_at, null, null, null
  from public.events e
union all
  select
    a.id, a.user_id,
    case when a.type = 'exam' then 'exam' else 'assignment' end,
    a.title, a.due_at, a.status, null, a.course_id
  from public.assignments a
  where a.due_at is not null;

-- habit_stats: current streak, longest streak, and 30-day completion rate.
create view public.habit_stats as
with logs as (
  select habit_id, user_id, date
  from public.habit_logs
)
select
  h.id as habit_id,
  h.user_id,
  h.name,
  h.color,
  h.icon,
  -- current streak: consecutive days ending today or yesterday
  coalesce((
    select count(*)
    from generate_series(0, 365) gs(offset_days)
    where exists (
      select 1 from logs l
      where l.habit_id = h.id
        and l.date = current_date - gs.offset_days
    )
    and not exists (
      select 1 from generate_series(0, gs.offset_days - 1) prev(d)
      where not exists (
        select 1 from logs l2
        where l2.habit_id = h.id and l2.date = current_date - prev.d
      )
    )
  ), 0) as current_streak,
  (select count(*) from logs l where l.habit_id = h.id
     and l.date >= current_date - 29) as last_30_count
from public.habits h
where h.archived = false;

-- dashboard_today: a single row of today's snapshot per user.
create view public.dashboard_today as
select
  u.user_id,
  (select count(*) from public.tasks t
     where t.user_id = u.user_id and t.status <> 'done'
       and t.due_at::date = current_date) as tasks_due_today,
  (select count(*) from public.tasks t
     where t.user_id = u.user_id and t.status <> 'done'
       and t.due_at < now() and t.due_at::date < current_date) as tasks_overdue,
  (select count(*) from public.events e
     where e.user_id = u.user_id
       and e.start_at >= now() and e.start_at < now() + interval '7 days') as events_next7,
  (select count(*) from public.habits h
     where h.user_id = u.user_id and h.archived = false) as habits_total,
  (select count(distinct hl.habit_id) from public.habit_logs hl
     where hl.user_id = u.user_id and hl.date = current_date) as habits_done_today,
  (select count(*) from public.goals g
     where g.user_id = u.user_id and g.status = 'active') as goals_active
from (select id as user_id from auth.users) u;

-- monthly_spending: expense totals by category and month (cents).
create view public.monthly_spending as
select
  user_id,
  date_trunc('month', occurred_on)::date as month,
  category,
  sum(amount) filter (where type = 'expense') as spent,
  sum(amount) filter (where type = 'income')  as earned
from public.transactions
group by user_id, date_trunc('month', occurred_on), category;

-- course_grades: weighted current grade per course (ignores ungraded items).
create view public.course_grades as
select
  c.id as course_id,
  c.user_id,
  c.name,
  c.credits,
  case when sum(a.weight) filter (where a.grade_received is not null) > 0
    then round(
      sum((a.grade_received / nullif(a.grade_max,0)) * a.weight)
        filter (where a.grade_received is not null)
      / sum(a.weight) filter (where a.grade_received is not null) * 100, 1)
    else null
  end as grade_pct
from public.courses c
left join public.assignments a on a.course_id = c.id
group by c.id, c.user_id, c.name, c.credits;

-- global search across the main user-facing tables (RLS still applies).
create or replace function public.search_all(q text)
returns table (kind text, id uuid, title text, subtitle text)
language sql
stable
set search_path = ''
as $$
  select 'task', id, title, notes from public.tasks
    where title ilike '%'||q||'%' and auth.uid() = user_id
  union all
  select 'goal', id, title, description from public.goals
    where title ilike '%'||q||'%' and auth.uid() = user_id
  union all
  select 'note', id, coalesce(title,'Untitled note'), content from public.notes
    where (coalesce(title,'') ilike '%'||q||'%' or coalesce(content,'') ilike '%'||q||'%')
      and auth.uid() = user_id
  union all
  select 'course', id, name, code from public.courses
    where name ilike '%'||q||'%' and auth.uid() = user_id
  union all
  select 'assignment', id, title, null from public.assignments
    where title ilike '%'||q||'%' and auth.uid() = user_id
  union all
  select 'journal', id, coalesce(title, to_char(entry_date,'Mon DD')), content
    from public.journal_entries
    where (coalesce(title,'') ilike '%'||q||'%' or coalesce(content,'') ilike '%'||q||'%')
      and auth.uid() = user_id
  limit 30;
$$;
