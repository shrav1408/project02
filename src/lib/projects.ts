import { supabase } from './supabaseClient';
import type { BriefSections, Project } from './types';

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw new Error('Could not load your projects. Please try again.');
  return (data ?? []) as Project[];
}

export async function fetchProject(id: string): Promise<Project | null> {
  const { data, error } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error('Could not load this project. Please try again.');
  return (data as Project) ?? null;
}

export async function createProject(
  input: Omit<Project, 'id' | 'user_id' | 'brief' | 'brief_mode' | 'created_at' | 'updated_at'>,
): Promise<Project> {
  const { data, error } = await supabase.from('projects').insert(input).select().single();
  if (error) throw new Error('Could not save the project. Please try again.');
  return data as Project;
}

export async function updateProject(
  id: string,
  changes: Partial<
    Pick<
      Project,
      | 'name'
      | 'description'
      | 'category'
      | 'objectives'
      | 'target_audience'
      | 'features'
      | 'functional_requirements'
      | 'non_functional_requirements'
      | 'tech_stack'
      | 'timeline'
      | 'additional_info'
      | 'brief'
      | 'brief_mode'
    >
  >,
): Promise<void> {
  const { error } = await supabase
    .from('projects')
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error('Could not save your changes. Please try again.');
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw new Error('Could not delete the project. Please try again.');
}

export function briefComplete(brief: BriefSections | null): boolean {
  return !!brief && Object.values(brief).some((v) => typeof v === 'string' && v.trim().length > 0);
}
