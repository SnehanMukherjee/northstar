import { NotebookPen } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function JournalPage() {
  return (
    <ModulePlaceholder
      title="Journal"
      icon={NotebookPen}
      description="Daily journaling and reflections."
    />
  );
}
