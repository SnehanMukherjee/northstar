import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  isSameDay,
  addMonths,
  parseISO,
} from 'date-fns';
import { Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';
import { usePlannerItems } from '../hooks';
import type { PlannerItem } from '../api';

const kindTone: Record<string, string> = {
  task: 'bg-accent',
  event: 'bg-info',
  assignment: 'bg-module-academics',
  exam: 'bg-danger',
};

export function PlannerCalendar() {
  const { data: items, isLoading } = usePlannerItems();
  const [cursor, setCursor] = useState(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const byDay = useMemo(() => {
    const map = new Map<string, PlannerItem[]>();
    for (const it of items ?? []) {
      if (!it.when_at) continue;
      const key = format(parseISO(it.when_at), 'yyyy-MM-dd');
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(it);
    }
    return map;
  }, [items]);

  if (isLoading) return <Skeleton className="h-[480px]" />;

  return (
    <Card className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">
          {format(cursor, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-1">
          <NavBtn onClick={() => setCursor(addMonths(cursor, -1))}>
            <ChevronLeft className="size-4" />
          </NavBtn>
          <button
            onClick={() => setCursor(new Date())}
            className="rounded px-2 py-1 text-xs text-muted hover:text-foreground"
          >
            Today
          </button>
          <NavBtn onClick={() => setCursor(addMonths(cursor, 1))}>
            <ChevronRight className="size-4" />
          </NavBtn>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px text-center text-xs text-subtle">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="pb-2">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayItems = byDay.get(key) ?? [];
          return (
            <div
              key={key}
              className={cn(
                'min-h-[76px] rounded-md border border-transparent p-1.5 text-left',
                isSameMonth(day, cursor) ? 'bg-base' : 'bg-base/40',
                isToday(day) && 'border-accent/50'
              )}
            >
              <div
                className={cn(
                  'mb-1 text-xs',
                  isSameDay(day, new Date())
                    ? 'font-semibold text-accent'
                    : isSameMonth(day, cursor)
                      ? 'text-muted'
                      : 'text-subtle/50'
                )}
              >
                {format(day, 'd')}
              </div>
              <div className="space-y-0.5">
                {dayItems.slice(0, 3).map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-1 truncate text-[11px] text-foreground"
                    title={it.title}
                  >
                    <span
                      className={cn(
                        'size-1.5 shrink-0 rounded-full',
                        kindTone[it.kind] ?? 'bg-muted'
                      )}
                    />
                    <span className="truncate">{it.title}</span>
                  </div>
                ))}
                {dayItems.length > 3 ? (
                  <div className="text-[10px] text-subtle">
                    +{dayItems.length - 3} more
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        <Legend tone="bg-accent" label="Task" />
        <Legend tone="bg-info" label="Event" />
        <Legend tone="bg-module-academics" label="Assignment" />
        <Legend tone="bg-danger" label="Exam" />
      </div>
    </Card>
  );
}

function NavBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded text-muted hover:bg-elevated hover:text-foreground"
    >
      {children}
    </button>
  );
}

function Legend({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('size-2 rounded-full', tone)} />
      {label}
    </span>
  );
}
