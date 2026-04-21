import { mockTowers, REGIONS, type Region, type Tower } from './mockData';

export type TowerRegionStats = {
  region: Region;
  population: number;
  occupancyRate: number;
  towers: number;
  units: number;
  occupiedUnits: number;
};

export function getTowerRegionStats(towers: Tower[] = mockTowers): TowerRegionStats[] {
  return REGIONS.map((region) => {
    const regionTowers = towers.filter((tower) => tower.region === region);
    const units = regionTowers.reduce((sum, tower) => sum + tower.units, 0);
    const occupiedUnits = regionTowers.reduce((sum, tower) => sum + tower.occupiedUnits, 0);

    return {
      region,
      population: Math.round(occupiedUnits * 3.5),
      occupancyRate: units > 0 ? (occupiedUnits / units) * 100 : 0,
      towers: regionTowers.length,
      units,
      occupiedUnits
    };
  });
}

export function getTowerStatsForRegion(region: Region | 'All', towers: Tower[] = mockTowers) {
  const stats = getTowerRegionStats(towers);
  const displayedStats = region === 'All'
    ? stats
    : stats.filter((item) => item.region === region);

  const population = displayedStats.reduce((sum, item) => sum + item.population, 0);
  const towersCount = displayedStats.reduce((sum, item) => sum + item.towers, 0);
  const units = displayedStats.reduce((sum, item) => sum + item.units, 0);
  const occupiedUnits = displayedStats.reduce((sum, item) => sum + item.occupiedUnits, 0);

  return {
    displayedStats,
    population,
    towers: towersCount,
    units,
    occupiedUnits,
    occupancyRate: units > 0 ? (occupiedUnits / units) * 100 : 0
  };
}
