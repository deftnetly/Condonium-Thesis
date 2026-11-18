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
    <Card className="hover:shadow-md transition-all duration-200 border-[#E2E8F0]">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#64748B] mb-1">{title}</p>
            <p className="text-xl sm:text-2xl font-bold text-[#0F172A] mb-2 break-words">{value}</p>
            {trend && (
              <div className={`flex items-center gap-1 text-xs font-medium ${
                trendColor === 'green' ? 'text-[#22C55E]' : trendColor === 'red' ? 'text-[#EF4444]' : 'text-[#64748B]'
              }`}>
                {trendColor === 'green' && <TrendingUp className="w-3.5 h-3.5" />}
                {trendColor === 'red' && <TrendingDown className="w-3.5 h-3.5" />}
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className={`hidden sm:block shrink-0 p-2 rounded-lg ${
            trendColor === 'green' ? 'bg-green-50' : trendColor === 'red' ? 'bg-red-50' : 'bg-[#EFF6FF]'
          }`}>
            <Icon className={`w-5 h-5 ${
              trendColor === 'green' ? 'text-[#22C55E]' : trendColor === 'red' ? 'text-[#EF4444]' : 'text-[#2563EB]'
            }`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
