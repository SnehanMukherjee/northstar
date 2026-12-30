import { PlusCircle } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  EmptyState,
} from '@/components/ui';
import { quickAddRegistry } from './registries';

/**
 * Global quick-add. During Phase 0 the registry is empty, so this shows an empty
 * state. As modules land (Phase 1+), each registers a creatable type and this
 * sheet lists them — no edits to the shell required.
 *
 * Mobile: bottom sheet. Desktop: also fine as a bottom sheet for a focused task;
 * can switch to side="right" later if preferred.
 */
export function QuickAdd({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const entries = quickAddRegistry;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-lg">
        <SheetHeader>
          <SheetTitle>Quick add</SheetTitle>
        </SheetHeader>

        {entries.length === 0 ? (
          <EmptyState
            icon={PlusCircle}
            title="Nothing to add yet"
            description="Creatable item types appear here as modules are built (tasks, events, transactions, and more)."
          />
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {entries.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-md border border-border bg-surface px-3 py-3 text-sm font-medium transition-colors hover:bg-elevated"
                  // Phase 1 will lazy-load e.load() into a form.
                >
                  <e.icon className="size-4 text-muted" />
                  {e.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
  );
}
