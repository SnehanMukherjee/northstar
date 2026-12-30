import { cn } from '@/lib/utils';
import { clamp } from '@/lib/format';

interface ProgressProps {
  value: number; // 0..100
  className?: string;
  indicatorClassName?: string;
}

/** Slim progress bar used for goals, budgets, grade targets. */
export function Progress({
  value,
  className,
  indicatorClassName,
}: ProgressProps) {
  const pct = clamp(value, 0, 100);
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full bg-elevated',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-accent transition-[width] duration-medium ease-standard',
          indicatorClassName
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
