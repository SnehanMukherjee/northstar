import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  fetchEvents,
  fetchPlannerItems,
  type TaskInsert,
  type TaskUpdate,
} from './api';

const KEYS = {
  tasks: ['tasks'] as const,
  events: ['events'] as const,
  planner: ['planner_items'] as const,
};

/** Invalidate everything a task change can affect (dashboard, planner view). */
function invalidateTaskViews(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: KEYS.tasks });
  qc.invalidateQueries({ queryKey: KEYS.planner });
  qc.invalidateQueries({ queryKey: ['dashboard_today'] });
}

export function useTasks() {
  return useQuery({ queryKey: KEYS.tasks, queryFn: fetchTasks });
}

export function useEvents() {
  return useQuery({ queryKey: KEYS.events, queryFn: fetchEvents });
}

export function usePlannerItems() {
  return useQuery({ queryKey: KEYS.planner, queryFn: fetchPlannerItems });
}

export function useCreateTask() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (task: TaskInsert) => createTask(user!.id, task),
    onSuccess: () => {
      invalidateTaskViews(qc);
      toast.success('Task added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TaskUpdate }) =>
      updateTask(id, patch),
    onSuccess: () => invalidateTaskViews(qc),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      invalidateTaskViews(qc);
      toast.success('Task deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/** Toggle complete, stamping completed_at for the dashboard/analytics. */
export function useToggleTask() {
  const update = useUpdateTask();
  return (id: string, done: boolean) =>
    update.mutate({
      id,
      patch: {
        status: done ? 'done' : 'todo',
        completed_at: done ? new Date().toISOString() : null,
      },
    });
}
