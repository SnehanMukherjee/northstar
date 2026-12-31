import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { TopBar } from './TopBar';
import { QuickAdd } from './QuickAdd';
import { CommandPalette } from './CommandPalette';
import { Onboarding } from '@/features/onboarding/Onboarding';
import { useModKey } from '@/hooks/useKeyboardShortcut';

/**
 * The app shell. Mobile-first: content is a single scrollable column with a
 * thumb-reachable bottom nav; on desktop (md+) a persistent sidebar appears and
 * the layout becomes two columns. Global quick-add (cmd+N) and command palette
 * (cmd+K) live here so they're reachable from every screen.
 */
export function AppLayout() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useModKey('k', () => setCommandOpen((o) => !o));
  useModKey('n', () => setQuickAddOpen((o) => !o));

  return (
    <div className="flex min-h-[100dvh] bg-base text-foreground">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onOpenCommand={() => setCommandOpen(true)}
          onQuickAdd={() => setQuickAddOpen(true)}
        />
        {/* pb-safe-nav keeps content clear of the mobile bottom nav */}
        <main className="flex-1 pb-safe-nav md:pb-0">
          <Outlet />
        </main>
      </div>

      <BottomNav onQuickAdd={() => setQuickAddOpen(true)} />

      <QuickAdd open={quickAddOpen} onOpenChange={setQuickAddOpen} />
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <Onboarding />
    </div>
  );
}
