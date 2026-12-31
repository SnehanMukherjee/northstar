import { supabase } from '@/lib/supabase';
import type {
  Tables,
  InsertDto,
  UpdateDto,
  Views,
} from '@/types/database.types';

export type Goal = Tables<'goals'>;
export type GoalInsert = Omit<InsertDto<'goals'>, 'user_id'>;
export type GoalUpdate = UpdateDto<'goals'>;
export type Milestone = Tables<'goal_milestones'>;
export type Habit = Tables<'habits'>;
export type HabitInsert = Omit<InsertDto<'habits'>, 'user_id'>;
export type HabitStat = Views<'habit_stats'>;

// ---- Goals ----
export async function fetchGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createGoal(userId: string, g: GoalInsert): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .insert({ ...g, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateGoal(id: string, patch: GoalUpdate): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase.from('goals').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchMilestones(): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('goal_milestones')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function toggleMilestone(
  id: string,
  done: boolean
): Promise<void> {
  const { error } = await supabase
    .from('goal_milestones')
    .update({ done })
    .eq('id', id);
  if (error) throw error;
}

export async function addMilestone(
  userId: string,
  goalId: string,
  title: string
): Promise<Milestone> {
  const { data, error } = await supabase
    .from('goal_milestones')
    .insert({ user_id: userId, goal_id: goalId, title })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Habits ----
export async function fetchHabits(): Promise<Habit[]> {
  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('archived', false)
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function fetchHabitStats(): Promise<HabitStat[]> {
  const { data, error } = await supabase.from('habit_stats').select('*');
  if (error) throw error;
  return data ?? [];
}

export async function createHabit(
  userId: string,
  h: HabitInsert
): Promise<Habit> {
  const { data, error } = await supabase
    .from('habits')
    .insert({ ...h, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteHabit(id: string): Promise<void> {
  const { error } = await supabase.from('habits').delete().eq('id', id);
  if (error) throw error;
}

/** Fetch today's habit_logs so the UI knows which are checked. */
export async function fetchTodayHabitLogs(dateISO: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('habit_logs')
    .select('habit_id')
    .eq('date', dateISO);
  if (error) throw error;
  return (data ?? []).map((r) => r.habit_id);
}

/** Toggle a habit for a given day (insert or delete the log). */
export async function toggleHabitLog(
  userId: string,
  habitId: string,
  dateISO: string,
  done: boolean
): Promise<void> {
  if (done) {
    const { error } = await supabase
      .from('habit_logs')
      .insert({ user_id: userId, habit_id: habitId, date: dateISO });
    if (error && error.code !== '23505') throw error; // ignore duplicate
  } else {
    const { error } = await supabase
      .from('habit_logs')
      .delete()
      .eq('habit_id', habitId)
      .eq('date', dateISO);
    if (error) throw error;
  }
}
