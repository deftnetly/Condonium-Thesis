import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

type RegionValue = { name: string; value: number | null };

export function RegionComparisonCard({ title, description, yearLabel, data, color, unit, preserveOrder = false }: {
  title: string;
  description: string;
  yearLabel: string;
  data: RegionValue[];
  color: 'blue' | 'purple';
  unit: string;
  preserveOrder?: boolean;
}) {
  const sorted = preserveOrder ? data : [...data].sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const maximum = Math.max(1, ...data.map(row => row.value ?? 0));
  const fill = color === 'blue' ? 'from-blue-600 to-blue-400' : 'from-violet-600 to-violet-400';
  return <Card className="border-border shadow-sm overflow-hidden">
    <CardHeader className="px-3 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base font-semibold text-foreground">{title}</CardTitle>
          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{yearLabel}</span>
      </div>
    </CardHeader>
    <CardContent className="px-3 pb-4 sm:px-5 sm:pb-5">
      {sorted.length === 0 ? <div className="rounded-lg bg-background px-4 py-8 text-center text-sm text-muted-foreground">No tower records for this selection.</div> :
        <div className="space-y-4" role="list" aria-label={title}>
          {sorted.map(row => <div key={row.name} role="listitem" className="space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 break-words text-sm font-medium text-foreground">{row.name}</span>
              <span className="shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                {row.value === null ? <span className="text-xs font-normal text-muted-foreground">Not reported</span> : <>{row.value.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">{unit}</span></>}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div className={`h-full rounded-full bg-gradient-to-r ${fill} transition-[width] duration-300 motion-reduce:transition-none`} style={{ width: `${((row.value ?? 0) / maximum) * 100}%` }} />
            </div>
          </div>)}
        </div>}
    </CardContent>
  </Card>;
}
