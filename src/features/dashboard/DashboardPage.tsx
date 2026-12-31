import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CalendarClock,
  Flame,
  Target,
  Sparkles,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { format } from 'date-fns';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  Badge,
  Checkbox,
  Progress,
  EmptyState,
  Button,
} from '@/components/ui';
import { useUser } from '@/app/AuthProvider';
import { useDashboardToday } from '@/lib/queries/dashboard';
import { useTasks, useToggleTask } from '@/features/planner/hooks';
import {
  useHabits,
  useHabitStats,
  useTodayHabitLogs,
  useToggleHabit,
  useGoals,
} from '@/features/goals/hooks';
import { friendlyDate, isOverdue } from '@/lib/dates';
import { isToday, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useBriefing, requestBriefing } from '@/features/ai/hooks';

export default function DashboardPage() {
  const user = useUser();
  const { data: snapshot, isLoading } = useDashboardToday(user?.id);
  const greeting = useGreeting();
  const name = user?.user_metadata?.full_name?.split(' ')[0] ?? '';

  return (
    <PageScaffold
      title={`${greeting}${name ? `, ${name}` : ''}`}
      description={format(new Date(), 'EEEE, MMMM d')}
    >
      <div className="space-y-5">
        <AiBriefing />

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              icon={CheckCircle2}
              label="Due today"
              value={snapshot?.tasks_due_today ?? 0}
              tone="text-accent"
            />
            <Stat
              icon={AlertTriangle}
              label="Overdue"
              value={snapshot?.tasks_overdue ?? 0}
              tone="text-danger"
            />
            <Stat
              icon={Flame}
              label="Habits today"
              value={`${snapshot?.habits_done_today ?? 0}/${snapshot?.habits_total ?? 0}`}
              tone="text-warning"
            />
            <Stat
              icon={Target}
              label="Active goals"
              value={snapshot?.goals_active ?? 0}
              tone="text-module-goals"
            />
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <TodayTasks />
            <UpcomingDeadlines />
          </div>
          <div className="space-y-5">
            <TodayHabits />
            <GoalProgress />
          </div>
        </div>
      </div>
    </PageScaffold>
  );
}

function useGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Target;
  label: string;
  value: string | number;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <div className={cn('rounded-lg bg-elevated p-2', tone)}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="font-display text-2xl font-semibold tabular leading-none">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function AiBriefing() {
  const { data: briefing, refetch, isFetching } = useBriefing();
  const [generating, setGenerating] = useState(false);

  async function generate() {
    setGenerating(true);
    try {
      await requestBriefing();
      await refetch();
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card className="border-accent/20 bg-gradient-to-br from-accent/10 to-transparent">
      <CardContent className="flex items-start gap-3 py-4">
        <div className="rounded-lg bg-accent/15 p-2 text-accent">
          <Sparkles className="size-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">Northstar AI briefing</p>
          {briefing ? (
            <p className="mt-1 whitespace-pre-wrap text-sm text-muted">
              {briefing}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">
              Get a personalized summary of your day, generated from your tasks,
              habits, deadlines, and goals.
            </p>
          )}
          <div className="mt-2 flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={generate}
              disabled={generating || isFetching}
            >
              {generating
                ? 'Generating…'
                : briefing
                  ? 'Refresh briefing'
                  : 'Generate briefing'}
            </Button>
            <Button asChild variant="link" className="h-auto p-0 text-sm">
              <Link to="/ai">
                Open Northstar AI <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TodayTasks() {
  const { data: tasks, isLoading } = useTasks();
  const toggle = useToggleTask();

  const todays = useMemo(
    () =>
      (tasks ?? [])
        .filter(
          (t) =>
            t.status !== 'done' &&
            (isOverdue(t.due_at) || (t.due_at && isToday(parseISO(t.due_at))))
        )
        .slice(0, 6),
    [tasks]
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Today's tasks</CardTitle>
        <Link to="/planner" className="text-xs text-accent hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-24" />
        ) : todays.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="You're all caught up"
            description="Nothing due today. Nice."
            className="py-8"
          />
        ) : (
          <ul className="space-y-1">
            {todays.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-1">
                <Checkbox
                  checked={false}
                  onChange={() => toggle(t.id, true)}
                  aria-label={`Complete ${t.title}`}
                />
                <span className="flex-1 truncate text-sm">{t.title}</span>
                {t.due_at && isOverdue(t.due_at) ? (
                  <Badge variant="danger">Overdue</Badge>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function UpcomingDeadlines() {
  const { data: tasks } = useTasks();
  const upcoming = useMemo(
    () =>
      (tasks ?? [])
        .filter(
          (t) =>
            t.status !== 'done' &&
            t.due_at &&
            !isOverdue(t.due_at) &&
            !isToday(parseISO(t.due_at))
        )
        .slice(0, 5),
    [tasks]
  );
  if (upcoming.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upcoming</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {upcoming.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between text-sm"
            >
              <span className="flex items-center gap-2">
                <CalendarClock className="size-4 text-subtle" />
                {t.title}
              </span>
              <span className="text-xs text-muted">
                {friendlyDate(t.due_at!)}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function TodayHabits() {
  const { data: habits } = useHabits();
  const { data: stats } = useHabitStats();
  const { data: logs } = useTodayHabitLogs();
  const toggle = useToggleHabit();
  const done = useMemo(() => new Set(logs ?? []), [logs]);
  const streak = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of stats ?? []) m.set(s.habit_id, s.current_streak);
    return m;
  }, [stats]);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Habits</CardTitle>
        <Link to="/goals" className="text-xs text-accent hover:underline">
          Manage
        </Link>
      </CardHeader>
      <CardContent>
        {(habits?.length ?? 0) === 0 ? (
          <p className="py-4 text-center text-sm text-subtle">No habits yet.</p>
        ) : (
          <ul className="space-y-1">
            {habits?.map((h) => {
              const isDone = done.has(h.id);
              return (
                <li key={h.id} className="flex items-center gap-2 py-1">
                  <Checkbox
                    checked={isDone}
                    onChange={(v) => toggle.mutate({ habitId: h.id, done: v })}
                    aria-label={h.name}
                  />
                  <span
                    className={cn(
                      'flex-1 truncate text-sm',
                      isDone && 'text-subtle'
                    )}
                  >
                    {h.name}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <Flame
                      className={cn(
                        'size-3.5',
                        (streak.get(h.id) ?? 0) > 0
                          ? 'text-warning'
                          : 'text-subtle'
                      )}
                    />
                    {streak.get(h.id) ?? 0}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function GoalProgress() {
  const { data: goals } = useGoals();
  const active = (goals ?? []).filter((g) => g.status === 'active').slice(0, 4);
  if (active.length === 0) return null;
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Goals</CardTitle>
        <Link to="/goals" className="text-xs text-accent hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {active.map((g) => (
          <div key={g.id}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="truncate">{g.title}</span>
              <span className="tabular text-muted">{g.progress}%</span>
            </div>
            <Progress value={g.progress} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
