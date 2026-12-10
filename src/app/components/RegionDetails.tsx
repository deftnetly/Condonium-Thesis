import { useState } from 'react';
import { Building2, MapPin, Users, Search, Layers, CalendarDays, Percent } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { CityBadge } from './CityBadge';
import type { getDashboardStats } from '../data/dashboardStats';
import { PEOPLE_PER_OCCUPIED_UNIT } from '../data/populationEstimate';
import { getTowerVacantUnits } from '../data/towerStats';
import type { Region } from '../data/mockData';

export function RegionDetails({ region, stats, year, years, onYearChange }: {
  region: Region | 'All';
  stats: ReturnType<typeof getDashboardStats>;
  year: number | 'All';
  years: number[];
  onYearChange: (year: number | 'All') => void;
}) {
  const [search, setSearch] = useState('');
  const allCities = region === 'All';
  const records = stats.records.filter(t => `${t.name} ${t.address} ${t.region}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name) || b.dataYear - a.dataYear);
  const segments = [
    { name: 'Occupied', value: stats.occupiedUnits, color: 'bg-blue-500' },
    { name: 'Vacant', value: stats.vacantUnits, color: 'bg-emerald-400' },
    { name: 'Not reported', value: stats.unknownUnits, color: 'bg-slate-300' },
  ];

  return <div className="min-w-0 space-y-4">
    <Card className="overflow-hidden border-border shadow-sm">
      <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-400 to-violet-400" />
      <CardHeader className="px-5 pt-5 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <CityBadge city={allCities ? 'All Cities' : region} />
            <CardTitle className="text-xl font-semibold text-foreground">{allCities ? 'NCR overview' : 'City overview'}</CardTitle>
          </div>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">Data Year
            <select value={year} onChange={e => onYearChange(e.target.value === 'All' ? 'All' : Number(e.target.value))} className="block h-9 min-w-28 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="All">All Years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-5 pb-5">
        <div className="grid grid-cols-2 gap-3">
          <Summary label="Tower records" value={stats.towers.toLocaleString()} icon={Building2} />
          <Summary label="Total units" value={stats.units.toLocaleString()} icon={Layers} />
          <Summary label="Est. residents" value={stats.population?.toLocaleString() ?? 'Not reported'} icon={Users} />
          <Summary label="Occupancy rate" value={stats.occupancyRate === null ? 'Not reported' : `${stats.occupancyRate.toFixed(1)}%`} icon={Percent} />
        </div>
        <div className="rounded-xl border border-border p-3.5">
          <div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-xs font-semibold text-foreground">Unit occupancy</h3><span className="text-xs text-muted-foreground">{stats.knownTowers} of {stats.towers} records reported</span></div>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            {segments.map(segment => <div key={segment.name} className={segment.color} style={{ width: `${stats.units ? segment.value / stats.units * 100 : 0}%` }} />)}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {segments.map(segment => <div key={segment.name}><p className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${segment.color}`} />{segment.name}</p><p className="mt-1 text-sm font-semibold tabular-nums text-foreground">{segment.value.toLocaleString()}</p></div>)}
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">Estimates use reported occupancy and {PEOPLE_PER_OCCUPIED_UNIT} people per occupied unit.{year === 'All' && ' A tower may appear in multiple years.'}</p>
      </CardContent>
    </Card>

    <Card className="border-border shadow-sm">
      <CardHeader className="space-y-3 px-5 py-4">
        <div className="flex items-center justify-between gap-3"><CardTitle className="text-base font-semibold">Tower records</CardTitle><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground" aria-live="polite">{records.length} of {stats.towers}</span></div>
        <p className="text-xs text-muted-foreground">Vacancies reflect the record’s data year.</p>
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input aria-label="Search condominium records" placeholder={allCities ? 'Search by tower name, address or city…' : 'Search by tower name or address…'} value={search} onChange={e => setSearch(e.target.value)} className="rounded-lg border-border pl-9" /></div>
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-0">
        <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1" tabIndex={0} role="region" aria-label={`${allCities ? 'NCR' : region} condominium records`}>
          {records.map(tower => {
            const occupancy = tower.occupiedUnits === null ? null : tower.occupiedUnits / tower.units * 100;
            return <article key={tower.id} className="rounded-xl border border-border p-4 transition-colors hover:border-info-border hover:bg-info-soft/20">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info-ink"><Building2 className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold leading-snug text-foreground">{tower.name}</h3><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="h-3 w-3" />Data year {tower.dataYear}</p>{allCities && <div className="mt-2"><CityBadge city={tower.region} /></div>}</div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${occupancy === null ? 'bg-muted text-muted-foreground' : occupancy >= 80 ? 'bg-success-soft text-success-ink' : occupancy >= 60 ? 'bg-info-soft text-info-ink' : 'bg-warning-soft text-warning-ink'}`}>{occupancy === null ? 'Not reported' : `${occupancy.toFixed(1)}%`}</span>
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />{tower.address || 'Address not reported'}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 min-[380px]:grid-cols-4">
                <Metric label="Floors" value={tower.floors.toLocaleString()} />
                <Metric label="Total units" value={tower.units.toLocaleString()} />
                <Metric label="Occupied" value={tower.occupiedUnits?.toLocaleString() ?? 'Not reported'} />
                <Metric label="Vacant units" value={getTowerVacantUnits(tower)?.toLocaleString() ?? 'Not reported'} />
              </div>
            </article>;
          })}
          {records.length === 0 && <div className="rounded-xl bg-background px-4 py-10 text-center"><Building2 className="mx-auto mb-3 h-7 w-7 text-muted-foreground/60" /><p className="text-sm font-medium text-muted-foreground">No matching condominium records</p><p className="mt-1 text-xs text-muted-foreground">Try another Data Year or search term.</p></div>}
        </div>
      </CardContent>
    </Card>
  </div>;
}

function Summary({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Building2 }) {
  return <div className="rounded-xl bg-background p-3"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5 text-info-ink" />{label}</div><p className="mt-2 text-xl font-semibold tracking-tight tabular-nums text-foreground">{value}</p></div>;
}
function Metric({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-0.5 text-xs font-semibold tabular-nums text-foreground">{value}</p></div>;
}
