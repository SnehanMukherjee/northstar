import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Target, Wallet, NotebookPen } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Input,
  Button,
  Field,
} from '@/components/ui';
import { useCreateTask } from '@/features/planner/hooks';

/**
 * Global quick-add. Fast path: capture a task inline from anywhere. Secondary
 * shortcuts jump to the right module for richer item types. (Structured-first;
 * the AI natural-language path can route through here later.)
 */
export function QuickAdd({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const createTask = useCreateTask();
  const [title, setTitle] = useState('');

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    createTask.mutate({ title: title.trim() });
    setTitle('');
    onOpenChange(false);
  }

  function go(path: string) {
    onOpenChange(false);
    navigate(path);
  }

  const shortcuts = [
    { icon: Target, label: 'Goal', path: '/goals' },
    { icon: Wallet, label: 'Transaction', path: '/finances' },
    { icon: NotebookPen, label: 'Journal', path: '/journal' },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-lg">
        <SheetHeader>
          <SheetTitle>Quick add</SheetTitle>
        </SheetHeader>

        <form onSubmit={addTask} className="space-y-3">
          <Field label="New task">
            <div className="flex gap-2">
              <Input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a task…"
              />
              <Button type="submit">
                <CheckSquare className="size-4" /> Add
              </Button>
            </div>
          </Field>
        </form>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-subtle">
            Or create
          </p>
          <div className="grid grid-cols-3 gap-2">
            {shortcuts.map((s) => (
              <button
                key={s.label}
                onClick={() => go(s.path)}
                className="flex min-h-[44px] flex-col items-center gap-1 rounded-md border border-border bg-surface px-3 py-3 text-sm transition-colors hover:bg-elevated"
              >
                <s.icon className="size-4 text-muted" />
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
