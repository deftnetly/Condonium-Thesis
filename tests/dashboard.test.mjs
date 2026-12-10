import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const encode = source => 'data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64');
const stats = encode(fs.readFileSync(new URL('../src/app/data/towerStats.ts', import.meta.url), 'utf8')
  .replace(/import .* from '\.\/mockData';/, 'const REGIONS = ["Makati", "Manila"];')
  .replace("'./populationEstimate'", JSON.stringify(new URL('../src/app/data/populationEstimate.ts', import.meta.url).href)));
const { getDashboardStats } = await import(encode(fs.readFileSync(new URL('../src/app/data/dashboardStats.ts', import.meta.url), 'utf8')
  .replace(/import .* from '\.\/mockData';/, '')
  .replace("'./towerStats'", JSON.stringify(stats))));
const tower = (region, dataYear, units, occupiedUnits) => ({ region, dataYear, units, occupiedUnits });

test('comparison uses the previous calendar year for the same city with weighted occupancy', () => {
  const records = [tower('Manila', 2025, 100, 0), tower('Manila', 2026, 100, 50), tower('Manila', 2026, 300, 300), tower('Makati', 2025, 100, 100)];
  const stats = getDashboardStats(records, 2026, 'Manila');
  assert.equal(stats.previous.population, 0);
  assert.equal(stats.previous.occupancyRate, 0);
  assert.equal(stats.previous.towers, 1);
  assert.equal(stats.occupancyRate, 87.5);
  assert.equal(stats.population - stats.previous.population, 1330);
  const missing = getDashboardStats(records, 2025, 'Manila');
  assert.equal(missing.previous.population, null);
  assert.equal(missing.previous.occupancyRate, null);
  assert.equal(missing.previous.towers, 0);
});

test('dashboard filters by record year and city and weights occupancy by unit capacity', () => {
  const records = [tower('Makati', 2026, 100, 50), tower('Makati', 2026, 300, 300), tower('Makati', 2026, 200, null), tower('Manila', 2026, 100, 20), tower('Makati', 2025, 100, 10)];
  const stats = getDashboardStats(records, 2026, 'Makati');
  assert.equal(stats.towers, 3);
  assert.equal(stats.knownTowers, 2);
  assert.equal(stats.missingTowers, 1);
  assert.equal(stats.population, 1330);
  assert.equal(stats.occupancyRate, 87.5);
  assert.equal(stats.vacantUnits, 50);
  assert.equal(stats.unknownUnits, 200);
  assert.equal(stats.growthRate, null);
  assert.equal(stats.history.find(row => row.year === '2025').population, 38);
  assert.equal(getDashboardStats(records, 2026, 'All').towers, 4);
  assert.equal(getDashboardStats(records.slice(1), 2026, 'Makati').towers, 2);
});
test('unknown occupancy and absent years remain missing, while reported zero stays zero', () => {
  const records = [tower('Manila', 2024, 100, 10), tower('Manila', 2026, 100, null)];
  const stats = getDashboardStats(records, 2026, 'Manila');
  assert.equal(stats.population, null);
  assert.equal(stats.occupancyRate, null);
  assert.equal(stats.knownTowers, 0);
  assert.equal(stats.missingTowers, 1);
  assert.equal(stats.vacantUnits, 0);
  assert.equal(stats.history.find(row => row.year === '2025').population, null);
  const zero = getDashboardStats([tower('Manila', 2026, 100, 0)], 2026, 'All');
  assert.equal(zero.population, 0);
  assert.equal(zero.occupancyRate, 0);
  assert.equal(zero.knownTowers, 1);
  assert.equal(zero.missingTowers, 0);
});
test('annual change is computed from saved records and rounding matches tower rows', () => {
  const records = [tower('Makati', 2025, 100, 10), tower('Makati', 2026, 100, 20)];
  assert.equal(getDashboardStats(records, 2026, 'Makati').growthRate, 100);
  assert.equal(getDashboardStats([tower('Makati', 2026, 3, 2), tower('Makati', 2026, 3, 2)], 2026, 'All').population, 16);
});

test('All Years includes all saved years, respects the city filter, and has no annual growth rate', () => {
  const records = [tower('Makati', 2020, 100, 50), tower('Makati', 2026, 200, 100), tower('Manila', 2026, 300, null)];
  const all = getDashboardStats(records, 'All', 'All');
  assert.equal(all.towers, 3);
  assert.equal(all.knownTowers, 2);
  assert.equal(all.missingTowers, 1);
  assert.equal(all.units, 600);
  assert.equal(all.population, 570);
  assert.equal(all.occupancyRate, 50);
  assert.equal(all.unknownUnits, 300);
  assert.equal(all.growthRate, null);
  assert.equal(all.history.length, 7);
  assert.equal(all.history.at(-1).year, '2026');
  assert.equal(getDashboardStats(records, 'All', 'Makati').towers, 2);
  assert.equal(getDashboardStats([], 'All', 'All').towers, 0);
  assert.equal(getDashboardStats([], 'All', 'All').missingTowers, 0);
});

test('one city in All Years compares yearly population and averages in chronological order', () => {
  const records = [
    tower('Manila', 2026, 100, 20),
    tower('Manila', 2020, 100, 10),
    tower('Manila', 2026, 100, 40),
    tower('Manila', 2026, 100, null),
    tower('Manila', 2022, 100, null),
    tower('Manila', 2024, 100, 0),
    tower('Makati', 2021, 100, 100)
  ];
  const stats = getDashboardStats(records, 'All', 'Manila');
  assert.equal(stats.compareYears, true);
  assert.deepEqual(stats.yearlyComparisons, [
    { name: '2020', population: 38, averagePeoplePerTower: 38, towers: 1 },
    { name: '2022', population: null, averagePeoplePerTower: null, towers: 1 },
    { name: '2024', population: 0, averagePeoplePerTower: 0, towers: 1 },
    { name: '2026', population: 228, averagePeoplePerTower: 114, towers: 3 }
  ]);
  assert.equal(getDashboardStats(records, 2026, 'Manila').compareYears, false);
  assert.equal(getDashboardStats(records, 'All', 'All').compareYears, false);
  assert.deepEqual(getDashboardStats([], 'All', 'Manila').yearlyComparisons, []);
});
