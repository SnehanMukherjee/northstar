import { NavLink } from 'react-router-dom';
import { Sparkles, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MODULES } from './modules';

/** Desktop-only left navigation. Hidden on mobile (bottom nav takes over). */
export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-16 items-center gap-2 px-6">
        <Sparkles className="size-5 text-accent" />
        <span className="font-display text-lg font-semibold tracking-tight">
          NORTHSTAR
        </span>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {MODULES.map((m) => (
          <NavLink
            key={m.id}
            to={m.path}
            end={m.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-fast ease-standard',
                isActive
                  ? 'bg-elevated text-foreground'
                  : 'text-muted hover:bg-elevated/60 hover:text-foreground'
              )
            }
          >
            <m.icon className="size-4 shrink-0" />
            <span>{m.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border px-3 py-2">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-elevated text-foreground'
                : 'text-muted hover:bg-elevated/60 hover:text-foreground'
            )
          }
        >
          <Settings className="size-4 shrink-0" />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
}
