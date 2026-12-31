import { describe, it, expect } from 'vitest';
import { summarizeMonth, netWorth, budgetStatus } from './calc';
import type { Transaction, Account, Budget } from './api';

const today = new Date().toISOString();

function tx(partial: Partial<Transaction>): Transaction {
  return {
    id: 'x',
    user_id: 'u',
    account_id: null,
    type: 'expense',
    amount: 0,
    currency: 'USD',
    category: null,
    occurred_on: today.slice(0, 10),
    note: null,
    created_at: today,
    updated_at: today,
    ...partial,
  };
}

describe('summarizeMonth', () => {
  it('splits income and expense and computes net + savings rate', () => {
    const s = summarizeMonth([
      tx({ type: 'income', amount: 100000 }),
      tx({ type: 'expense', amount: 40000, category: 'Food' }),
      tx({ type: 'expense', amount: 10000, category: 'Food' }),
    ]);
    expect(s.income).toBe(100000);
    expect(s.expense).toBe(50000);
    expect(s.net).toBe(50000);
    expect(s.savingsRate).toBeCloseTo(0.5);
    expect(s.byCategory[0]).toEqual({ category: 'Food', amount: 50000 });
  });

  it('handles zero income without dividing by zero', () => {
    const s = summarizeMonth([tx({ type: 'expense', amount: 500 })]);
    expect(s.savingsRate).toBe(0);
  });
});

describe('netWorth', () => {
  it('adds opening balances and net transaction flow', () => {
    const accounts: Account[] = [
      {
        id: 'a',
        user_id: 'u',
        name: 'Checking',
        type: 'checking',
        currency: 'USD',
        opening_balance: 100000,
        created_at: today,
        updated_at: today,
      },
    ];
    const txns = [
      tx({ type: 'income', amount: 50000 }),
      tx({ type: 'expense', amount: 20000 }),
    ];
    expect(netWorth(accounts, txns)).toBe(130000);
  });
});

describe('budgetStatus', () => {
  it('computes spent vs limit percentage for the month', () => {
    const budgets: Budget[] = [
      {
        id: 'b',
        user_id: 'u',
        category: 'Food',
        month: new Date().toISOString().slice(0, 10),
        limit_amount: 30000,
        created_at: today,
      },
    ];
    const summary = summarizeMonth([
      tx({ type: 'expense', amount: 15000, category: 'Food' }),
    ]);
    const status = budgetStatus(budgets, summary);
    expect(status[0].spent).toBe(15000);
    expect(status[0].pct).toBeCloseTo(50);
  });
});
