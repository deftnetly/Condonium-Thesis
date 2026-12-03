import { Card, CardContent } from './ui/card';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendColor?: 'green' | 'red' | 'blue';
}

export function KPICard({ title, value, icon: Icon, trend, trendColor = 'blue' }: KPICardProps) {
  return (
    <Card className="hover:shadow-md transition-all duration-200 border-border">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
            <p className="text-xl sm:text-2xl font-bold text-foreground mb-2 break-words">{value}</p>
            {trend && (
              <div className={`flex items-center gap-1 text-xs font-medium ${
                trendColor === 'green' ? 'text-success-ink' : trendColor === 'red' ? 'text-danger-ink' : 'text-muted-foreground'
              }`}>
                {trendColor === 'green' && <TrendingUp className="w-3.5 h-3.5" />}
                {trendColor === 'red' && <TrendingDown className="w-3.5 h-3.5" />}
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className={`hidden sm:block shrink-0 p-2 rounded-lg ${
            trendColor === 'green' ? 'bg-success-soft' : trendColor === 'red' ? 'bg-danger-soft' : 'bg-info-soft'
          }`}>
            <Icon className={`w-5 h-5 ${
              trendColor === 'green' ? 'text-success-ink' : trendColor === 'red' ? 'text-danger-ink' : 'text-info-ink'
            }`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
