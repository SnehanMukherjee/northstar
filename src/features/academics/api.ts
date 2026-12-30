import { supabase } from '@/lib/supabase';
import type {
  Tables,
  InsertDto,
  UpdateDto,
  Views,
} from '@/types/database.types';

export type Course = Tables<'courses'>;
export type CourseInsert = Omit<InsertDto<'courses'>, 'user_id'>;
export type Assignment = Tables<'assignments'>;
export type AssignmentInsert = Omit<InsertDto<'assignments'>, 'user_id'>;
export type AssignmentUpdate = UpdateDto<'assignments'>;
export type CourseGrade = Views<'course_grades'>;

export async function fetchCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function createCourse(
  userId: string,
  c: CourseInsert
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .insert({ ...c, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCourse(id: string): Promise<void> {
  const { error } = await supabase.from('courses').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchAssignments(): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .order('due_at', { ascending: true, nullsFirst: false });
  if (error) throw error;
  return data ?? [];
}

export async function createAssignment(
  userId: string,
  a: AssignmentInsert
): Promise<Assignment> {
  const { data, error } = await supabase
    .from('assignments')
    .insert({ ...a, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateAssignment(
  id: string,
  patch: AssignmentUpdate
): Promise<Assignment> {
  const { data, error } = await supabase
    .from('assignments')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAssignment(id: string): Promise<void> {
  const { error } = await supabase.from('assignments').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchCourseGrades(): Promise<CourseGrade[]> {
  const { data, error } = await supabase.from('course_grades').select('*');
  if (error) throw error;
  return data ?? [];
}
