import { startOfMonth } from 'date-fns';
import type { Account, Transaction, Budget } from './api';

/** Pure finance math on integer cents. Easy to unit test. */

export interface MonthSummary {
  income: number; // cents
  expense: number; // cents
  net: number; // cents
  savingsRate: number; // 0..1
  byCategory: { category: string; amount: number }[]; // expense per category
}

function inCurrentMonth(dateISO: string): boolean {
  const d = new Date(dateISO);
  const m0 = startOfMonth(new Date());
  return d >= m0;
}

export function summarizeMonth(txns: Transaction[]): MonthSummary {
  const month = txns.filter((t) => inCurrentMonth(t.occurred_on));
  const income = month
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const expense = month
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  const catMap = new Map<string, number>();
  for (const t of month) {
    if (t.type !== 'expense') continue;
    const c = t.category ?? 'Uncategorized';
    catMap.set(c, (catMap.get(c) ?? 0) + t.amount);
  }
  const byCategory = [...catMap.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const net = income - expense;
  const savingsRate = income > 0 ? net / income : 0;
  return { income, expense, net, savingsRate, byCategory };
}

/** Net worth estimate: account opening balances + holdings, minus expenses+incomes
 *  already reflected via transactions. For v1 we use opening balances + net flow. */
export function netWorth(accounts: Account[], txns: Transaction[]): number {
  const base = accounts.reduce((s, a) => s + a.opening_balance, 0);
  const flow = txns.reduce((s, t) => {
    if (t.type === 'income') return s + t.amount;
    if (t.type === 'expense') return s - t.amount;
    return s;
  }, 0);
  return base + flow;
}

/** Spend vs budget for the current month, per category. */
export function budgetStatus(
  budgets: Budget[],
  summary: MonthSummary
): { category: string; spent: number; limit: number; pct: number }[] {
  const spentByCat = new Map(
    summary.byCategory.map((c) => [c.category, c.amount])
  );
  const m0 = startOfMonth(new Date()).toISOString().slice(0, 10);
  return budgets
    .filter((b) => b.month.slice(0, 7) === m0.slice(0, 7))
    .map((b) => {
      const spent = spentByCat.get(b.category) ?? 0;
      return {
        category: b.category,
        spent,
        limit: b.limit_amount,
        pct: b.limit_amount > 0 ? (spent / b.limit_amount) * 100 : 0,
      };
    });
}
