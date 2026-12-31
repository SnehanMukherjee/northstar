import { supabase } from '@/lib/supabase';
import type { Tables, InsertDto, UpdateDto } from '@/types/database.types';

export type JournalEntry = Tables<'journal_entries'>;
export type JournalInsert = Omit<InsertDto<'journal_entries'>, 'user_id'>;
export type JournalUpdate = UpdateDto<'journal_entries'>;

export async function fetchEntries(): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .order('entry_date', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}

export async function createEntry(
  userId: string,
  e: JournalInsert
): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({ ...e, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEntry(
  id: string,
  patch: JournalUpdate
): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEntry(id: string): Promise<void> {
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', id);
  if (error) throw error;
}
