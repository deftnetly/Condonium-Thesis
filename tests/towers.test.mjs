import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { parseTowerForm, towerErrorMessage } from '../src/app/data/towerValidation.mjs';

const form = { name: ' Sample Tower ', region: 'Makati', address: '', floors: '30', units: '749', dataYear: '2020', occupancyMode: 'percent', occupancy: '55' };
test('percentage estimates round to whole units; zero and full occupancy are valid', () => {
  assert.equal(parseTowerForm(form).occupiedUnits, 412);
  assert.equal(parseTowerForm({ ...form, occupancy: '0' }).occupiedUnits, 0);
  assert.equal(parseTowerForm({ ...form, occupancy: '100' }).occupiedUnits, 749);
  assert.equal(parseTowerForm({ ...form, occupancy: '62.5' }).occupiedUnits, 468);
  assert.equal(parseTowerForm(form).name, 'Sample Tower');
  assert.equal(parseTowerForm(form).dataYear, 2020);
});
test('unknown occupancy is distinct from zero and can be edited back to a count', () => {
  assert.equal(parseTowerForm({ ...form, occupancyMode: 'unknown', occupancy: '' }).occupiedUnits, null);
  assert.equal(parseTowerForm({ ...form, occupancyMode: 'units', occupancy: '0' }).occupiedUnits, 0);
  assert.equal(parseTowerForm({ ...form, occupancyMode: 'units', occupancy: '350' }).occupiedUnits, 350);
});
test('reject invalid capacity, occupancy, names, and incomplete required fields', () => {
  for (const changes of [{ units: '0' }, { units: '-1' }, { units: '1.5' }, { occupancy: '' }, { occupancy: '101' }, { occupancy: '-1' }, { occupancy: 'Infinity' }, { occupancyMode: 'units', occupancy: '750' }, { occupancyMode: 'units', occupancy: '2.5' }, { name: ' ' }, { floors: '' }, { dataYear: '' }]) {
    assert.throws(() => parseTowerForm({ ...form, ...changes }), JSON.stringify(changes));
  }
});
const catalogSource = new URL('../supabase/private/towerCatalog.json', import.meta.url);
test('catalog retains all eight cities and estimate years without inventing missing capacity', {
  skip: !fs.existsSync(catalogSource) && 'Local source catalog is available separately from the repository.',
}, () => {
  const catalog = JSON.parse(fs.readFileSync(catalogSource));
  assert.equal(catalog.length, 272);
  assert.equal(new Set(catalog.map(row => row.region)).size, 8);
  assert.deepEqual([...new Set(catalog.map(row => row.year))].sort(), [2020, 2021, 2022, 2023, 2024, 2025, 2026]);
  assert.ok(catalog.some(row => row.units === null));
  for (const row of catalog) {
    assert.ok(row.name && row.occupancy >= 0 && row.occupancy <= 100);
    assert.ok(row.units === null || Number.isInteger(row.units) && row.units > 0);
    assert.ok(row.address?.trim(), `${row.name} has an address`);
    assert.ok(Number.isInteger(row.floors) && row.floors > 0, `${row.name} has a floor count`);
    assert.ok(row.detailsSourceNames?.length, `${row.name} records the matched source name`);
  }
  const find = (name, year) => catalog.find(row => row.name === name && row.year === year);
  assert.equal(find('Avida Towers Prime Taft (T3)', 2020).floors, 30);
  assert.equal(find('Avida Towers Prime Taft (T3)', 2026).floors, 28);
  assert.equal(find('Calathea Place (Marantina Tower)', 2021).floors, 8);
  assert.equal(find('Calathea Place (Marantina Tower)', 2026).floors, 12);
  const manila = catalog.filter(row => row.region === 'Manila');
  assert.equal(manila.length, 35);
  for (let year = 2020; year <= 2026; year++) assert.equal(manila.filter(row => row.year === year).length, 5);
  assert.equal(find('Celadon Park (Tower 3)', 2021).floors, 24);
  assert.equal(find('Celadon Park (Tower 3)', 2026).floors, 36);
});
test('Supabase plain-object errors remain actionable', () => {
  assert.equal(towerErrorMessage({ message: 'Connection interrupted' }), 'Connection interrupted');
  assert.match(towerErrorMessage({ code: '23503', message: 'foreign key' }), /linked records/);
  assert.match(towerErrorMessage({ code: '42501', message: 'denied' }), /permission/);
});
test('deletion checks affected rows, allows repeated deletes, and preserves database errors', async () => {
  let result = { data: [], error: null };
  let selectedId;
  globalThis.__towerTestClient = { from(table) {
    assert.equal(table, 'towers');
    return { delete() { return this; }, eq(column, id) { assert.equal(column, 'id'); selectedId = id; return this; }, async select(columns) { assert.equal(columns, 'id'); return result; } };
  } };
  const source = fs.readFileSync(new URL('../src/app/data/towerService.ts', import.meta.url), 'utf8')
    .replace(/import .* from '\.\.\/lib\/supabase';/, 'const supabase = globalThis.__towerTestClient; const supabaseConfigError = null;')
    .replace(/import .* from '\.\/mockData';/, 'const REGIONS = ["Parañaque"];');
  const service = await import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
  await assert.rejects(service.deleteTower('blocked'), /No tower was deleted/);
  for (let i = 0; i < 30; i++) {
    result = { data: [{ id: String(i) }], error: null };
    await service.deleteTower(String(i));
    assert.equal(selectedId, String(i));
  }
  const failure = { code: '23503', message: 'linked row' };
  result = { data: null, error: failure };
  await assert.rejects(service.deleteTower('linked'), error => error === failure);
  delete globalThis.__towerTestClient;
});
