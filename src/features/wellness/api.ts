import { supabase } from '@/lib/supabase';
import type { Tables, InsertDto } from '@/types/database.types';

export type Workout = Tables<'workouts'>;
export type WorkoutInsert = Omit<InsertDto<'workouts'>, 'user_id'>;
export type WellnessMetric = Tables<'wellness_metrics'>;
export type MetricInsert = Omit<InsertDto<'wellness_metrics'>, 'user_id'>;

export async function fetchWorkouts(): Promise<Workout[]> {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .order('performed_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data ?? [];
}

export async function createWorkout(
  userId: string,
  w: WorkoutInsert
): Promise<Workout> {
  const { data, error } = await supabase
    .from('workouts')
    .insert({ ...w, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteWorkout(id: string): Promise<void> {
  const { error } = await supabase.from('workouts').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchMetrics(): Promise<WellnessMetric[]> {
  const { data, error } = await supabase
    .from('wellness_metrics')
    .select('*')
    .order('recorded_on', { ascending: false })
    .limit(120);
  if (error) throw error;
  return data ?? [];
}

export async function upsertMetric(
  userId: string,
  m: MetricInsert
): Promise<void> {
  const { error } = await supabase
    .from('wellness_metrics')
    .upsert(
      { ...m, user_id: userId },
      { onConflict: 'user_id,metric,recorded_on' }
    );
  if (error) throw error;
}
