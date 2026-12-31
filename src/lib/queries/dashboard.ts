import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Views } from '@/types/database.types';

export type DashboardToday = Views<'dashboard_today'>;

/**
 * Cross-module dashboard snapshot. Reads the dashboard_today SQL view (one row,
 * joined server-side across tasks/events/habits/goals, under RLS). Lives in the
 * shared queries layer because it spans modules — features don't import each
 * other for this.
 */
async function fetchDashboardToday(
  userId: string
): Promise<DashboardToday | null> {
  const { data, error } = await supabase
    .from('dashboard_today')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function useDashboardToday(userId: string | undefined) {
  return useQuery({
    queryKey: ['dashboard_today', userId],
    queryFn: () => fetchDashboardToday(userId!),
    enabled: Boolean(userId),
  });
}
