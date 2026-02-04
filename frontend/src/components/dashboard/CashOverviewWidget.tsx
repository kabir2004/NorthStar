import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { AccountOption } from '@/lib/investments';

interface CashOverviewWidgetProps {
  account: AccountOption;
  className?: string;
}

export function CashOverviewWidget({ account, className }: CashOverviewWidgetProps) {
  return (
    <Card className={cn("overflow-hidden flex flex-col", className)}>
      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm font-medium text-muted-foreground">Deposits</p>
          <span className="text-[10px] font-semibold text-muted-foreground/80 uppercase tracking-wider">
            {account.name}
          </span>
        </div>

        <div className="flex items-baseline gap-1 mb-6">
          <span className="text-4xl font-bold tracking-tight text-foreground">
            ${account.totalDeposits.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-border/50">
          <div className="p-2.5 rounded-xl bg-muted/40">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Available</p>
            <p className="text-sm font-bold text-foreground">
              ${account.balance.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-muted/40">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Growth</p>
            <p className="text-sm font-bold text-muted-foreground">—</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
