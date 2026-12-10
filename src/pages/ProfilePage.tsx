import { useEffect, useState, type FormEvent } from 'react';
import { Mail, UserRound, ShieldCheck, Loader2, Save } from 'lucide-react';
import { AppNavbar } from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/toast';

export default function ProfilePage() {
  const { user, updateName, signOut } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setNameError('Please enter your name (at least 2 characters).');
      return;
    }
    setNameError('');
    setSaving(true);
    try {
      await updateName(name.trim());
      toast('success', 'Your profile has been updated.');
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  const joinedNote = 'Account details are managed through your secure sign-in.';

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNavbar />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">Profile</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          View and update your personal information.
        </p>

        <div className="card mt-8 flex items-center gap-5 p-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-800 to-navy-950 font-display text-2xl font-bold text-white">
            {user?.name?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-bold text-navy-900">{user?.name}</p>
            <p className="truncate text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="card mt-6 space-y-5 p-6 sm:p-8" noValidate>
          <div>
            <label htmlFor="name" className="label">
              <UserRound className="mr-1.5 inline h-4 w-4 text-skyblue-600" />
              Full name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              className={'input-field' + (nameError ? ' border-red-400 focus:border-red-500 focus:ring-red-200' : '')}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {nameError ? <p className="error-text">{nameError}</p> : null}
          </div>

          <div>
            <label htmlFor="email" className="label">
              <Mail className="mr-1.5 inline h-4 w-4 text-skyblue-600" />
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input-field bg-slate-50 text-slate-500"
              value={user?.email ?? ''}
              disabled
            />
            <p className="mt-1.5 text-xs text-slate-400">{joinedNote}</p>
          </div>

          <div className="rounded-xl border border-green-100 bg-green-50/70 px-4 py-3">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-green-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Your account is protected by email/password authentication, and your briefs are
              visible only to you.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition-all duration-200 hover:bg-red-50 active:scale-[0.98] disabled:opacity-60"
            >
              {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {signingOut ? 'Signing out...' : 'Sign out'}
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
