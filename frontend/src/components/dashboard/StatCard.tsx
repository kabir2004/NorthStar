import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  iconColor?: string;
  iconBgColor?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  trend = 'neutral',
  iconColor = 'text-muted-foreground',
  iconBgColor = 'bg-muted',
}: StatCardProps) {
  const valueColor = {
    up: 'text-foreground',
    down: 'text-destructive',
    neutral: 'text-foreground',
  };

  return (
    <Card>
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className={cn('text-2xl font-medium mt-0.5 tracking-tight', valueColor[trend])}>
              {formatCurrency(value)}
            </p>
          </div>
          <div className={cn('h-10 w-10 rounded-md flex items-center justify-center', iconBgColor)}>
            <Icon className={cn('h-5 w-5', iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
