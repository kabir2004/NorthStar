import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { AccountOption } from '@/lib/investments';
import { formatPercent } from '@/lib/investments';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface AccountReturnsWidgetProps {
  account: AccountOption;
  className?: string;
}

export function AccountReturnsWidget({ account, className }: AccountReturnsWidgetProps) {
  const isPositive = account.dayChangePercent >= 0;
  const isTotalReturnPositive = account.totalReturnPercent >= 0;

  return (
    <Card className={cn("overflow-hidden flex flex-col", className)}>
      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm font-medium text-muted-foreground">Returns</p>
          <span className="text-[10px] font-semibold text-muted-foreground/80 uppercase tracking-wider">
            {account.name}
          </span>
        </div>

        <div className="flex items-baseline gap-1 mb-6">
          <span className={cn(
            "text-4xl font-bold tracking-tight",
            isTotalReturnPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
          )}>
            {formatPercent(account.totalReturnPercent)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-border/50">
          <div className="p-2.5 rounded-xl bg-muted/40">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Today</p>
            <p className={cn(
              "text-sm font-bold flex items-center gap-1",
              isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            )}>
              {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {formatPercent(account.dayChangePercent)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-muted/40">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Gain</p>
            <p className={cn(
              "text-sm font-bold",
              account.totalReturn >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            )}>
              +${account.totalReturn.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
