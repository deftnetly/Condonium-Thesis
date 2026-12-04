import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  createdAt: string;
}

export const profileNameMaxLength = 100;

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; needsEmailConfirmation?: boolean }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  updateProfileName: (name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
  configError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type ProfileRow = {
  id: string;
  name: string;
  role: 'admin' | 'customer';
  created_at: string;
};

function withTimeout<T>(promise: Promise<T>, label: string, timeoutMs = 10000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error(`${label} timed out. Please check your Supabase connection and policies.`));
    }, timeoutMs);

    promise
      .then(resolve)
      .catch(reject)
      .finally(() => window.clearTimeout(timeout));
  });
}

async function getProfile(userId: string, email: string): Promise<User | null> {
  if (!supabase) {
    console.error(supabaseConfigError);
    return null;
  }

  const { data, error } = await withTimeout(
    supabase
      .from('profiles')
      .select('id, name, role, created_at')
      .eq('id', userId)
      .single(),
    'Profile request'
  );

  const profile = data as ProfileRow | null;

  if (error || !profile) {
    console.error('Profile load failed:', error);
    return null;
  }

  return {
    id: profile.id,
    email,
    name: profile.name,
    role: profile.role,
    createdAt: profile.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user;

      if (sessionUser?.email) {
        const profile = await getProfile(sessionUser.id, sessionUser.email);
        setUser(profile);
      }

      setLoading(false);
    }

    loadSession();

    const authListener = supabase?.auth.onAuthStateChange(async (_event, session) => {
      const sessionUser = session?.user;

      if (!sessionUser?.email) {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      authListener?.data.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      console.error(supabaseConfigError);
      return { success: false, error: supabaseConfigError ?? 'Supabase is not configured.' };
    }

    try {
      const { data, error } = await withTimeout(
        supabase.auth.signInWithPassword({
          email,
          password,
        }),
        'Sign in request'
      );

      if (error || !data.user?.email) {
        console.error('Login failed:', error);
        return { success: false, error: error?.message ?? 'Invalid email or password.' };
      }

      const profile = await getProfile(data.user.id, data.user.email);

      if (!profile) {
        await supabase.auth.signOut();
        return {
          success: false,
          error: 'Login worked, but no matching profile was found. Check the profiles table for this user.',
        };
      }

      setUser(profile);
      return { success: true };
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unable to sign in. Please try again.',
      };
    }
  };

  const sendPasswordReset = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      console.error(supabaseConfigError);
      return { success: false, error: supabaseConfigError ?? 'Supabase is not configured.' };
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      return { success: false, error: 'Enter your email address first.' };
    }

    try {
      const siteUrl = import.meta.env.VITE_SITE_URL?.trim() || window.location.origin;
      const redirectTo = new URL('/reset-password', siteUrl).href;
      const { error } = await withTimeout(
        supabase.auth.resetPasswordForEmail(trimmedEmail, { redirectTo }),
        'Password reset request'
      );

      if (error) {
        console.error('Password reset failed:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Password reset failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unable to send password reset email.',
      };
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; needsEmailConfirmation?: boolean }> => {
    if (!supabase) {
      console.error(supabaseConfigError);
      return { success: false, error: supabaseConfigError ?? 'Supabase is not configured.' };
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      return { success: false, error: 'Enter your name.' };
    }

    try {
      const { data, error } = await withTimeout(
        supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              name: trimmedName,
              role: 'customer',
            },
          },
        }),
        'Sign up request'
      );

      if (error || !data.user?.email) {
        console.error('Signup failed:', error);
        return { success: false, error: error?.message ?? 'Unable to create user account.' };
      }

      const profilePayload = {
        id: data.user.id,
        name: trimmedName,
        role: 'customer' as const,
      };

      if (data.session) {
        const { error: profileError } = await withTimeout(
          supabase.from('profiles').upsert(profilePayload, { onConflict: 'id' }),
          'Profile creation request'
        );

        if (profileError) {
          console.error('Profile creation failed:', profileError);
          return {
            success: false,
            error: `Account created, but the profile was not saved: ${profileError.message}`,
          };
        }

        const profile = await getProfile(data.user.id, data.user.email);

        if (profile) {
          setUser(profile);
        }

        return { success: true };
      }

      return { success: true, needsEmailConfirmation: true };
    } catch (error) {
      console.error('Signup failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unable to create user account.',
      };
    }
  };

  const updateProfileName = async (name: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) return { success: false, error: supabaseConfigError ?? 'Supabase is not configured.' };
    if (user?.role !== 'customer') return { success: false, error: 'Sign in with a user account to edit your profile.' };

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > profileNameMaxLength) {
      return { success: false, error: `Enter a display name between 1 and ${profileNameMaxLength} characters.` };
    }

    try {
      const { data, error } = await withTimeout(
        supabase.from('profiles')
          .update({ name: trimmedName })
          .eq('id', user.id)
          .select('id, name')
          .maybeSingle(),
        'Profile update',
      );
      if (error) return { success: false, error: error.message };
      if (!data) return { success: false, error: 'Your profile could not be updated. Sign in again and retry.' };

      setUser(current => current?.id === data.id ? { ...current, name: data.name } : current);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unable to save your profile.' };
    }
  };

  const logout = async () => {
    await supabase?.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, signup, sendPasswordReset, updateProfileName, logout, isAuthenticated: !!user, loading, configError: supabaseConfigError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
