import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchCourses,
  createCourse,
  deleteCourse,
  fetchAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  fetchCourseGrades,
  type CourseInsert,
  type AssignmentInsert,
  type AssignmentUpdate,
} from './api';

const K = {
  courses: ['courses'] as const,
  assignments: ['assignments'] as const,
  grades: ['course_grades'] as const,
};

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: K.courses });
  qc.invalidateQueries({ queryKey: K.assignments });
  qc.invalidateQueries({ queryKey: K.grades });
  qc.invalidateQueries({ queryKey: ['planner_items'] });
  qc.invalidateQueries({ queryKey: ['dashboard_today'] });
}

export function useCourses() {
  return useQuery({ queryKey: K.courses, queryFn: fetchCourses });
}
export function useAssignments() {
  return useQuery({ queryKey: K.assignments, queryFn: fetchAssignments });
}
export function useCourseGrades() {
  return useQuery({ queryKey: K.grades, queryFn: fetchCourseGrades });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (c: CourseInsert) => createCourse(user!.id, c),
    onSuccess: () => {
      invalidateAll(qc);
      toast.success('Course added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: () => {
      invalidateAll(qc);
      toast.success('Course removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateAssignment() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (a: AssignmentInsert) => createAssignment(user!.id, a),
    onSuccess: () => {
      invalidateAll(qc);
      toast.success('Assignment added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: AssignmentUpdate }) =>
      updateAssignment(id, patch),
    onSuccess: () => invalidateAll(qc),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAssignment(id),
    onSuccess: () => {
      invalidateAll(qc);
      toast.success('Assignment deleted');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
