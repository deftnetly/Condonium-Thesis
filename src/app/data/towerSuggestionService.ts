import { supabase, supabaseConfigError } from '../lib/supabase';
import type { Database, TowerSuggestionField, TowerSuggestionStatus } from '../lib/database.types';
import type { Tower } from './mockData';

export type TowerSuggestion = Database['public']['Tables']['tower_suggestions']['Row'] & {
  submitter?: { name: string | null } | null;
};
export type ReviewDecision = Exclude<TowerSuggestionStatus, 'pending'>;

export const suggestionFields = {
  address: { label: 'Address', value: (tower: Tower) => tower.address },
  floors: { label: 'Floors', value: (tower: Tower) => String(tower.floors) },
  units: { label: 'Total units', value: (tower: Tower) => String(tower.units) },
  occupied_units: {
    label: 'Occupied units',
    value: (tower: Tower) => tower.occupiedUnits === null ? null : String(tower.occupiedUnits),
  },
} satisfies Record<TowerSuggestionField, { label: string; value: (tower: Tower) => string | null }>;

export const suggestionStatusLabels = {
  pending: 'Pending', approved: 'Approved', rejected: 'Rejected',
} satisfies Record<TowerSuggestionStatus, string>;

export function sourceLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export const suggestionPageSize = 20;

export async function getTowerSuggestions(
  page: number, status: TowerSuggestionStatus | 'all', includeSubmitter = false,
) {
  const client = getClient();
  const columns = includeSubmitter ? '*, submitter:profiles!tower_suggestions_submitted_by_fkey(name)' : '*';
  let query = client.from('tower_suggestions').select(columns);
  if (status !== 'all') query = query.eq('status', status);
  const offset = page * suggestionPageSize;
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + suggestionPageSize);
  if (error) throw suggestionError(error);
  const rows = data ?? [];
  return { suggestions: rows.slice(0, suggestionPageSize), hasMore: rows.length > suggestionPageSize };
}

export async function submitTowerSuggestion(
  tower: Tower, field: TowerSuggestionField, proposedValue: string, reason: string, url: string | null,
) {
  const { error } = await getClient().rpc('submit_tower_suggestion', {
    p_tower_id: tower.id,
    p_data_year: tower.dataYear,
    p_field: field,
    p_original_value: suggestionFields[field].value(tower),
    p_proposed_value: proposedValue,
    p_reason: reason,
    p_source_url: url,
  });
  if (error?.code === '23505') throw new Error('You already have a pending suggestion for this field on this tower record.');
  if (error) throw suggestionError(error);
}

export async function reviewTowerSuggestion(id: string, decision: ReviewDecision, note: string) {
  const { error } = await getClient().rpc('review_tower_suggestion', {
    p_suggestion_id: id,
    p_decision: decision,
    p_note: note,
  });
  if (error) throw suggestionError(error);
}

function getClient() {
  if (!supabase) throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  return supabase;
}

function suggestionError(error: { code: string; message: string }) {
  if (['PGRST202', 'PGRST205', '42P01'].includes(error.code)) {
    return new Error('Tower suggestions are unavailable until the Supabase migration is applied.');
  }
  return new Error(error.message || 'Unable to complete the request. Please try again.');
}
