import { supabase } from './supabaseClient';
import type { BriefSections, ProjectRequirements } from './types';

interface GenerateBriefResult {
  mode: 'ai' | 'demo';
  sections: BriefSections;
}

export async function generateBrief(
  requirements: ProjectRequirements,
): Promise<GenerateBriefResult> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Please sign in to generate a brief.');
  }

  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-brief`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
      },
      body: JSON.stringify(requirements),
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : 'Brief generation failed. Please try again.';
    throw new Error(message);
  }

  if (!data || typeof data.mode !== 'string' || typeof data.sections !== 'object' || data.sections === null) {
    throw new Error('The AI service returned an unexpected response. Please try again.');
  }

  return { mode: data.mode === 'ai' ? 'ai' : 'demo', sections: data.sections };
}
