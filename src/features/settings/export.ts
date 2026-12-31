import { supabase } from '@/lib/supabase';

/**
 * Exports all of the user's data as a single JSON file. Reads run under the
 * user's session + RLS, so only their own rows are returned. Downloaded
 * client-side — no server round trip needed for export.
 */
const EXPORT_TABLES = [
  'profiles',
  'tasks',
  'events',
  'notes',
  'courses',
  'assignments',
  'study_sessions',
  'goals',
  'goal_milestones',
  'habits',
  'habit_logs',
  'accounts',
  'transactions',
  'budgets',
  'holdings',
  'workouts',
  'workout_exercises',
  'nutrition_logs',
  'wellness_metrics',
  'journal_entries',
  'applications',
  'projects',
  'skills',
  'ai_conversations',
  'ai_messages',
] as const;

export async function exportAllData(): Promise<void> {
  const bundle: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    app: 'NORTHSTAR',
    version: 1,
  };

  for (const table of EXPORT_TABLES) {
    const { data, error } = await supabase.from(table).select('*');
    if (error) throw error;
    bundle[table] = data ?? [];
  }

  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `northstar-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
