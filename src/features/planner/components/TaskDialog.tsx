import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  Field,
  Textarea,
  Select,
  Button,
} from '@/components/ui';
import type { Task, TaskInsert } from '../api';

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  onSubmit: (values: TaskInsert) => void;
}

const empty: TaskInsert = { title: '', priority: 'none', status: 'todo' };

/** Create/edit a task. Used by the Planner and global quick-add. */
export function TaskDialog({
  open,
  onOpenChange,
  task,
  onSubmit,
}: TaskDialogProps) {
  const [values, setValues] = useState<TaskInsert>(empty);

  useEffect(() => {
    if (task) {
      setValues({
        title: task.title,
        notes: task.notes,
        priority: task.priority,
        status: task.status,
        due_at: task.due_at,
      });
    } else {
      setValues(empty);
    }
  }, [task, open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!values.title.trim()) return;
    onSubmit(values);
    onOpenChange(false);
  }

  // datetime-local wants "yyyy-MM-ddThh:mm"; store as ISO.
  const dueLocal = values.due_at
    ? new Date(values.due_at).toISOString().slice(0, 16)
    : '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Title" htmlFor="task-title">
            <Input
              id="task-title"
              autoFocus
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="What needs to get done?"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Priority">
              <Select
                value={values.priority ?? 'none'}
                onChange={(e) =>
                  setValues({
                    ...values,
                    priority: e.target.value as Task['priority'],
                  })
                }
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Due">
              <Input
                type="datetime-local"
                value={dueLocal}
                onChange={(e) =>
                  setValues({
                    ...values,
                    due_at: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </Field>
          </div>

          <Field label="Notes">
            <Textarea
              value={values.notes ?? ''}
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              placeholder="Optional details…"
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">{task ? 'Save' : 'Add task'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
