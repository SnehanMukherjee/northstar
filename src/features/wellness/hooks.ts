import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchWorkouts,
  createWorkout,
  deleteWorkout,
  fetchMetrics,
  upsertMetric,
  type WorkoutInsert,
  type MetricInsert,
} from './api';

const K = {
  workouts: ['workouts'] as const,
  metrics: ['wellness_metrics'] as const,
};

export function useWorkouts() {
  return useQuery({ queryKey: K.workouts, queryFn: fetchWorkouts });
}
export function useMetrics() {
  return useQuery({ queryKey: K.metrics, queryFn: fetchMetrics });
}

export function useCreateWorkout() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (w: WorkoutInsert) => createWorkout(user!.id, w),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.workouts });
      toast.success('Workout logged');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteWorkout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWorkout(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.workouts });
      toast.success('Workout deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpsertMetric() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (m: MetricInsert) => upsertMetric(user!.id, m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.metrics });
      toast.success('Logged');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
