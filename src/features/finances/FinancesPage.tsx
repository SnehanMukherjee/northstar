import { useMemo, useState } from 'react';
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  Trash2,
  PiggyBank,
} from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  EmptyState,
  Badge,
  Progress,
  Input,
  Field,
  Select,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import { formatMoney, dollarsToCents } from '@/lib/format';
import { friendlyDate } from '@/lib/dates';
import {
  useAccounts,
  useTransactions,
  useBudgets,
  useCreateAccount,
  useDeleteAccount,
  useCreateTransaction,
  useDeleteTransaction,
} from './hooks';
import { summarizeMonth, netWorth, budgetStatus } from './calc';
import type { Transaction } from './api';

export default function FinancesPage() {
  const { data: accounts, isLoading } = useAccounts();
  const { data: txns } = useTransactions();
  const { data: budgets } = useBudgets();
  const createAccount = useCreateAccount();
  const deleteAccount = useDeleteAccount();
  const createTx = useCreateTransaction();
  const deleteTx = useDeleteTransaction();

  const [txOpen, setTxOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);

  const summary = useMemo(() => summarizeMonth(txns ?? []), [txns]);
  const worth = useMemo(
    () => netWorth(accounts ?? [], txns ?? []),
    [accounts, txns]
  );
  const budgetRows = useMemo(
    () => budgetStatus(budgets ?? [], summary),
    [budgets, summary]
  );

  if (isLoading)
    return (
      <PageScaffold title="Finances">
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </PageScaffold>
    );

  const empty = (accounts?.length ?? 0) === 0 && (txns?.length ?? 0) === 0;

  return (
    <PageScaffold
      title="Finances"
      description="Income, expenses, budgets, and net worth."
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setAcctOpen(true)}>
            <Plus className="size-4" /> Account
          </Button>
          <Button onClick={() => setTxOpen(true)}>
            <Plus className="size-4" /> Transaction
          </Button>
        </div>
      }
    >
      {empty ? (
        <EmptyState
          icon={Wallet}
          title="No finances yet"
          description="Add an account and log transactions, or load demo data from Settings."
          action={
            <Button onClick={() => setAcctOpen(true)}>Add an account</Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <OverviewStat
              label="Net worth"
              value={formatMoney(worth)}
              icon={PiggyBank}
              tone="text-module-finances"
            />
            <OverviewStat
              label="Income (mo)"
              value={formatMoney(summary.income)}
              icon={TrendingUp}
              tone="text-success"
            />
            <OverviewStat
              label="Spent (mo)"
              value={formatMoney(summary.expense)}
              icon={TrendingDown}
              tone="text-danger"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              {/* Recent transactions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Recent transactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(txns?.length ?? 0) === 0 ? (
                    <p className="py-4 text-sm text-subtle">
                      No transactions yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border/60">
                      {txns?.slice(0, 12).map((t) => (
                        <TxRow
                          key={t.id}
                          t={t}
                          onDelete={() => deleteTx.mutate(t.id)}
                        />
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* Spending by category */}
              {summary.byCategory.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      Spending by category (this month)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {summary.byCategory.map((c) => {
                      const pct =
                        summary.expense > 0
                          ? (c.amount / summary.expense) * 100
                          : 0;
                      return (
                        <div key={c.category}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span>{c.category}</span>
                            <span className="tabular text-muted">
                              {formatMoney(c.amount)}
                            </span>
                          </div>
                          <Progress
                            value={pct}
                            indicatorClassName="bg-module-finances"
                          />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              ) : null}
            </div>

            <div className="space-y-5">
              {/* Accounts */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Accounts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {accounts?.map((a) => (
                    <div
                      key={a.id}
                      className="group flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-medium">{a.name}</p>
                        <Badge variant="outline">{a.type}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="tabular text-muted">
                          {formatMoney(a.opening_balance, a.currency)}
                        </span>
                        <button
                          onClick={() => deleteAccount.mutate(a.id)}
                          className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                          aria-label="Delete account"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Budgets */}
              {budgetRows.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Budgets</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {budgetRows.map((b) => (
                      <div key={b.category}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span>{b.category}</span>
                          <span
                            className={cn(
                              'tabular',
                              b.pct > 100 ? 'text-danger' : 'text-muted'
                            )}
                          >
                            {formatMoney(b.spent)} / {formatMoney(b.limit)}
                          </span>
                        </div>
                        <Progress
                          value={Math.min(b.pct, 100)}
                          indicatorClassName={
                            b.pct > 100 ? 'bg-danger' : 'bg-module-finances'
                          }
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <TransactionDialog
        open={txOpen}
        onOpenChange={setTxOpen}
        accounts={accounts ?? []}
        onSubmit={(v) => createTx.mutate(v)}
      />
      <AccountDialog
        open={acctOpen}
        onOpenChange={setAcctOpen}
        onSubmit={(v) => createAccount.mutate(v)}
      />
    </PageScaffold>
  );
}

function OverviewStat({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <div className={cn('rounded-lg bg-elevated p-2', tone)}>
          <Icon className="size-5" />
        </div>
        <div>
          <p className="font-display text-xl font-semibold tabular leading-none">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function TxRow({ t, onDelete }: { t: Transaction; onDelete: () => void }) {
  const positive = t.type === 'income';
  return (
    <li className="group flex items-center justify-between py-2 text-sm">
      <div className="min-w-0">
        <p className="truncate">{t.category ?? t.note ?? 'Transaction'}</p>
        <p className="text-xs text-subtle">{friendlyDate(t.occurred_on)}</p>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'tabular font-medium',
            positive ? 'text-success' : 'text-foreground'
          )}
        >
          {positive ? '+' : '−'}
          {formatMoney(t.amount, t.currency)}
        </span>
        <button
          onClick={onDelete}
          className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
          aria-label="Delete"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

function TransactionDialog({
  open,
  onOpenChange,
  accounts,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  accounts: { id: string; name: string }[];
  onSubmit: (v: {
    type: Transaction['type'];
    amount: number;
    category: string;
    account_id: string | null;
    occurred_on: string;
    note: string;
  }) => void;
}) {
  const [type, setType] = useState<Transaction['type']>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState('');
  const [note, setNote] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const cents = dollarsToCents(amount);
    if (cents <= 0) return;
    onSubmit({
      type,
      amount: cents,
      category: category || 'Uncategorized',
      account_id: accountId || accounts[0]?.id || null,
      occurred_on: new Date().toISOString().slice(0, 10),
      note,
    });
    setAmount('');
    setCategory('');
    setNote('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Type">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as Transaction['type'])}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Select>
            </Field>
            <Field label="Amount ($)">
              <Input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="12.50"
                autoFocus
              />
            </Field>
          </div>
          <Field label="Category">
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Food"
            />
          </Field>
          {accounts.length > 0 ? (
            <Field label="Account">
              <Select
                value={accountId || accounts[0]?.id}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
          <Field label="Note">
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type AccountType = 'cash' | 'checking' | 'savings' | 'credit' | 'investment';

function AccountDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    name: string;
    type: AccountType;
    opening_balance: number;
  }) => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [balance, setBalance] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name,
      type,
      opening_balance: dollarsToCents(balance),
    });
    setName('');
    setBalance('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New account</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Chase Checking"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Type">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as AccountType)}
              >
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
                <option value="cash">Cash</option>
                <option value="credit">Credit</option>
                <option value="investment">Investment</option>
              </Select>
            </Field>
            <Field label="Balance ($)">
              <Input
                type="number"
                step="0.01"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="0.00"
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add account</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
