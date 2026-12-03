import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Building2, Users, TrendingUp } from 'lucide-react';

interface RegionCardProps {
  region: string;
  population: number | null;
  occupancyRate: number | null;
  towers: number;
}

export function RegionCard({ region, population, occupancyRate, towers }: RegionCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="px-4 py-3">
        <CardTitle className="text-base">{region}</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-3.5 h-3.5" />
            <span>Population</span>
          </div>
          <span className="font-semibold">{population?.toLocaleString() ?? 'Not reported'}</span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Occupancy</span>
          </div>
          <span className="font-semibold">{occupancyRate === null ? 'Not reported' : `${occupancyRate.toFixed(1)}%`}</span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="w-3.5 h-3.5" />
            <span>Towers</span>
          </div>
          <span className="font-semibold">{towers}</span>
        </div>

        <div className="pt-1">
          <div className="w-full bg-muted rounded-full h-1.5">
            <div 
              className="bg-blue-600 h-1.5 rounded-full transition-all"
              style={{ width: `${occupancyRate ?? 0}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
