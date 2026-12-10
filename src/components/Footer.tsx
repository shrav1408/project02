import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Logo />
          <p className="text-sm text-navy-300">
            Turn raw ideas into professional project briefs.
          </p>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-navy-200">
          <a href="#features" className="transition-colors hover:text-white">Features</a>
          <a href="#how-it-works" className="transition-colors hover:text-white">How it works</a>
          <a href="#benefits" className="transition-colors hover:text-white">Benefits</a>
          <Link to="/login" className="transition-colors hover:text-white">Sign in</Link>
        </nav>
      </div>
      <div className="border-t border-navy-800/70 py-4 text-center text-xs text-navy-400">
        © {new Date().getFullYear()} BriefReady. Built for students, freelancers and project teams.
      </div>
    </footer>
  );
}
