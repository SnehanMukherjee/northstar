import { useMemo, useState } from 'react';
import { Plus, Target, Flame, Trash2, Check } from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  EmptyState,
  Progress,
  Badge,
  Checkbox,
  Input,
  Field,
  Textarea,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import {
  useGoals,
  useMilestones,
  useCreateGoal,
  useDeleteGoal,
  useToggleMilestone,
  useHabits,
  useHabitStats,
  useTodayHabitLogs,
  useCreateHabit,
  useDeleteHabit,
  useToggleHabit,
} from './hooks';
import type { GoalInsert } from './api';

export default function GoalsPage() {
  const [tab, setTab] = useState<'goals' | 'habits'>('goals');

  return (
    <PageScaffold
      title="Goals & Habits"
      description="Long-term goals, milestones, and daily habits with streaks."
      actions={
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          <TabBtn active={tab === 'goals'} onClick={() => setTab('goals')}>
            Goals
          </TabBtn>
          <TabBtn active={tab === 'habits'} onClick={() => setTab('habits')}>
            Habits
          </TabBtn>
        </div>
      }
    >
      {tab === 'goals' ? <GoalsTab /> : <HabitsTab />}
    </PageScaffold>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded px-3 py-1 text-sm font-medium transition-colors',
        active
          ? 'bg-elevated text-foreground'
          : 'text-muted hover:text-foreground'
      )}
    >
      {children}
    </button>
  );
}

function GoalsTab() {
  const { data: goals, isLoading } = useGoals();
  const { data: milestones } = useMilestones();
  const createGoal = useCreateGoal();
  const deleteGoal = useDeleteGoal();
  const toggleMs = useToggleMilestone();
  const [open, setOpen] = useState(false);

  if (isLoading)
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
    );

  if ((goals?.length ?? 0) === 0)
    return (
      <>
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Set a long-term goal and break it into milestones."
          action={<Button onClick={() => setOpen(true)}>Create a goal</Button>}
        />
        <GoalDialog
          open={open}
          onOpenChange={setOpen}
          onSubmit={(v) => createGoal.mutate(v)}
        />
      </>
    );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New goal
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {goals?.map((g) => {
          const ms = (milestones ?? []).filter((m) => m.goal_id === g.id);
          const doneCount = ms.filter((m) => m.done).length;
          const progress =
            ms.length > 0
              ? Math.round((doneCount / ms.length) * 100)
              : g.progress;
          return (
            <Card key={g.id}>
              <CardHeader className="flex-row items-start justify-between">
                <div>
                  <CardTitle>{g.title}</CardTitle>
                  {g.category ? (
                    <Badge variant="accent" className="mt-1">
                      {g.category}
                    </Badge>
                  ) : null}
                </div>
                <button
                  onClick={() => deleteGoal.mutate(g.id)}
                  className="text-subtle hover:text-danger"
                  aria-label="Delete goal"
                >
                  <Trash2 className="size-4" />
                </button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs text-muted">
                    <span>Progress</span>
                    <span className="tabular">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
                {ms.length > 0 ? (
                  <ul className="space-y-1">
                    {ms.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Checkbox
                          checked={m.done}
                          onChange={(done) =>
                            toggleMs.mutate({ id: m.id, done })
                          }
                          aria-label={m.title}
                        />
                        <span
                          className={m.done ? 'text-subtle line-through' : ''}
                        >
                          {m.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-subtle">No milestones yet.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <GoalDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(v) => createGoal.mutate(v)}
      />
    </div>
  );
}

function HabitsTab() {
  const { data: habits, isLoading } = useHabits();
  const { data: stats } = useHabitStats();
  const { data: todayLogs } = useTodayHabitLogs();
  const createHabit = useCreateHabit();
  const deleteHabit = useDeleteHabit();
  const toggle = useToggleHabit();
  const [name, setName] = useState('');

  const streakByHabit = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of stats ?? []) m.set(s.habit_id, s.current_streak);
    return m;
  }, [stats]);

  const doneSet = useMemo(() => new Set(todayLogs ?? []), [todayLogs]);

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    createHabit.mutate({ name: name.trim() });
    setName('');
  }

  if (isLoading)
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit (e.g. Read 20 pages)…"
        />
        <Button type="submit" size="icon" aria-label="Add habit">
          <Plus className="size-5" />
        </Button>
      </form>

      {(habits?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits yet"
          description="Add a habit above and check it off daily to build a streak."
        />
      ) : (
        <div className="space-y-2">
          {habits?.map((h) => {
            const done = doneSet.has(h.id);
            const streak = streakByHabit.get(h.id) ?? 0;
            return (
              <Card key={h.id} className="group flex items-center gap-3 p-3">
                <button
                  onClick={() => toggle.mutate({ habitId: h.id, done: !done })}
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-fast',
                    done
                      ? 'border-transparent bg-accent text-accent-foreground'
                      : 'border-border text-transparent hover:border-accent'
                  )}
                  aria-label={done ? 'Mark not done' : 'Mark done'}
                  style={done && h.color ? { background: h.color } : undefined}
                >
                  <Check className="size-5" strokeWidth={3} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{h.name}</p>
                  <p className="text-xs text-muted">
                    {done ? 'Done today' : 'Not done yet'}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Flame
                    className={cn(
                      'size-4',
                      streak > 0 ? 'text-warning' : 'text-subtle'
                    )}
                  />
                  <span className="tabular font-medium">{streak}</span>
                </div>
                <button
                  onClick={() => deleteHabit.mutate(h.id)}
                  className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                  aria-label="Delete habit"
                >
                  <Trash2 className="size-4" />
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function GoalDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: GoalInsert) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      category: category || null,
      description: description || null,
    });
    setTitle('');
    setCategory('');
    setDescription('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              placeholder="Land a summer internship"
            />
          </Field>
          <Field label="Category">
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Career"
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this matters…"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create goal</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
