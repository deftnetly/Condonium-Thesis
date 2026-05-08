import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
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

  const login = async (email: string, password: string): Promise<boolean> => {
    if (!supabase) {
      console.error(supabaseConfigError);
      return false;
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
        return false;
      }

      const profile = await getProfile(data.user.id, data.user.email);

      if (!profile) {
        await supabase.auth.signOut();
        return false;
      }

      setUser(profile);
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async () => {
    await supabase?.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated: !!user, loading, configError: supabaseConfigError }}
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
