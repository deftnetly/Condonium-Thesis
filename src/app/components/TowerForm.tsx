import { useRef, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { REGIONS, type Region, type Tower } from '../data/mockData';
import catalog from '../data/towerCatalog.json';
import { parseTowerForm, towerErrorMessage } from '../data/towerValidation.mjs';

export function TowerForm({ tower, onSave, onCancel, onBusyChange }: {
  tower?: Tower;
  onSave: (value: Omit<Tower, 'id'>) => Promise<unknown>;
  onCancel: () => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [form, setForm] = useState({ name: tower?.name ?? '', region: tower?.region ?? 'Makati',
    address: tower?.address ?? '', floors: tower?.floors.toString() ?? '', units: tower?.units.toString() ?? '',
    dataYear: tower?.dataYear.toString() ?? '', occupancy: tower?.occupiedUnits?.toString() ?? '',
    occupancyMode: tower?.occupiedUnits === null ? 'unknown' : 'units' });
  const [source, setSource] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const field = (key: keyof typeof form, value: string) => setForm(current => ({ ...current, [key]: value }));
  const selectClass = 'w-full rounded-md border border-border bg-card p-2 text-sm';

  return <form onSubmit={async event => {
    event.preventDefault();
    if (saving.current) return;
    setError('');
    try {
      const value = parseTowerForm(form);
      saving.current = true; setBusy(true); onBusyChange(true);
      await onSave({ ...value, region: value.region as Region });
    } catch (err) { setError(towerErrorMessage(err)); }
    finally { saving.current = false; setBusy(false); onBusyChange(false); }
  }} className="space-y-4">
    <fieldset disabled={busy} className="space-y-4">
      {!tower && <div className="space-y-2 rounded-md bg-background p-3">
        <label className="block text-sm font-medium" htmlFor="catalog-search">Choose from your documents (optional)</label>
        <Input id="catalog-search" placeholder="Search by name, city, or estimate year" value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label="Document tower" className={selectClass} value={source} onChange={e => {
          setSource(e.target.value);
          if (!e.target.value) return;
          const entry = catalog[Number(e.target.value)];
          setForm({ name: entry.name, region: entry.region as Region, units: entry.units?.toString() ?? '',
            occupancy: String(entry.occupancy), occupancyMode: 'percent', address: entry.address ?? '', floors: entry.floors?.toString() ?? '', dataYear: String(entry.year) });
        }}>
          <option value="">Enter manually or select a listed tower</option>
          {catalog.map((entry, index) => ({ entry, index })).filter(({ entry, index }) => String(index) === source ||
            `${entry.name} ${entry.region} ${entry.year}`.toLowerCase().includes(query.toLowerCase())).map(({ entry, index }) =>
            <option key={index} value={index}>{entry.region} — {entry.name} ({entry.year}: {entry.occupancy}%)</option>)}
        </select>
        <p className="text-xs text-muted-foreground">The selected year identifies the database record and its occupancy estimate. Review the values before saving.</p>
        {source !== '' && <p className="text-xs text-muted-foreground">Data Year: {catalog[Number(source)].year}. Address and floors are filled from your matching city and year dataset. Review before saving.</p>}
      </div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-2 text-sm">Tower name<Input required value={form.name} onChange={e => field('name', e.target.value)} /></label>
        <label className="space-y-2 text-sm">Region<select className={selectClass} value={form.region} onChange={e => field('region', e.target.value)}>{REGIONS.map(region => <option key={region}>{region}</option>)}</select></label>
        <label className="space-y-2 text-sm sm:col-span-2">Address (optional)<Input value={form.address} onChange={e => field('address', e.target.value)} /></label>
        <label className="space-y-2 text-sm">Floors<Input type="number" required min="1" step="1" value={form.floors} onChange={e => field('floors', e.target.value)} /></label>
        <label className="space-y-2 text-sm">Total units<Input type="number" required min="1" step="1" value={form.units} onChange={e => field('units', e.target.value)} /></label>
        <label className="space-y-2 text-sm">Occupancy entry<select className={selectClass} value={form.occupancyMode} onChange={e => {
          const mode = e.target.value;
          setForm(current => ({ ...current, occupancyMode: mode, occupancy: '' }));
        }}><option value="units">Occupied units</option><option value="percent">Estimated occupancy (%)</option><option value="unknown">Not reported</option></select></label>
        {form.occupancyMode !== 'unknown' && <label className="space-y-2 text-sm">{form.occupancyMode === 'percent' ? 'Estimated occupancy (%)' : 'Occupied units'}
          <Input type="number" required min="0" max={form.occupancyMode === 'percent' ? 100 : Number(form.units) || undefined} step={form.occupancyMode === 'percent' ? 'any' : '1'} value={form.occupancy} onChange={e => field('occupancy', e.target.value)} />
        </label>}
        <label className="space-y-2 text-sm">Data Year<Input type="number" required min="1800" max="2100" step="1" value={form.dataYear} onChange={e => field('dataYear', e.target.value)} /></label>
      </div>
      {form.occupancyMode === 'percent' && <p className="text-xs text-muted-foreground">Percentages are converted to the nearest whole occupied unit when saved{form.units && form.occupancy !== '' ? `: ${Math.round(Number(form.units) * Number(form.occupancy) / 100).toLocaleString()} occupied units` : ''}.</p>}
    </fieldset>
    {error && <p role="alert" className="text-sm text-danger-ink">{error}</p>}
    <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? 'Saving…' : tower ? 'Save Changes' : 'Add Tower'}</Button></div>
  </form>;
}
