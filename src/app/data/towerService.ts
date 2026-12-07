import { supabase, supabaseConfigError } from '../lib/supabase';
import { REGIONS, type Region, type Tower } from './mockData';

type TowerRow = {
  id: string;
  name: string;
  region: string;
  address: string;
  floors: number;
  units: number;
  occupied_units: number | null;
  year_built: number;
};

export async function getTowerCatalog(signal: AbortSignal) {
  const { data, error } = await getSupabaseClient()
    .from('tower_catalog')
    .select('id, name, region, address, floors, units, occupancy, year')
    .order('id')
    .abortSignal(signal);

  if (error) throw error;
  return data ?? [];
}

// The existing database uses the legacy column name year_built.
// It stores the record's data year, exposed throughout the app as dataYear.

export async function getTowers(): Promise<Tower[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('towers')
    .select('id, name, region, address, floors, units, occupied_units, year_built')
    .order('name');

  if (error) {
    console.error('Failed to load towers:', error);
    throw error;
  }

  return (data ?? []).map(mapTowerRow);
}

export async function addTower(tower: Omit<Tower, 'id'>): Promise<Tower> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('towers')
    .insert({
      name: tower.name,
      region: toDatabaseRegion(tower.region),
      address: tower.address,
      floors: tower.floors,
      units: tower.units,
      occupied_units: tower.occupiedUnits,
      year_built: tower.dataYear
    })
    .select('id, name, region, address, floors, units, occupied_units, year_built')
    .single();

  if (error) {
    console.error('Failed to add tower:', error);
    throw error;
  }

  return mapTowerRow(data);
}

export async function updateTower(tower: Tower): Promise<Tower> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('towers')
    .update({
      name: tower.name,
      region: toDatabaseRegion(tower.region),
      address: tower.address,
      floors: tower.floors,
      units: tower.units,
      occupied_units: tower.occupiedUnits,
      year_built: tower.dataYear
    })
    .eq('id', tower.id)
    .select('id, name, region, address, floors, units, occupied_units, year_built')
    .single();

  if (error) {
    console.error('Failed to update tower:', error);
    throw error;
  }

  return mapTowerRow(data);
}

export async function deleteTower(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('towers')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    console.error('Failed to delete tower:', error);
    throw error;
  }

  if (!data?.some((row) => row.id === id)) {
    throw new Error('No tower was deleted. It may already have been removed, or your account may not have delete permission. Refresh the page and try again.');
  }
}

function getSupabaseClient() {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  }

  return supabase;
}

function mapTowerRow(row: TowerRow): Tower {
  return {
    id: row.id,
    name: row.name,
    region: normalizeRegion(row.region),
    address: row.address,
    floors: row.floors,
    units: row.units,
    occupiedUnits: row.occupied_units,
    dataYear: row.year_built
  };
}

function normalizeRegion(region: string): Region {
  if (region.toLowerCase() === 'paranaque') {
    return REGIONS.find((item) => item.includes('aque')) ?? 'Pasay';
  }

  return region as Region;
}

function toDatabaseRegion(region: Region) {
  return region.includes('aque') ? 'Paranaque' : region;
}
