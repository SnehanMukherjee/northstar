import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  'aria-label'?: string;
}

/** Accessible checkbox styled to the design system. */
export function Checkbox({
  checked,
  onChange,
  className,
  ...rest
}: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-base',
        checked
          ? 'border-accent bg-accent text-accent-foreground'
          : 'border-border bg-base hover:border-muted',
        className
      )}
      {...rest}
    >
      {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
    </button>
  );
}
