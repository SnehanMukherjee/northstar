import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MODULES } from './modules';

/**
 * Mobile-only bottom tab bar — thumb-reachable primary navigation.
 * Shows the modules flagged primaryMobile plus a central quick-add button.
 * This is deliberately NOT a resized desktop sidebar.
 */
export function BottomNav({ onQuickAdd }: { onQuickAdd: () => void }) {
  const primary = MODULES.filter((m) => m.primaryMobile);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur pb-safe md:hidden"
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5 items-end">
        {primary.slice(0, 2).map((m) => (
          <NavItemMobile key={m.id} item={m} />
        ))}

        <li className="flex justify-center">
          <button
            type="button"
            onClick={onQuickAdd}
            aria-label="Quick add"
            className="mb-1 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-elevated transition-transform duration-fast ease-standard active:scale-95"
          >
            <Plus className="size-6" />
          </button>
        </li>

        {primary.slice(2, 4).map((m) => (
          <NavItemMobile key={m.id} item={m} />
        ))}
      </ul>
    </nav>
  );
}

function NavItemMobile({ item }: { item: (typeof MODULES)[number] }) {
  return (
    <li>
      <NavLink
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) =>
          cn(
            'flex min-h-[44px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors duration-fast',
            isActive ? 'text-accent' : 'text-muted'
          )
        }
      >
        <item.icon className="size-5" />
        <span className="max-w-full truncate px-1">
          {item.label.split(' ')[0]}
        </span>
      </NavLink>
    </li>
  );
}
