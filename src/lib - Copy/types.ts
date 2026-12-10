export const BRIEF_SECTIONS = [
  'Project Overview',
  'Problem Statement',
  'Project Objectives',
  'Target Audience',
  'Project Scope',
  'Functional Requirements',
  'Non-functional Requirements',
  'Main Features',
  'Suggested Technology Stack',
  'Expected Outcomes',
] as const;

export type BriefSection = (typeof BRIEF_SECTIONS)[number];
export type BriefSections = Partial<Record<BriefSection, string>>;

export interface ProjectRequirements {
  name: string;
  description: string;
  category: string;
  objectives: string;
  targetAudience: string;
  features: string;
  functionalRequirements: string;
  nonFunctionalRequirements: string;
  techStack: string;
  timeline: string;
  additionalInfo: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  objectives: string;
  target_audience: string;
  features: string;
  functional_requirements: string;
  non_functional_requirements: string;
  tech_stack: string;
  timeline: string;
  additional_info: string;
  brief: BriefSections | null;
  brief_mode: 'ai' | 'demo' | null;
  created_at: string;
  updated_at: string;
}

export const PROJECT_CATEGORIES = [
  'Web Application',
  'Mobile App',
  'Desktop Software',
  'E-commerce Store',
  'Portfolio Website',
  'SaaS Platform',
  'API / Backend Service',
  'Data / Analytics',
  'Machine Learning / AI',
  'Game',
  'IoT / Hardware',
  'Automation / Scripting',
  'Academic / College Project',
  'Other',
] as const;
