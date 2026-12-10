import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { LogOut, LayoutDashboard, FilePlus2, FolderKanban, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '@/lib/auth';

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-navy-800 md:flex">
          <a href="#overview" className="transition-colors hover:text-skyblue-700">Overview</a>
          <a href="#benefits" className="transition-colors hover:text-skyblue-700">Benefits</a>
          <a href="#features" className="transition-colors hover:text-skyblue-700">Features</a>
          <a href="#how-it-works" className="transition-colors hover:text-skyblue-700">How it works</a>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link to="/login" className="btn-secondary hidden sm:inline-flex">Log in</Link>
          <Link to="/signup" className="btn-primary">Sign up</Link>
        </div>
      </div>
    </header>
  );
}

export function AppNavbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/');
  };

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/new-project', label: 'Create New Brief', icon: FilePlus2 },
    { to: '/projects', label: 'My Projects', icon: FolderKanban },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-navy-800 lg:flex">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="transition-colors hover:text-skyblue-700">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-navy-900">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Account menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
            >
              {user?.name?.charAt(0).toUpperCase() ?? 'U'}
            </button>
            {open ? (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-10 cursor-default"
                  onClick={() => setOpen(false)}
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-card">
                  <div className="px-4 py-2 lg:hidden">
                    <p className="text-sm font-semibold text-navy-900">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  {links.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-navy-800 transition-colors hover:bg-skyblue-50"
                    >
                      <Icon className="h-4 w-4 text-skyblue-600" />
                      {label}
                    </Link>
                  ))}
                  <div className="my-1.5 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" />
                    {signingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
        {links.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-navy-700 transition-colors hover:bg-skyblue-50"
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
