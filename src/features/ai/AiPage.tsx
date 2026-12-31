import { PageScaffold } from '@/components/PageScaffold';
import { Card } from '@/components/ui';
import { AiChat } from './AiChat';

export default function AiPage() {
  return (
    <PageScaffold
      title="Northstar AI"
      description="Your intelligent personal assistant — it knows your data."
    >
      <Card className="flex h-[calc(100dvh-220px)] min-h-[420px] flex-col p-4">
        <AiChat />
      </Card>
    </PageScaffold>
  );
}
