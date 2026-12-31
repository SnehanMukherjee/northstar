import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchEntries,
  createEntry,
  updateEntry,
  deleteEntry,
  type JournalInsert,
  type JournalUpdate,
} from './api';

const K = { entries: ['journal_entries'] as const };

export function useEntries() {
  return useQuery({ queryKey: K.entries, queryFn: fetchEntries });
}

export function useCreateEntry() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (e: JournalInsert) => createEntry(user!.id, e),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.entries });
      toast.success('Entry saved');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: JournalUpdate }) =>
      updateEntry(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.entries });
      toast.success('Entry updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEntry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.entries });
      toast.success('Entry deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
