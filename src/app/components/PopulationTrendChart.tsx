import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from './ui/button';
import { analyticsTooltipStyles } from './ui/chart';

type PopulationPoint = { year: string; population: number | null };

export function PopulationTrendChart({ data, onShowAllYears }: {
  data: PopulationPoint[];
  onShowAllYears?: () => void;
}) {
  const reported = data.filter((point): point is { year: string; population: number } => point.population !== null);
  if (reported.length < 2) {
    const estimate = reported[0];
    return (
      <div className="space-y-3 py-4">
        {estimate ? (
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">{estimate.year} estimate</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{estimate.population.toLocaleString()} people</p>
          </div>
        ) : <p className="text-sm text-muted-foreground">No population estimates for this selection.</p>}
        {estimate && <p className="text-sm text-muted-foreground">A trend needs estimates from at least two years.</p>}
        {onShowAllYears && <Button type="button" variant="outline" size="sm" onClick={onShowAllYears}>Switch overview to All Years</Button>}
      </div>
    );
  }

  const values = reported.map(point => point.population);
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const padding = Math.max(1, Math.ceil((maximum - minimum) * 0.1));

  return (
    <>
      <p className="mb-2 text-xs text-muted-foreground">
        Tower coverage may vary by year.{reported.length < data.length && ' Gaps mark years without an estimate.'}
      </p>
      <div className="analytics-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} accessibilityLayer margin={{ top: 8, right: 14 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" tick={{ fontSize: 11 }} minTickGap={16} padding={{ left: 8, right: 8 }} />
            <YAxis width={66} tickCount={5} allowDecimals={false} domain={[Math.max(0, minimum - padding), maximum + padding]}
              tick={{ fontSize: 11 }} tickFormatter={(value: number) => value.toLocaleString()} />
            <Tooltip {...analyticsTooltipStyles} filterNull={false}
              formatter={(value: number | null) => value === null ? 'Not reported' : `${value.toLocaleString()} people`} />
            <Line type="linear" dataKey="population" name="Estimate" stroke="var(--chart-1)" strokeWidth={3}
              connectNulls={false} dot={{ fill: 'var(--chart-1)', r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
