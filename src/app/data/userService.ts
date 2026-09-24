import { supabase, supabaseConfigError } from '../lib/supabase';
import type { User } from './mockData';

type ProfileRow = {
  id: string;
  name: string;
  role: 'admin' | 'customer';
  created_at: string;
};

export async function getUsers(): Promise<User[]> {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, role, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as ProfileRow[]).map((profile) => ({
    id: profile.id,
    name: profile.name,
    role: profile.role,
    createdAt: profile.created_at,
    // Auth email addresses are intentionally not exposed by Supabase's client API.
    email: 'Not available'
  }));
}
