import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  FilePlus2,
  Trash2,
  Pencil,
  FileText,
  FolderKanban,
} from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { EmptyState, Spinner } from '@/components/ui';
import { useToast } from '@/lib/toast';
import { fetchProjects, deleteProject } from '@/lib/projects';
import { PROJECT_CATEGORIES, type Project } from '@/lib/types';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function MyProjectsPage() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch((err) => {
        toast('error', err instanceof Error ? err.message : 'Could not load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))).sort(),
    [projects],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category && p.category !== category) return false;
      const hasBrief = !!p.brief;
      if (status === 'completed' && !hasBrief) return false;
      if (status === 'draft' && hasBrief) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [projects, query, category, status]);

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.name}"? This will permanently remove the project and its brief.`)) {
      return;
    }
    setDeletingId(project.id);
    try {
      await deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      toast('success', `"${project.name}" was deleted.`);
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not delete the project.');
    } finally {
      setDeletingId(null);
    }
  };

  const hasFilters = query.trim() || category || status;

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
              My Projects
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {loading ? 'Loading...' : `${projects.length} project${projects.length === 1 ? '' : 's'} saved to your account.`}
            </p>
          </div>
          <Link to="/new-project" className="btn-primary self-start sm:self-auto">
            <FilePlus2 className="h-4 w-4" />
            New Brief
          </Link>
        </div>

        <div className="card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              className="input-field pl-10"
              placeholder="Search by name, description or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search projects"
            />
          </div>
          <div className="flex gap-3">
            <select
              className="input-field sm:w-48"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              className="input-field sm:w-40"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="completed">Brief ready</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="card">
              <Spinner label="Loading your projects..." />
            </div>
          ) : projects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Create your first project brief and it will be saved here for you to revisit anytime."
              action={
                <Link to="/new-project" className="btn-primary">
                  <FilePlus2 className="h-4 w-4" />
                  Create New Brief
                </Link>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching projects"
              description="No projects match your current search or filters. Try clearing them."
              action={
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setQuery('');
                    setCategory('');
                    setStatus('');
                  }}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <li key={p.id} className="card group flex flex-col p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-skyblue-50">
                      <FolderKanban className="h-5 w-5 text-skyblue-600" />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        p.brief ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {p.brief ? 'Brief ready' : 'Draft'}
                    </span>
                  </div>
                  <Link to={`/projects/${p.id}`} className="mt-3 block">
                    <p className="font-display text-base font-semibold text-navy-900 group-hover:text-skyblue-700">
                      {p.name}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-skyblue-700">
                      {p.category}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                      {p.description}
                    </p>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">{formatDate(p.updated_at)}</span>
                    <div className="flex gap-1.5">
                      <Link
                        to={`/projects/${p.id}/edit`}
                        aria-label={`Edit ${p.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-skyblue-50 hover:text-skyblue-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => handleDelete(p)}
                        disabled={deletingId === p.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
