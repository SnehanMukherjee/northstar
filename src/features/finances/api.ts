import { supabase } from '@/lib/supabase';
import type { Tables, InsertDto, Views } from '@/types/database.types';

export type Account = Tables<'accounts'>;
export type AccountInsert = Omit<InsertDto<'accounts'>, 'user_id'>;
export type Transaction = Tables<'transactions'>;
export type TransactionInsert = Omit<InsertDto<'transactions'>, 'user_id'>;
export type Budget = Tables<'budgets'>;
export type BudgetInsert = Omit<InsertDto<'budgets'>, 'user_id'>;
export type MonthlySpending = Views<'monthly_spending'>;

export async function fetchAccounts(): Promise<Account[]> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function createAccount(
  userId: string,
  a: AccountInsert
): Promise<Account> {
  const { data, error } = await supabase
    .from('accounts')
    .insert({ ...a, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAccount(id: string): Promise<void> {
  const { error } = await supabase.from('accounts').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('occurred_on', { ascending: false })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

export async function createTransaction(
  userId: string,
  t: TransactionInsert
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...t, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchBudgets(): Promise<Budget[]> {
  const { data, error } = await supabase.from('budgets').select('*');
  if (error) throw error;
  return data ?? [];
}

export async function createBudget(
  userId: string,
  b: BudgetInsert
): Promise<Budget> {
  const { data, error } = await supabase
    .from('budgets')
    .insert({ ...b, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}
