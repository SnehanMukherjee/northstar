import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui';
import { MODULES } from './modules';
import { commandRegistry, type CommandEntry } from './registries';

/**
 * Global command palette (cmd/ctrl+K). Phase 0 ships navigation commands derived
 * from the module list plus any commands features register. Live data search
 * (search_all RPC) is wired in Phase 1 once the search indexes exist.
 */
export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const close = () => onOpenChange(false);

  const navCommands: CommandEntry[] = useMemo(
    () =>
      MODULES.map((m) => ({
        id: `nav:${m.id}`,
        label: `Go to ${m.label}`,
        icon: m.icon,
        group: 'Navigation',
        run: ({ navigate, close }) => {
          navigate(m.path);
          close();
        },
        keywords: [m.label, m.id],
      })),
    []
  );

  const all = [...navCommands, ...commandRegistry];
  const groups = groupBy(all, (c) => c.group ?? 'Actions');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search and jump to any part of NORTHSTAR.
        </DialogDescription>
        <Command
          label="Command palette"
          className="flex flex-col"
          loop
        >
          <div className="flex items-center gap-2 border-b border-border px-4">
            <Search className="size-4 text-muted" />
            <Command.Input
              autoFocus
              placeholder="Search or jump to…"
              className="h-12 w-full bg-transparent text-base text-foreground placeholder:text-subtle focus:outline-none md:text-sm"
            />
          </div>
          <Command.List className="max-h-[60dvh] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-muted">
              No results.
            </Command.Empty>
            {Object.entries(groups).map(([group, items]) => (
              <Command.Group
                key={group}
                heading={group}
                className="px-1 py-1 text-xs font-medium text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
              >
                {items.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`${c.label} ${(c.keywords ?? []).join(' ')}`}
                    onSelect={() => c.run({ navigate, close })}
                    className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground data-[selected=true]:bg-elevated"
                  >
                    {c.icon ? (
                      <c.icon className="size-4 text-muted" />
                    ) : null}
                    {c.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function groupBy<T>(arr: T[], key: (item: T) => string): Record<string, T[]> {
  return arr.reduce<Record<string, T[]>>((acc, item) => {
    const k = key(item);
    (acc[k] ??= []).push(item);
    return acc;
  }, {});
}
