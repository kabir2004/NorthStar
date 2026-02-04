import { MoreHorizontal, Pencil, Trash2, ArrowUpRight, Laptop, Gift, Banknote, BarChart3, Utensils, Play, Cpu, Car, ShoppingBag, Home, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Category } from '@/types/category.types';
import { cn } from '@/lib/utils';

interface CategoryCardProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

const ICON_MAP: Record<string, any> = {
  'Freelance': Laptop,
  'Gift': Gift,
  'Salary': Banknote,
  'Investments': BarChart3,
  'Food & Dining': Utensils,
  'Entertainment': Play,
  'Software': Cpu,
  'Transportation': Car,
  'Shopping': ShoppingBag,
  'Housing': Home,
};

export function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
  const Icon = ICON_MAP[category.name] || Package;

  // Dynamic mock based on ID to show 3 shades of green
  const utilization = ((category.id * 17) % 100);

  // 3 shades of green based on utilization
  const getStatusColor = (val: number) => {
    if (val > 80) return '#346154'; // Deep Emerald (High)
    if (val > 40) return '#A3E635'; // Lime (Medium)
    return '#10B981'; // Emerald (Low)
  };

  const statusColor = getStatusColor(utilization);

  return (
    <Card className="overflow-hidden border border-border shadow-sm bg-card group hover:shadow-md transition-all duration-300 rounded-xl">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-muted border border-border shadow-sm ring-1 ring-black/[0.02]">
              <Icon className="h-4 w-4 text-slate-400 group-hover:text-foreground transition-colors" />
            </div>
            <div className={cn(
              "px-2 py-0.5 rounded-lg text-[9px] font-bold tracking-wide border",
              category.isSystem
                ? "bg-muted text-slate-400 border-border"
                : "bg-emerald-50 text-emerald-600 border-emerald-100"
            )}>
              {category.isSystem ? 'System' : 'Custom'}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!category.isSystem && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg hover:bg-muted transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36 rounded-xl shadow-xl border-border p-1">
                  <DropdownMenuItem onClick={() => onEdit(category)} className="gap-2 text-xs font-semibold rounded-lg cursor-pointer py-2">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Budget
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 text-xs font-semibold text-red-600 rounded-lg cursor-pointer py-2"
                    onClick={() => onDelete(category)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Budget
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-foreground text-base mb-1.5 tracking-tight">{category.name}</h3>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-bold text-slate-400 tracking-wide">Monthly Utilization</p>
            <div className="flex items-center gap-1 text-xs font-bold" style={{ color: statusColor }}>
              <ArrowUpRight className="h-3 w-3" />
              {utilization}%
            </div>
          </div>
        </div>

        {/* Industry standard progress bar/metric instead of placeholder avatars */}
        <div className="space-y-2">
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: '65%', // Mocked
                backgroundColor: statusColor
              }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-300 tracking-wide leading-none">
              24 Transactions
            </span>
            <span className="text-[10px] font-bold text-foreground tracking-wide leading-none bg-muted px-2 py-1 rounded-md border border-border">
              Limit: $2,500
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
