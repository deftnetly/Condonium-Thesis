import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { analyticsTooltipStyles } from './ui/chart';

type PopulationPoint = { year: string; population: number | null };
const compactNumber = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

export function PopulationTrendChart({ data }: { data: PopulationPoint[] }) {
  const values = data.flatMap(point => point.population === null ? [] : [point.population]);
  if (values.length === 0) return <p className="py-6 text-sm text-muted-foreground">No population estimates for this selection.</p>;

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const padding = Math.max(1, Math.ceil((maximum - minimum) * 0.1));

  return (
    <>
      <p className="mb-2 text-xs text-muted-foreground">
        {values.length === 1 ? 'One year has an estimate. A trend needs at least two years.' : 'Tower coverage may vary by year.'}
      </p>
      <div className="analytics-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} accessibilityLayer margin={{ top: 8, right: 14 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" tick={{ fontSize: 11 }} minTickGap={16} padding={{ left: 8, right: 8 }} />
            <YAxis width={49} tickCount={5} allowDecimals={false} domain={[Math.max(0, minimum - padding), maximum + padding]}
              tick={{ fontSize: 11 }} tickFormatter={value => compactNumber.format(value)} />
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
