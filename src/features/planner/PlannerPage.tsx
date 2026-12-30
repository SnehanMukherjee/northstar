import { useMemo, useState } from 'react';
import { Plus, CalendarDays, ListTodo } from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import { Button, Card, Skeleton, EmptyState, Input } from '@/components/ui';
import { isOverdue } from '@/lib/dates';
import { isToday, parseISO } from 'date-fns';
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useToggleTask,
} from './hooks';
import { TaskItem } from './components/TaskItem';
import { TaskDialog } from './components/TaskDialog';
import { PlannerCalendar } from './components/PlannerCalendar';
import type { Task, TaskInsert } from './api';

type Group = 'Overdue' | 'Today' | 'Upcoming' | 'No date';

export default function PlannerPage() {
  const { data: tasks, isLoading } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const toggle = useToggleTask();

  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [quickTitle, setQuickTitle] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const groups = useMemo(() => groupTasks(tasks ?? []), [tasks]);

  function quickAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    createTask.mutate({ title: quickTitle.trim() });
    setQuickTitle('');
  }

  function saveEdit(values: TaskInsert) {
    if (editing) updateTask.mutate({ id: editing.id, patch: values });
    else createTask.mutate(values);
    setEditing(null);
  }

  return (
    <PageScaffold
      title="Planner"
      description="Tasks, events, and academic deadlines in one place."
      actions={
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          <ToggleBtn active={view === 'list'} onClick={() => setView('list')}>
            <ListTodo className="size-4" />
          </ToggleBtn>
          <ToggleBtn
            active={view === 'calendar'}
            onClick={() => setView('calendar')}
          >
            <CalendarDays className="size-4" />
          </ToggleBtn>
        </div>
      }
    >
      {view === 'calendar' ? (
        <PlannerCalendar />
      ) : (
        <div className="space-y-5">
          <form onSubmit={quickAdd} className="flex gap-2">
            <Input
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Add a task and press Enter…"
            />
            <Button type="submit" size="icon" aria-label="Add task">
              <Plus className="size-5" />
            </Button>
          </form>

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : (tasks?.length ?? 0) === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No tasks yet"
              description="Add your first task above, or load demo data from Settings to explore."
            />
          ) : (
            <div className="space-y-5">
              {(Object.keys(groups) as Group[]).map((g) =>
                groups[g].length ? (
                  <section key={g}>
                    <h2 className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-subtle">
                      {g}{' '}
                      <span className="text-subtle/70">{groups[g].length}</span>
                    </h2>
                    <Card className="divide-y divide-border/60 p-1">
                      {groups[g].map((t) => (
                        <TaskItem
                          key={t.id}
                          task={t}
                          onToggle={(done) => toggle(t.id, done)}
                          onEdit={() => {
                            setEditing(t);
                            setDialogOpen(true);
                          }}
                          onDelete={() => deleteTask.mutate(t.id)}
                        />
                      ))}
                    </Card>
                  </section>
                ) : null
              )}
            </div>
          )}
        </div>
      )}

      <TaskDialog
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o);
          if (!o) setEditing(null);
        }}
        task={editing}
        onSubmit={saveEdit}
      />
    </PageScaffold>
  );
}

function ToggleBtn({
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
      className={
        'flex size-8 items-center justify-center rounded transition-colors ' +
        (active
          ? 'bg-elevated text-foreground'
          : 'text-muted hover:text-foreground')
      }
    >
      {children}
    </button>
  );
}

function groupTasks(tasks: Task[]): Record<Group, Task[]> {
  const result: Record<Group, Task[]> = {
    Overdue: [],
    Today: [],
    Upcoming: [],
    'No date': [],
  };
  for (const t of tasks) {
    if (t.status === 'done') continue;
    if (!t.due_at) result['No date'].push(t);
    else if (isOverdue(t.due_at)) result.Overdue.push(t);
    else if (isToday(parseISO(t.due_at))) result.Today.push(t);
    else result.Upcoming.push(t);
  }
  return result;
}
