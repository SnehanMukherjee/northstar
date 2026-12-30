import { Wallet } from 'lucide-react';
import { ModulePlaceholder } from '@/components/ModulePlaceholder';

export default function FinancesPage() {
  return (
    <ModulePlaceholder
      title="Finances"
      icon={Wallet}
      description="Income, expenses, budgets, and savings."
    />
  );
}
