import { supabase } from '@/lib/supabase';
import type {
  Tables,
  InsertDto,
  UpdateDto,
  Views,
} from '@/types/database.types';

export type Task = Tables<'tasks'>;
export type TaskInsert = Omit<InsertDto<'tasks'>, 'user_id'>;
export type TaskUpdate = UpdateDto<'tasks'>;
export type EventRow = Tables<'events'>;
export type PlannerItem = Views<'planner_items'>;

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('due_at', { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export async function createTask(
  userId: string,
  task: TaskInsert
): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...task, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTask(id: string, patch: TaskUpdate): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchEvents(): Promise<EventRow[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('start_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/** Unified timeline: tasks + events + assignment deadlines (cross-module view). */
export async function fetchPlannerItems(): Promise<PlannerItem[]> {
  const { data, error } = await supabase
    .from('planner_items')
    .select('*')
    .order('when_at', { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}
