import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/toast';

interface Errors {
  email?: string;
  password?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const isSignup = mode === 'signup';
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [nameError, setNameError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const validate = (): boolean => {
    const next: Errors = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (isSignup && password.length < 8)
      next.password = 'Password must be at least 8 characters.';
    else if (isSignup && !/[A-Za-z]/.test(password))
      next.password = 'Password must contain at least one letter.';
    else if (isSignup && !/[0-9]/.test(password))
      next.password = 'Password must contain at least one number.';
    else if (!isSignup && password.length < 8)
      next.password = 'Password must be at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (isSignup) {
      if (!name.trim() || name.trim().length < 2) {
        setNameError('Please enter your name (at least 2 characters).');
        return;
      }
      setNameError('');
    }
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isSignup) {
        await signUp(name.trim(), email.trim(), password);
        navigate('/dashboard');
      } else {
        await signIn(email.trim(), password);
        navigate('/dashboard');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="px-4 pt-8 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Logo />
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="card p-8 sm:p-10">
            <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isSignup
                ? 'Start turning your project ideas into professional briefs.'
                : 'Sign in to access your saved project briefs.'}
            </p>

            {formError ? (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {isSignup ? (
                <div>
                  <label htmlFor="name" className="label">Full name</label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    className="input-field"
                    placeholder="Ada Lovelace"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  {nameError ? <p className="error-text">{nameError}</p> : null}
                </div>
              ) : null}

              <div>
                <label htmlFor="email" className="label">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="input-field"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email ? <p className="error-text">{errors.email}</p> : null}
              </div>

              <div>
                <label htmlFor="password" className="label">Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    className="input-field pr-12"
                    placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-400 transition-colors hover:text-navy-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password ? <p className="error-text">{errors.password}</p> : null}
                {isSignup && !errors.password ? (
                  <p className="mt-1.5 text-xs text-slate-400">
                    At least 8 characters, with a letter and a number.
                  </p>
                ) : null}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isSignup ? 'Creating account...' : 'Signing in...'}
                  </>
                ) : isSignup ? (
                  'Create account'
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              {isSignup ? (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-skyblue-700 hover:underline">
                    Log in
                  </Link>
                </>
              ) : (
                <>
                  New to BriefReady?{' '}
                  <Link to="/signup" className="font-semibold text-skyblue-700 hover:underline">
                    Create an account
                  </Link>
                </>
              )}
            </p>
          </div>
          {isSignup ? (
            <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
              By creating an account you agree to use BriefReady for planning your projects.
              Your briefs stay private to your account.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  return <AuthForm mode="login" />;
}

export function SignupPage() {
  return <AuthForm mode="signup" />;
}
