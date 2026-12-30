import { CalendarDays } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function PlannerPage() {
  return (
    <ModulePlaceholder
      title="Planner"
      icon={CalendarDays}
      description="Tasks, events, and deadlines in one timeline."
    />
  );
}
