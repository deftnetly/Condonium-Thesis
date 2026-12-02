import { type Region, type Tower } from './mockData';
import { getTowerStatsForRegion } from './towerStats';

export function getDashboardStats(towers: Tower[], year: number | 'All', region: Region | 'All') {
  const summarize = (dataYear: number | 'All') => {
    const records = towers.filter(t => (dataYear === 'All' || t.dataYear === dataYear) && (region === 'All' || t.region === region));
    const stats = getTowerStatsForRegion(region, records);
    const known = records.filter(t => t.occupiedUnits !== null);
    return { ...stats, records, knownTowers: known.length, missingTowers: records.length - known.length,
      population: known.length ? stats.population : null,
      occupancyRate: stats.unitsWithOccupancy > 0 ? stats.occupancyRate : null,
      unknownUnits: stats.units - stats.unitsWithOccupancy,
      vacantUnits: stats.unitsWithOccupancy - stats.occupiedUnits };
  };
  const current = summarize(year);
  const previous = summarize(year === 'All' ? NaN : year - 1);
  const years = [...new Set(towers.map(t => t.dataYear))].sort((a, b) => a - b);
  const compareYears = year === 'All' && region !== 'All';
  const yearlyComparisons = compareYears ? years.map(dataYear => {
    const annual = summarize(dataYear);
    return {
      name: String(dataYear),
      population: annual.population,
      averagePeoplePerTower: annual.knownTowers > 0 ? Math.round((annual.population ?? 0) / annual.knownTowers) : null,
      towers: annual.towers
    };
  }).filter(row => row.towers > 0) : [];
  const lastYear = year === 'All' ? years.at(-1) ?? 2026 : year;
  const firstYear = years[0] ?? lastYear;
  const history = Array.from({ length: Math.max(0, lastYear - firstYear + 1) }, (_, i) => {
    const dataYear = firstYear + i;
    return { year: String(dataYear), population: summarize(dataYear).population };
  });
  // Incomplete occupancy cannot support a comparable annual change.
  const growthRate = year !== 'All' && current.population !== null && previous.population !== null && previous.population > 0 &&
    current.knownTowers === current.towers && previous.knownTowers === previous.towers
    ? ((current.population - previous.population) / previous.population) * 100 : null;
  return { ...current, history, growthRate, years, compareYears, yearlyComparisons, previous };
}
