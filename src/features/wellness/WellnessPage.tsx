import { HeartPulse } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function WellnessPage() {
  return (
    <ModulePlaceholder
      title="Wellness"
      icon={HeartPulse}
      description="Workouts, nutrition, sleep, and more."
    />
  );
}
