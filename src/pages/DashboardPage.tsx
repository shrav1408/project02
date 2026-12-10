import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  FolderKanban,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Clock,
} from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { EmptyState, Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { fetchProjects } from '@/lib/projects';
import type { Project } from '@/lib/types';
import { useToast } from '@/lib/toast';

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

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

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const completed = projects.filter((p) => p.brief).length;
  const drafts = projects.length - completed;

  const stats = [
    { label: 'Total projects', value: projects.length, icon: FolderKanban },
    { label: 'Briefs generated', value: completed, icon: CheckCircle2 },
    { label: 'Drafts without brief', value: drafts, icon: Clock },
  ];

  const quickActions = [
    {
      to: '/new-project',
      icon: FilePlus2,
      title: 'Create New Brief',
      text: 'Describe a new project idea and generate its brief.',
    },
    {
      to: '/projects',
      icon: FolderKanban,
      title: 'My Projects',
      text: 'Browse, search and manage your saved briefs.',
    },
    {
      to: '/profile',
      icon: FileText,
      title: 'Profile',
      text: 'View and update your personal information.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Here is an overview of your project briefs.
            </p>
          </div>
          <Link to="/new-project" className="btn-primary self-start sm:self-auto">
            <Sparkles className="h-4 w-4" />
            New Brief
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-skyblue-50">
                <Icon className="h-5 w-5 text-skyblue-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-navy-900">{value}</p>
                <p className="text-xs font-medium text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2" aria-label="Recently created briefs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-navy-900">
                Recently created briefs
              </h2>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-sm font-semibold text-skyblue-700 hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {loading ? (
              <div className="card">
                <Spinner label="Loading your briefs..." />
              </div>
            ) : projects.length === 0 ? (
              <EmptyState
                title="No briefs yet"
                description="Create your first project brief and it will show up here."
                action={
                  <Link to="/new-project" className="btn-primary">
                    <FilePlus2 className="h-4 w-4" />
                    Create New Brief
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {projects.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/projects/${p.id}`}
                      className="card flex items-center justify-between gap-4 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-semibold text-navy-900">
                          {p.name}
                        </p>
                        <p className="mt-0.5 truncate text-sm text-slate-500">
                          {p.category} · {timeAgo(p.updated_at)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          p.brief
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {p.brief ? 'Brief ready' : 'Draft'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Quick actions">
            <h2 className="mb-4 font-display text-lg font-semibold text-navy-900">Quick actions</h2>
            <div className="space-y-3">
              {quickActions.map(({ to, icon: Icon, title, text }) => (
                <Link
                  key={to}
                  to={to}
                  className="card group flex items-start gap-4 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 transition-colors group-hover:bg-navy-800">
                    <Icon className="h-5 w-5 text-skyblue-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-900">{title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{text}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
