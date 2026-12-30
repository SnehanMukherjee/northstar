import { cn } from '@/lib/utils';

interface PageScaffoldProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared page layout every module uses, so modules feel identical to navigate.
 * Mobile-first: comfortable padding, single column; the grid widens on desktop
 * wherever a module opts in via `children`.
 */
export function PageScaffold({
  title,
  description,
  actions,
  children,
  className,
}: PageScaffoldProps) {
  return (
    <div className="mx-auto w-full max-w-6xl animate-fade-in px-4 py-6 md:px-8 md:py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="text-sm text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>
      <div className={cn(className)}>{children}</div>
    </div>
  );
}
