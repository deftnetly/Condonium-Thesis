import { supabase, supabaseConfigError } from '../lib/supabase';
import type { User } from './mockData';

export async function getUsers(): Promise<User[]> {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  }

  const { data, error } = await supabase.rpc('admin_list_users');

  if (error) {
    if (error.code === 'PGRST202') {
      throw new Error('Run supabase/admin_profile_access.sql in the Supabase SQL Editor to set up User Management.');
    }
    throw new Error(error.message);
  }

  return (data ?? []).map((profile) => ({
    id: profile.id,
    name: profile.name,
    role: profile.role,
    createdAt: profile.created_at,
    email: profile.email,
  }));
}
