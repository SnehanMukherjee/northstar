import { LayoutDashboard } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function DashboardPage() {
  return (
    <ModulePlaceholder
      title="Dashboard"
      icon={LayoutDashboard}
      description="Your daily command center."
    />
  );
}
