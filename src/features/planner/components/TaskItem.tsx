import { Trash2, Flag, Link2 } from 'lucide-react';
import { Checkbox, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { friendlyDate, isOverdue } from '@/lib/dates';
import type { Task } from '../api';

const priorityTone: Record<Task['priority'], string> = {
  urgent: 'text-danger',
  high: 'text-warning',
  medium: 'text-info',
  low: 'text-subtle',
  none: 'text-transparent',
};

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  onToggle: (done: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const done = task.status === 'done';
  const overdue = !done && isOverdue(task.due_at);

  return (
    <div className="group flex items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-elevated/60">
      <Checkbox
        checked={done}
        onChange={onToggle}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
      />
      <button
        onClick={onEdit}
        className="flex min-w-0 flex-1 flex-col items-start text-left"
      >
        <span
          className={cn(
            'truncate text-sm',
            done ? 'text-subtle line-through' : 'text-foreground'
          )}
        >
          {task.title}
        </span>
        <div className="mt-0.5 flex flex-wrap items-center gap-2">
          {task.due_at ? (
            <span
              className={cn('text-xs', overdue ? 'text-danger' : 'text-subtle')}
            >
              {friendlyDate(task.due_at)}
            </span>
          ) : null}
          {task.assignment_id ? (
            <Badge variant="info" className="gap-1">
              <Link2 className="size-3" /> Assignment
            </Badge>
          ) : null}
          {task.goal_id ? (
            <Badge variant="accent" className="gap-1">
              <Link2 className="size-3" /> Goal
            </Badge>
          ) : null}
        </div>
      </button>

      {task.priority !== 'none' ? (
        <Flag className={cn('size-4 shrink-0', priorityTone[task.priority])} />
      ) : null}

      <button
        onClick={onDelete}
        aria-label="Delete task"
        className="shrink-0 text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
