import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, Sparkles, Info } from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/toast';
import { generateBrief } from '@/lib/ai';
import { createProject } from '@/lib/projects';
import { PROJECT_CATEGORIES, type ProjectRequirements } from '@/lib/types';

const MAX_FIELD = 4000;

const initialForm: ProjectRequirements = {
  name: '',
  description: '',
  category: '',
  objectives: '',
  targetAudience: '',
  features: '',
  functionalRequirements: '',
  nonFunctionalRequirements: '',
  techStack: '',
  timeline: '',
  additionalInfo: '',
};

interface FieldProps {
  id: keyof ProjectRequirements;
  label: string;
  required?: boolean;
  placeholder: string;
  value: string;
  error?: string;
  textarea?: boolean;
  rows?: number;
  onChange: (value: string) => void;
  hint?: string;
}

function Field({
  id,
  label,
  required,
  placeholder,
  value,
  error,
  textarea,
  rows = 3,
  onChange,
  hint,
}: FieldProps) {
  const common =
    'input-field' + (error ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '');
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : (
          <span className="ml-2 text-xs font-normal text-slate-400">optional</span>
        )}
      </label>
      {textarea ? (
        <textarea
          id={id}
          className={common + ' resize-y'}
          rows={rows}
          placeholder={placeholder}
          value={value}
          maxLength={MAX_FIELD}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          className={common}
          placeholder={placeholder}
          value={value}
          maxLength={MAX_FIELD}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error ? (
        <p className="error-text">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

export default function NewProjectPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState<ProjectRequirements>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectRequirements, string>>>({});
  const [generating, setGenerating] = useState(false);

  const set = (key: keyof ProjectRequirements) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof ProjectRequirements, string>> = {};
    if (!form.name.trim()) next.name = 'Project name is required.';
    else if (form.name.trim().length < 3) next.name = 'Project name must be at least 3 characters.';
    else if (form.name.trim().length > 120) next.name = 'Project name must be at most 120 characters.';

    if (!form.description.trim()) next.description = 'Project description is required.';
    else if (form.description.trim().length < 20)
      next.description = 'Please describe the project in at least 20 characters.';

    if (!form.category) next.category = 'Please choose a category.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast('warning', 'Please fix the highlighted fields before generating.');
      return;
    }
    setGenerating(true);
    try {
      const project = await createProject({
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        objectives: form.objectives.trim(),
        target_audience: form.targetAudience.trim(),
        features: form.features.trim(),
        functional_requirements: form.functionalRequirements.trim(),
        non_functional_requirements: form.nonFunctionalRequirements.trim(),
        tech_stack: form.techStack.trim(),
        timeline: form.timeline.trim(),
        additional_info: form.additionalInfo.trim(),
      });
      const result = await generateBrief(form);
      navigate(`/projects/${project.id}`, {
        state: { generated: { mode: result.mode, sections: result.sections } },
      });
    } catch (err) {
      toast(
        'error',
        err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
            Create New Brief
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            Describe your project below. Only the first three fields are required — the more you
            share, the more detailed your brief will be. Anything you leave out is marked as
            "Not Provided" in the brief.
          </p>
        </div>

        {generating ? (
          <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <span className="absolute h-full w-full animate-ping rounded-full bg-skyblue-200" />
              <Sparkles className="relative h-8 w-8 text-skyblue-600" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-navy-900">
                Generating your project brief
              </p>
              <p className="mt-1 text-sm text-slate-500">
                The AI is organizing your requirements. This usually takes a few seconds.
              </p>
            </div>
            <Loader2 className="h-5 w-5 animate-spin text-skyblue-600" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8" noValidate>
            <div className="rounded-xl border border-skyblue-100 bg-skyblue-50/60 px-4 py-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-skyblue-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                Signing in as {user?.name}. The generated brief will be saved to this project
                automatically.
              </p>
            </div>

            <Field
              id="name"
              label="Project name"
              required
              placeholder="e.g. Campus Event Platform"
              value={form.name}
              error={errors.name}
              onChange={set('name')}
            />

            <Field
              id="description"
              label="Project description"
              required
              textarea
              rows={4}
              placeholder="Describe your idea in a few sentences: what it is and what it should do."
              value={form.description}
              error={errors.description}
              onChange={set('description')}
            />

            <div>
              <label htmlFor="category" className="label">
                Category<span className="ml-1 text-red-500">*</span>
              </label>
              <select
                id="category"
                className={
                  'input-field' + (errors.category ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '')
                }
                value={form.category}
                onChange={(e) => set('category')(e.target.value)}
              >
                <option value="">Select a category...</option>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category ? <p className="error-text">{errors.category}</p> : null}
            </div>

            <Field
              id="objectives"
              label="Objectives"
              textarea
              placeholder="What should the project achieve? One goal per line."
              value={form.objectives}
              error={errors.objectives}
              onChange={set('objectives')}
            />

            <Field
              id="targetAudience"
              label="Target audience"
              placeholder="e.g. College students, small business owners"
              value={form.targetAudience}
              error={errors.targetAudience}
              onChange={set('targetAudience')}
            />

            <Field
              id="features"
              label="Required features"
              textarea
              placeholder="Key features you want, one per line."
              value={form.features}
              error={errors.features}
              onChange={set('features')}
            />

            <Field
              id="functionalRequirements"
              label="Functional requirements"
              textarea
              placeholder="What the system must do, one requirement per line."
              value={form.functionalRequirements}
              error={errors.functionalRequirements}
              onChange={set('functionalRequirements')}
            />

            <Field
              id="nonFunctionalRequirements"
              label="Non-functional requirements"
              textarea
              placeholder="Quality constraints: performance, security, accessibility, etc."
              value={form.nonFunctionalRequirements}
              error={errors.nonFunctionalRequirements}
              onChange={set('nonFunctionalRequirements')}
            />

            <Field
              id="techStack"
              label="Preferred technology stack"
              placeholder="e.g. React, Node.js, PostgreSQL"
              value={form.techStack}
              error={errors.techStack}
              onChange={set('techStack')}
            />

            <Field
              id="timeline"
              label="Expected timeline"
              placeholder="e.g. 8 weeks, or a target launch date"
              value={form.timeline}
              error={errors.timeline}
              onChange={set('timeline')}
            />

            <Field
              id="additionalInfo"
              label="Additional information"
              textarea
              rows={2}
              placeholder="Anything else the brief should mention."
              value={form.additionalInfo}
              error={errors.additionalInfo}
              onChange={set('additionalInfo')}
            />

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <Link to="/dashboard" className="btn-secondary order-2 sm:order-1">
                Cancel
              </Link>
              <button type="submit" className="btn-primary order-1 sm:order-2">
                <Sparkles className="h-4 w-4" />
                Generate Project Brief
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
