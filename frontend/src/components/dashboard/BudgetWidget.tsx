import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, formatCurrency } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';

export interface BudgetTile {
  label: string;
  amount: number;
  percentage: number;
}

interface BudgetWidgetProps {
  percentage: number;
  tiles?: [BudgetTile, BudgetTile, BudgetTile];
  className?: string;
}

const DEFAULT_TILES: [BudgetTile, BudgetTile, BudgetTile] = [
  { label: 'Needs', amount: 7890, percentage: 89 },
  { label: 'Food', amount: 2536, percentage: 78 },
  { label: 'Education', amount: 680, percentage: 42 },
];

export function BudgetWidget({ percentage = 69, tiles = DEFAULT_TILES, className }: BudgetWidgetProps) {
  const [needs, food, education] = tiles;

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
        <CardTitle className="text-base font-semibold">Remaining Monthly</CardTitle>
        <button className="text-[10px] font-bold tracking-wide text-muted-foreground/60 hover:text-foreground transition-colors flex items-center gap-1">
          Budget Setting <ArrowUpRight className="w-3 h-3" />
        </button>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 pb-6">
        <div className="flex flex-row items-start justify-between gap-4 mb-8">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-6xl font-bold tracking-tighter">{percentage}</span>
              <span className="text-3xl font-bold text-muted-foreground/40">%</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg w-fit">
              <div className="w-4 h-4 rounded-md bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center">
                <div className="w-2 h-2 border-r-2 border-b-2 border-emerald-600 dark:border-emerald-400 rotate-45" />
              </div>
              <span className="text-[10px] font-bold uppercase">Additional AVG 2.4%</span>
            </div>
          </div>
          <p className="text-sm font-medium text-muted-foreground leading-tight max-w-[160px] shrink-0 pt-1">
            You're in great shape—your monthly usage is still very safe
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-auto">
          {/* Needs – full tile with progress bar + amount */}
          <div className="col-span-1 flex flex-col">
            <div className="bg-[#346154] rounded-2xl p-4 flex flex-col justify-between h-full min-h-[140px]">
              <span className="text-[10px] font-bold text-white/60 tracking-wide">{needs.percentage}%</span>
              <span className="text-sm font-bold text-white">{needs.label}</span>
              <div className="flex flex-col gap-2 mt-2">
                <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white/80 rounded-full transition-all"
                    style={{ width: `${Math.min(100, needs.percentage)}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-white/80">{formatCurrency(needs.amount)}</span>
              </div>
            </div>
          </div>

          {/* Food – amount + progress bar */}
          <div className="col-span-2 flex flex-col gap-3">
            <div className="bg-[#A3E635] rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-bold text-black/40 tracking-wide">{food.percentage}%</span>
                <span className="text-sm font-bold text-black">{food.label}</span>
                <span className="text-[10px] font-bold text-black/70 mt-0.5">{formatCurrency(food.amount)}</span>
              </div>
              <div className="w-12 h-1.5 bg-black/10 rounded-full overflow-hidden shrink-0">
                <div className="h-full bg-black/30 rounded-full transition-all" style={{ width: `${Math.min(100, food.percentage)}%` }} />
              </div>
            </div>

            <div className="bg-[#ECFDF5] dark:bg-emerald-500/10 rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-bold text-emerald-600/60 dark:text-emerald-400/60 tracking-wide">{education.percentage}%</span>
                <span className="text-sm font-bold text-emerald-900 dark:text-emerald-400">{education.label}</span>
                <span className="text-[10px] font-bold text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">{formatCurrency(education.amount)}</span>
              </div>
              <div className="w-12 h-1.5 bg-emerald-200 dark:bg-emerald-900/20 rounded-full overflow-hidden shrink-0">
                <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${Math.min(100, education.percentage)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
