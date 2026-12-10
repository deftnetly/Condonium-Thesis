import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExportReport, formatReportValue } from '../src/app/data/reportData.ts';

const report = buildExportReport({
  reportType: 'inventory', role: 'admin', regionName: 'Parañaque', selectedYear: 2025,
  generatedAt: '2026-12-10', totalPopulation: 0, totalTowers: 2, reportedTowers: 1, missingTowers: 1,
  averageOccupancy: 0, topRegion: 'Parañaque', displayedRegions: [], growthData: [],
  inventoryRows: [
    { name: 'Peña Residences — North Tower', region: 'Parañaque', dataYear: 2025, units: 1250, occupiedUnits: 0, occupancy: 0 },
    { name: 'Peña Residences — South Tower', region: 'Parañaque', dataYear: 2025, units: 1000, occupiedUnits: null, occupancy: null },
  ],
});

test('reports preserve names and render data years without a thousands separator', () => {
  const first = report.tables[0].rows[0];
  assert.equal(first[0], 'Peña Residences — North Tower');
  assert.equal(first[1], 'Parañaque');
  assert.deepEqual(first[2], { value: 2025, format: 'year' });
  assert.equal(formatReportValue(first[2]), '2025');
  assert.equal(formatReportValue(first[3]), '1,250');
});

test('reports preserve zero occupancy as a numeric percentage and distinguish missing data', () => {
  const [known, missing] = report.tables[0].rows;
  assert.equal(known[4], 0);
  assert.deepEqual(known[5], { value: 0, format: 'percent' });
  assert.equal(formatReportValue(known[5]), '0.0%');
  assert.deepEqual(missing.slice(4), ['Not reported', 'Not reported']);
});

test('report metadata states the population multiplier', () => {
  const method = report.metadata.find(([label]) => label === 'Method');
  assert.match(method[1], /3\.8 people per occupied unit/);
});
