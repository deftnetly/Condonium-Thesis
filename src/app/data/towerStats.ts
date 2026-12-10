import { REGIONS, type Region, type Tower } from './mockData';
import { estimatePopulation } from './populationEstimate';

export type TowerRegionStats = {
  region: Region;
  population: number;
  occupancyRate: number;
  towers: number;
  units: number;
  unitsWithOccupancy: number;
  occupiedUnits: number;
};

export function getTowerVacantUnits(tower: Pick<Tower, 'units' | 'occupiedUnits'>) {
  return tower.occupiedUnits === null ? null : tower.units - tower.occupiedUnits;
}

export function getTowerRegionStats(towers: Tower[] = []): TowerRegionStats[] {
  return REGIONS.map((region) => {
    const regionTowers = towers.filter((tower) => tower.region === region);
    const towersWithOccupancy = regionTowers.filter((tower) => tower.occupiedUnits !== null);
    const units = regionTowers.reduce((sum, tower) => sum + tower.units, 0);
    const unitsWithOccupancy = towersWithOccupancy.reduce((sum, tower) => sum + tower.units, 0);
    const occupiedUnits = towersWithOccupancy.reduce((sum, tower) => sum + (tower.occupiedUnits ?? 0), 0);

    return {
      region,
      population: towersWithOccupancy.reduce((sum, tower) => sum + (estimatePopulation(tower.occupiedUnits) ?? 0), 0),
      occupancyRate: unitsWithOccupancy > 0 ? (occupiedUnits / unitsWithOccupancy) * 100 : 0,
      towers: regionTowers.length,
      units,
      unitsWithOccupancy,
      occupiedUnits
    };
  });
}

export function getTowerStatsForRegion(region: Region | 'All', towers: Tower[] = []) {
  const stats = getTowerRegionStats(towers);
  const displayedStats = region === 'All'
    ? stats
    : stats.filter((item) => item.region === region);

  const population = displayedStats.reduce((sum, item) => sum + item.population, 0);
  const towersCount = displayedStats.reduce((sum, item) => sum + item.towers, 0);
  const units = displayedStats.reduce((sum, item) => sum + item.units, 0);
  const unitsWithOccupancy = displayedStats.reduce((sum, item) => sum + item.unitsWithOccupancy, 0);
  const occupiedUnits = displayedStats.reduce((sum, item) => sum + item.occupiedUnits, 0);

  return {
    displayedStats,
    population,
    towers: towersCount,
    units,
    unitsWithOccupancy,
    occupiedUnits,
    occupancyRate: unitsWithOccupancy > 0 ? (occupiedUnits / unitsWithOccupancy) * 100 : 0
  };
}
