import { Card, CardContent } from '@/components/ui/card';
import { splitCurrency, cn } from '@/lib/utils';

interface IncomeWidgetProps {
    title: string;
    value: number;
    date?: string;
    categories?: { label: string; value: number }[];
    className?: string;
}

export function IncomeWidget({
    title,
    value,
    date = "July 2024",
    categories = [
        { label: "Salary", value: 28300 },
        { label: "Business", value: 38500 },
        { label: "Investment", value: 34400 },
    ],
    className
}: IncomeWidgetProps) {
    const { main, sub } = splitCurrency(value);

    return (
        <Card className={cn("overflow-hidden flex flex-col", className)}>
            <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <span className="text-[10px] font-semibold text-muted-foreground/80 uppercase tracking-wider">{date}</span>
                </div>

                <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold tracking-tight text-foreground">{main}</span>
                    <span className="text-2xl font-bold text-muted-foreground/40">.{sub}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-6">
                    <div className="p-2.5 rounded-xl bg-muted/40">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">APR</p>
                        <p className="text-sm font-bold text-foreground">-2.4%</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-muted/40">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Earned</p>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">+$458.00</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/50 mt-auto">
                    {categories.map((cat) => (
                        <div key={cat.label} className="text-center">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">{cat.label}</p>
                            <p className="text-sm font-bold text-foreground">${(cat.value / 1000).toFixed(1)}K</p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
