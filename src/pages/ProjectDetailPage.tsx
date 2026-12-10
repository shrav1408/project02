import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Save,
  RefreshCw,
  Copy,
  Download,
  Loader2,
  X,
  FileText,
} from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { BriefDocument } from '@/components/BriefDocument';
import { EmptyState, Spinner } from '@/components/ui';
import { useToast } from '@/lib/toast';
import { fetchProject, updateProject } from '@/lib/projects';
import { generateBrief } from '@/lib/ai';
import { briefToText, copyToClipboard, downloadBriefPdf } from '@/lib/export';
import type { BriefSections, Project } from '@/lib/types';

interface GeneratedState {
  mode: 'ai' | 'demo';
  sections: BriefSections;
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [brief, setBrief] = useState<BriefSections>({});
  const [briefMode, setBriefMode] = useState<'ai' | 'demo' | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    fetchProject(id)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setNotFound(true);
        } else {
          setProject(data);
          setBrief(data.brief ?? {});
          setBriefMode(data.brief_mode ?? null);
        }
      })
      .catch((err) => {
        if (active) toast('error', err instanceof Error ? err.message : 'Could not load project.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, toast]);

  // If the user just came from the submission form, show the freshly generated brief immediately.
  useEffect(() => {
    const state = location.state as { generated?: GeneratedState } | null;
    if (state?.generated && project) {
      setBrief(state.generated.sections);
      setBriefMode(state.generated.mode);
      // Persist the generated brief so it survives reloads.
      updateProject(project.id, {
        brief: state.generated.sections,
        brief_mode: state.generated.mode,
      }).catch(() => toast('warning', 'Brief generated but not saved yet. Press Save.'));
      window.history.replaceState({}, '');
    }
  }, [project, location.state, toast]);

  const handleSectionChange = useCallback((section: string, value: string) => {
    setBrief((prev) => ({ ...prev, [section]: value }));
  }, []);

  const handleSave = async () => {
    if (!project) return;
    setSaving(true);
    try {
      await updateProject(project.id, { brief, brief_mode: briefMode });
      setEditing(false);
      toast('success', 'Brief saved.');
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not save the brief.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!project) return;
    setRegenerating(true);
    try {
      const result = await generateBrief({
        name: project.name,
        description: project.description,
        category: project.category,
        objectives: project.objectives,
        targetAudience: project.target_audience,
        features: project.features,
        functionalRequirements: project.functional_requirements,
        nonFunctionalRequirements: project.non_functional_requirements,
        techStack: project.tech_stack,
        timeline: project.timeline,
        additionalInfo: project.additional_info,
      });
      setBrief(result.sections);
      setBriefMode(result.mode);
      await updateProject(project.id, { brief: result.sections, brief_mode: result.mode });
      toast(
        result.mode === 'ai' ? 'success' : 'warning',
        result.mode === 'ai'
          ? 'Brief regenerated with AI.'
          : 'Brief regenerated in demo mode (no LLM API key configured).',
      );
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not regenerate the brief.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!project) return;
    setCopying(true);
    const ok = await copyToClipboard(briefToText(project.name, project.category, brief));
    setCopying(false);
    toast(
      ok ? 'success' : 'error',
      ok ? 'Brief copied to clipboard.' : 'Copying failed. Please select the text manually.',
    );
  };

  const handleDownload = () => {
    if (!project) return;
    downloadBriefPdf(project.name, project.category, brief);
    toast('success', 'Opening the print dialog — choose "Save as PDF".');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <AppNavbar />
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="card">
            <Spinner label="Loading project..." />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="min-h-screen bg-slate-50">
        <AppNavbar />
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <EmptyState
            title="Project not found"
            description="This project may have been deleted, or it belongs to another account."
            action={
              <Link to="/projects" className="btn-primary">
                Back to My Projects
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  const hasBrief = Object.values(brief).some((v) => typeof v === 'string' && v.trim().length > 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-skyblue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Projects
        </Link>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
              {project.name}
            </h1>
            <p className="mt-1.5 text-sm font-medium uppercase tracking-wide text-skyblue-700">
              {project.category}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {editing ? (
              <>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditing(false);
                    setBrief(project.brief ?? {});
                  }}
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditing(true)}
                  disabled={!hasBrief}
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleRegenerate}
                  disabled={regenerating}
                >
                  {regenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  {regenerating ? 'Regenerating...' : 'Regenerate'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleCopy} disabled={!hasBrief || copying}>
                  <Copy className="h-4 w-4" />
                  {copying ? 'Copying...' : 'Copy'}
                </button>
                <button type="button" className="btn-primary" onClick={handleDownload} disabled={!hasBrief}>
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-6">
          {hasBrief ? (
            <BriefDocument
              sections={brief}
              mode={briefMode}
              editing={editing}
              onChange={handleSectionChange}
            />
          ) : (
            <EmptyState
              title="No brief yet"
              description="Generate a brief from this project's requirements, or edit the sections yourself."
              action={
                <button type="button" className="btn-primary" onClick={handleRegenerate} disabled={regenerating}>
                  {regenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                  {regenerating ? 'Generating...' : 'Generate Brief'}
                </button>
              }
            />
          )}
        </div>

        <section className="mt-8" aria-label="Original requirements">
          <h2 className="font-display text-lg font-semibold text-navy-900">
            Original requirements
          </h2>
          <div className="card mt-4 divide-y divide-slate-100">
            {[
              ['Description', project.description],
              ['Objectives', project.objectives],
              ['Target audience', project.target_audience],
              ['Required features', project.features],
              ['Functional requirements', project.functional_requirements],
              ['Non-functional requirements', project.non_functional_requirements],
              ['Preferred technology stack', project.tech_stack],
              ['Expected timeline', project.timeline],
              ['Additional information', project.additional_info],
            ]
              .filter(([, value]) => value && value.trim())
              .map(([label, value]) => (
                <div key={label} className="px-6 py-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-navy-800">
                    {value}
                  </p>
                </div>
              ))}
          </div>
          <div className="mt-4">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(`/projects/${project.id}/edit`)}
            >
              <Pencil className="h-4 w-4" />
              Edit project requirements
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
