import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2, Save } from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { Spinner } from '@/components/ui';
import { useToast } from '@/lib/toast';
import { fetchProject, updateProject } from '@/lib/projects';
import { PROJECT_CATEGORIES, type Project } from '@/lib/types';

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [objectives, setObjectives] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [features, setFeatures] = useState('');
  const [functionalRequirements, setFunctionalRequirements] = useState('');
  const [nonFunctionalRequirements, setNonFunctionalRequirements] = useState('');
  const [techStack, setTechStack] = useState('');
  const [timeline, setTimeline] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [nameError, setNameError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');
  const [categoryError, setCategoryError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchProject(id)
      .then((data) => {
        if (!active) return;
        if (data) {
          setProject(data);
          setName(data.name);
          setDescription(data.description);
          setCategory(data.category);
          setObjectives(data.objectives);
          setTargetAudience(data.target_audience);
          setFeatures(data.features);
          setFunctionalRequirements(data.functional_requirements);
          setNonFunctionalRequirements(data.non_functional_requirements);
          setTechStack(data.tech_stack);
          setTimeline(data.timeline);
          setAdditionalInfo(data.additional_info);
        } else {
          toast('error', 'Project not found.');
          navigate('/projects');
        }
      })
      .catch(() => {
        if (active) toast('error', 'Could not load the project.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navigate, toast]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    let ok = true;
    if (!name.trim() || name.trim().length < 3) {
      setNameError('Project name must be at least 3 characters.');
      ok = false;
    } else setNameError('');
    if (!description.trim() || description.trim().length < 20) {
      setDescriptionError('Please describe the project in at least 20 characters.');
      ok = false;
    } else setDescriptionError('');
    if (!category) {
      setCategoryError('Please choose a category.');
      ok = false;
    } else setCategoryError('');
    if (!ok) return;

    setSaving(true);
    try {
      await updateProject(project.id, {
        name: name.trim(),
        description: description.trim(),
        category,
        objectives: objectives.trim(),
        target_audience: targetAudience.trim(),
        features: features.trim(),
        functional_requirements: functionalRequirements.trim(),
        non_functional_requirements: nonFunctionalRequirements.trim(),
        tech_stack: techStack.trim(),
        timeline: timeline.trim(),
        additional_info: additionalInfo.trim(),
      });
      toast('success', 'Project details updated.');
      navigate(`/projects/${project.id}`);
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not save your changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <AppNavbar />
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="card">
            <Spinner label="Loading project..." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
          Edit project details
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Update the requirements for this project. You can regenerate the brief afterwards.
        </p>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6 sm:p-8" noValidate>
          <div>
            <label htmlFor="name" className="label">Project name<span className="ml-1 text-red-500">*</span></label>
            <input
              id="name"
              type="text"
              className={'input-field' + (nameError ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '')}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {nameError ? <p className="error-text">{nameError}</p> : null}
          </div>

          <div>
            <label htmlFor="description" className="label">Project description<span className="ml-1 text-red-500">*</span></label>
            <textarea
              id="description"
              rows={4}
              className={'input-field resize-y' + (descriptionError ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {descriptionError ? <p className="error-text">{descriptionError}</p> : null}
          </div>

          <div>
            <label htmlFor="category" className="label">Category<span className="ml-1 text-red-500">*</span></label>
            <select
              id="category"
              className={'input-field' + (categoryError ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '')}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select a category...</option>
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {categoryError ? <p className="error-text">{categoryError}</p> : null}
          </div>

          {(
            [
              ['Objectives', objectives, setObjectives],
              ['Target audience', targetAudience, setTargetAudience],
              ['Required features', features, setFeatures],
              ['Functional requirements', functionalRequirements, setFunctionalRequirements],
              ['Non-functional requirements', nonFunctionalRequirements, setNonFunctionalRequirements],
              ['Preferred technology stack', techStack, setTechStack],
              ['Expected timeline', timeline, setTimeline],
              ['Additional information', additionalInfo, setAdditionalInfo],
            ] as [string, string, (v: string) => void][]
          ).map(([label, value, setter]) => (
            <div key={label}>
              <label className="label">{label}</label>
              <textarea
                rows={2}
                className="input-field resize-y"
                value={value}
                onChange={(e) => setter(e.target.value)}
              />
            </div>
          ))}

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link to={`/projects/${id}`} className="btn-secondary order-2 sm:order-1">Cancel</Link>
            <button type="submit" className="btn-primary order-1 sm:order-2" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
