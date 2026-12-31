import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import { todayISO } from '@/lib/dates';
import {
  fetchGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  fetchMilestones,
  toggleMilestone,
  addMilestone,
  fetchHabits,
  fetchHabitStats,
  createHabit,
  deleteHabit,
  fetchTodayHabitLogs,
  toggleHabitLog,
  type GoalInsert,
  type GoalUpdate,
  type HabitInsert,
} from './api';

const K = {
  goals: ['goals'] as const,
  milestones: ['goal_milestones'] as const,
  habits: ['habits'] as const,
  habitStats: ['habit_stats'] as const,
  todayLogs: ['habit_logs', 'today'] as const,
};

export function useGoals() {
  return useQuery({ queryKey: K.goals, queryFn: fetchGoals });
}
export function useMilestones() {
  return useQuery({ queryKey: K.milestones, queryFn: fetchMilestones });
}
export function useHabits() {
  return useQuery({ queryKey: K.habits, queryFn: fetchHabits });
}
export function useHabitStats() {
  return useQuery({ queryKey: K.habitStats, queryFn: fetchHabitStats });
}
export function useTodayHabitLogs() {
  return useQuery({
    queryKey: K.todayLogs,
    queryFn: () => fetchTodayHabitLogs(todayISO()),
  });
}

export function useCreateGoal() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (g: GoalInsert) => createGoal(user!.id, g),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.goals });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
      toast.success('Goal created');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: GoalUpdate }) =>
      updateGoal(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: K.goals }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGoal(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.goals });
      qc.invalidateQueries({ queryKey: K.milestones });
      toast.success('Goal deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useToggleMilestone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      toggleMilestone(id, done),
    onSuccess: () => qc.invalidateQueries({ queryKey: K.milestones }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useAddMilestone() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: ({ goalId, title }: { goalId: string; title: string }) =>
      addMilestone(user!.id, goalId, title),
    onSuccess: () => qc.invalidateQueries({ queryKey: K.milestones }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (h: HabitInsert) => createHabit(user!.id, h),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.habits });
      qc.invalidateQueries({ queryKey: K.habitStats });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
      toast.success('Habit added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHabit(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.habits });
      qc.invalidateQueries({ queryKey: K.habitStats });
      toast.success('Habit removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useToggleHabit() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: ({ habitId, done }: { habitId: string; done: boolean }) =>
      toggleHabitLog(user!.id, habitId, todayISO(), done),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.todayLogs });
      qc.invalidateQueries({ queryKey: K.habitStats });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
