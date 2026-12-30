import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import { Button, EmptyState } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <PageScaffold title="Lost your way?">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="That page doesn't exist. Let's get you back on course."
        action={
          <Button asChild>
            <Link to="/">Back to Dashboard</Link>
          </Button>
        }
      />
    </PageScaffold>
  );
}
