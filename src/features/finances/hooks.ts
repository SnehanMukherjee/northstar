import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchAccounts,
  createAccount,
  deleteAccount,
  fetchTransactions,
  createTransaction,
  deleteTransaction,
  fetchBudgets,
  createBudget,
  type AccountInsert,
  type TransactionInsert,
  type BudgetInsert,
} from './api';

const K = {
  accounts: ['accounts'] as const,
  tx: ['transactions'] as const,
  budgets: ['budgets'] as const,
};

export function useAccounts() {
  return useQuery({ queryKey: K.accounts, queryFn: fetchAccounts });
}
export function useTransactions() {
  return useQuery({ queryKey: K.tx, queryFn: fetchTransactions });
}
export function useBudgets() {
  return useQuery({ queryKey: K.budgets, queryFn: fetchBudgets });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (a: AccountInsert) => createAccount(user!.id, a),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.accounts });
      toast.success('Account added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAccount(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.accounts });
      qc.invalidateQueries({ queryKey: K.tx });
      toast.success('Account removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (t: TransactionInsert) => createTransaction(user!.id, t),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.tx });
      toast.success('Transaction added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.tx });
      toast.success('Transaction deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateBudget() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (b: BudgetInsert) => createBudget(user!.id, b),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.budgets });
      toast.success('Budget set');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
