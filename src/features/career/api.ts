import { supabase } from '@/lib/supabase';
import type { Tables, InsertDto, UpdateDto } from '@/types/database.types';

export type Application = Tables<'applications'>;
export type ApplicationInsert = Omit<InsertDto<'applications'>, 'user_id'>;
export type ApplicationUpdate = UpdateDto<'applications'>;
export type Project = Tables<'projects'>;
export type ProjectInsert = Omit<InsertDto<'projects'>, 'user_id'>;
export type Skill = Tables<'skills'>;
export type SkillInsert = Omit<InsertDto<'skills'>, 'user_id'>;

export async function fetchApplications(): Promise<Application[]> {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function createApplication(
  userId: string,
  a: ApplicationInsert
): Promise<Application> {
  const { data, error } = await supabase
    .from('applications')
    .insert({ ...a, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateApplication(
  id: string,
  patch: ApplicationUpdate
): Promise<Application> {
  const { data, error } = await supabase
    .from('applications')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteApplication(id: string): Promise<void> {
  const { error } = await supabase.from('applications').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createProject(
  userId: string,
  p: ProjectInsert
): Promise<Project> {
  const { data, error } = await supabase
    .from('projects')
    .insert({ ...p, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchSkills(): Promise<Skill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createSkill(
  userId: string,
  s: SkillInsert
): Promise<Skill> {
  const { data, error } = await supabase
    .from('skills')
    .insert({ ...s, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSkill(id: string): Promise<void> {
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw error;
}
