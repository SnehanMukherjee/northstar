import { GraduationCap } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function AcademicsPage() {
  return (
    <ModulePlaceholder
      title="Academics"
      icon={GraduationCap}
      description="Courses, assignments, grades, and study planning."
    />
  );
}
