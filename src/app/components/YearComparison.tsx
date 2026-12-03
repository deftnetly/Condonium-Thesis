import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { type getDashboardStats } from '../data/dashboardStats';

export function YearComparison({ stats, previous, previousYear, pastYears = [], onPastYearChange, year, city }: {
  stats: ReturnType<typeof getDashboardStats>;
  previous: ReturnType<typeof getDashboardStats>['previous'];
  previousYear: number | null;
  pastYears?: number[];
  onPastYearChange?: (year: number) => void;
  year: number | null;
  city: string;
}) {
  const hasBothYears = stats.towers > 0 && previous.towers > 0;
  const completeOccupancy = hasBothYears && stats.knownTowers === stats.towers && previous.knownTowers === previous.towers;
  const rows = [
    { name: 'Estimated population', current: stats.population, previous: previous.population,
      change: completeOccupancy && stats.population !== null && previous.population !== null ? stats.population - previous.population : null, unit: 'people', rate: false },
    { name: 'Occupancy rate', current: stats.occupancyRate, previous: previous.occupancyRate,
      change: completeOccupancy && stats.occupancyRate !== null && previous.occupancyRate !== null ? stats.occupancyRate - previous.occupancyRate : null, unit: 'percentage points', rate: true },
    { name: 'Tower records', current: stats.towers || null, previous: previous.towers || null,
      change: hasBothYears ? stats.towers - previous.towers : null, unit: 'records', rate: false }
  ];
  const format = (value: number | null, rate: boolean) => year === null ? '' : value === null ? 'No data' : rate ? `${value.toFixed(1)}%` : value.toLocaleString();
  const formatChange = (change: number | null, rate: boolean) => year === null ? '' : change === null ? 'Change unavailable' : change === 0 ? 'No change' : `${change > 0 ? '+' : '−'}${Math.abs(change).toLocaleString(undefined, { maximumFractionDigits: rate ? 1 : 0 })}${rate ? ' pp' : ''}`;

  return (
    <Card className="gap-4 border-info-border">
      <CardHeader className="px-4 pt-4 sm:px-5 sm:pt-5">
        <CardTitle className="text-base font-semibold">Year-to-year comparison</CardTitle>
        <p className="text-sm text-muted-foreground">{city}{year === null ? ' · Select year' : ` · ${previousYear} to ${year}`}</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="rounded-xl border border-border bg-background p-3">
            <span className="block text-xs font-medium text-muted-foreground">Compare with past year</span>
            {onPastYearChange ? <select aria-label="Comparison past year" className="mt-2 min-h-11 w-full rounded-lg border border-border bg-card px-3 text-base font-semibold text-foreground" disabled={year === null} value={previousYear ?? ''} onChange={event => onPastYearChange(Number(event.target.value))}>
              {year === null && <option value="">Select year</option>}
              {[...new Set([...(previousYear === null ? [] : [previousYear]), ...pastYears])].sort((a, b) => b - a).map(value => <option key={value} value={value}>{value}</option>)}
            </select> : <span className="mt-2 block text-2xl font-bold text-foreground">{previousYear}</span>}
          </label>
          <div className="rounded-xl border border-info-border bg-info-soft p-3">
            <p className="text-xs font-medium text-info-ink">{onPastYearChange ? 'Selected year' : 'Data year'}</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{year ?? 'Select year'}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 px-4 pb-4 sm:px-5 sm:pb-5 lg:grid-cols-3">
        {rows.map(row => (
          <div key={row.name} className="rounded-xl bg-background p-4">
            <h4 className="mb-3 text-sm font-medium text-foreground">{row.name}</h4>
            <dl className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-card p-3"><dt className="text-sm font-semibold text-foreground">{previousYear}<span className="block text-xs font-normal">Past year</span></dt><dd className="mt-2 min-h-7 text-xl font-semibold tabular-nums text-foreground">{format(row.previous, row.rate)}</dd></div>
              <div className="rounded-lg border border-info-border bg-info-soft p-3"><dt className="text-sm font-semibold text-info-ink">{year}<span className="block text-xs font-normal">{onPastYearChange ? 'Selected year' : 'Data year'}</span></dt><dd className="mt-2 text-xl font-semibold tabular-nums text-foreground">{format(row.current, row.rate)}</dd></div>
            </dl>
            <p className="mt-3 text-xs font-medium text-foreground">
              {formatChange(row.change, row.rate)}{year !== null && row.change !== null && row.change !== 0 && !row.rate ? ` ${row.unit}` : ''}
            </p>
          </div>
        ))}
        <p className="text-xs leading-relaxed text-muted-foreground lg:col-span-3">
          {year === null ? 'Select a Data Year above to compare it with a past year.' : !hasBothYears ? 'Both years need saved records to calculate a change.' : !completeOccupancy ? 'Population and occupancy changes require reported occupancy for every tower in both years.' : 'Changes reflect saved records. Tower coverage may differ between years.'}
        </p>
      </CardContent>
    </Card>
  );
}
