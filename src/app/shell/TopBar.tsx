import { Search, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';
import { UserMenu } from './UserMenu';

interface TopBarProps {
  onOpenCommand: () => void;
  onQuickAdd: () => void;
}

/**
 * Top bar. On mobile it shows a compact brand + search trigger; on desktop it
 * adds quick-add and the AI launcher. Search opens the command palette.
 */
export function TopBar({ onOpenCommand, onQuickAdd }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-base/80 px-4 pt-safe backdrop-blur md:px-6">
      {/* Brand on mobile only (sidebar shows it on desktop) */}
      <div className="flex items-center gap-2 md:hidden">
        <Sparkles className="size-5 text-accent" />
        <span className="font-display text-base font-semibold tracking-tight">
          NORTHSTAR
        </span>
      </div>

      {/* Search / command trigger — grows to fill space on desktop */}
      <button
        type="button"
        onClick={onOpenCommand}
        className="ml-auto flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-muted transition-colors hover:text-foreground md:ml-0 md:w-72"
        aria-label="Search and commands"
      >
        <Search className="size-4" />
        <span className="hidden md:inline">Search or jump to…</span>
        <kbd className="ml-auto hidden rounded bg-elevated px-1.5 py-0.5 text-xs md:inline">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2 md:ml-0">
        <Button
          variant="secondary"
          size="sm"
          onClick={onQuickAdd}
          className="hidden md:inline-flex"
        >
          <Plus className="size-4" />
          Quick add
        </Button>
        <UserMenu />
      </div>
    </header>
  );
}
