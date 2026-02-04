import { Card, CardContent } from '@/components/ui/card';
import { splitCurrency, cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';

interface GenericStatWidgetProps {
    title: string;
    value: number;
    label?: string;
    className?: string;
}

export function GenericStatWidget({
    title,
    value,
    className
}: GenericStatWidgetProps) {
    const { main, sub } = splitCurrency(value);

    return (
        <Card className={cn("overflow-hidden flex flex-col", className)}>
            <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-6">
                    <div className="flex flex-col">
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold tracking-tight text-foreground">{main}</span>
                            <span className="text-xl font-bold text-muted-foreground/40">.{sub}</span>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground mt-1">{title}</p>
                    </div>
                </div>

                <div className="flex gap-2 mb-8">
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-[10px] font-bold border border-emerald-100 dark:border-emerald-500/20">
                        Min 7.4% APR
                    </div>
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-neutral-50 dark:bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 rounded-lg text-[10px] font-bold border border-neutral-100 dark:border-neutral-500/20">
                        Earned +$800.00
                    </div>
                </div>

                <div className="space-y-4 mt-auto">
                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground/60 tracking-wide px-1">
                        <span>0</span>
                        <span>50</span>
                        <span>100</span>
                    </div>
                    <div className="flex gap-1 h-12">
                        {Array.from({ length: 24 }).map((_, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "flex-1 rounded-full",
                                    i < 18 ? "bg-[#A3E635]" : "bg-neutral-100 dark:bg-neutral-800"
                                )}
                                style={{ opacity: 0.2 + (i / 24) * 0.8 }}
                            />
                        ))}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-xs font-medium text-muted-foreground">July 2024</span>
                        <div className="flex items-center gap-1 text-xs font-bold text-foreground">
                            With a goal of 75% <div className="w-3 h-3 text-[#A3E635]"><ArrowUpRight className="w-full h-full" /></div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
