import type { LucideIcon } from 'lucide-react';
import { PageScaffold } from './PageScaffold';
import { EmptyState } from '@/components/ui';

/**
 * Temporary page used for every module during Phase 0, so navigation and the
 * shell can be exercised before each module is built. Replaced per module in
 * later phases.
 */
export function ModulePlaceholder({
  title,
  icon,
  description,
}: {
  title: string;
  icon: LucideIcon;
  description?: string;
}) {
  return (
    <PageScaffold title={title} description={description}>
      <EmptyState
        icon={icon}
        title={`${title} is coming soon`}
        description="This module's foundation is in place. Features arrive in an upcoming phase."
      />
    </PageScaffold>
  );
}
