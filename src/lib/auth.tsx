import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';

export interface AppUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toAppUser(user: User | null): AppUser | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    name:
      typeof meta.name === 'string' && meta.name.trim()
        ? meta.name
        : (user.email?.split('@')[0] ?? 'User'),
    email: user.email ?? '',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toAppUser(session?.user ?? null));
    });

    supabase.auth.getSession().then(({ data }) => {
      setUser(toAppUser(data.session?.user ?? null));
      setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      throw new Error(
        error.message === 'User already registered'
          ? 'An account with this email already exists. Try signing in.'
          : error.message,
      );
    }
    const nextUser = toAppUser(data.user);
    setUser(nextUser);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error(
        error.message.toLowerCase().includes('invalid login credentials')
          ? 'Incorrect email or password. Please try again.'
          : error.message,
      );
    }
    setUser(toAppUser(data.user));
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const updateName = useCallback(
    async (name: string) => {
      const { error } = await supabase.auth.updateUser({ data: { name } });
      if (error) throw new Error(error.message);
      setUser((prev) => (prev ? { ...prev, name } : prev));
    },
    [],
  );

  const value = useMemo(
    () => ({ user, loading, signUp, signIn, signOut, updateName }),
    [user, loading, signUp, signIn, signOut, updateName],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
