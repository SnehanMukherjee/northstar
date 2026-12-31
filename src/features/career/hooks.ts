import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@/app/AuthProvider';
import { toast } from '@/components/ui';
import {
  fetchApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  fetchProjects,
  createProject,
  deleteProject,
  fetchSkills,
  createSkill,
  deleteSkill,
  type ApplicationInsert,
  type ApplicationUpdate,
  type ProjectInsert,
  type SkillInsert,
} from './api';

const K = {
  apps: ['applications'] as const,
  projects: ['projects'] as const,
  skills: ['skills'] as const,
};

export function useApplications() {
  return useQuery({ queryKey: K.apps, queryFn: fetchApplications });
}
export function useProjects() {
  return useQuery({ queryKey: K.projects, queryFn: fetchProjects });
}
export function useSkills() {
  return useQuery({ queryKey: K.skills, queryFn: fetchSkills });
}

export function useCreateApplication() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (a: ApplicationInsert) => createApplication(user!.id, a),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.apps });
      toast.success('Application added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ApplicationUpdate }) =>
      updateApplication(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: K.apps }),
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteApplication(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.apps });
      toast.success('Application removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (p: ProjectInsert) => createProject(user!.id, p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.projects });
      toast.success('Project added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.projects });
      toast.success('Project removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useCreateSkill() {
  const qc = useQueryClient();
  const user = useUser();
  return useMutation({
    mutationFn: (s: SkillInsert) => createSkill(user!.id, s),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.skills });
      toast.success('Skill added');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteSkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSkill(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K.skills });
      toast.success('Skill removed');
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
