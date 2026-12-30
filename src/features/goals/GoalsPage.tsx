import { Target } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function GoalsPage() {
  return (
    <ModulePlaceholder
      title="Goals & Habits"
      icon={Target}
      description="Long-term goals, daily habits, and streaks."
    />
  );
}
