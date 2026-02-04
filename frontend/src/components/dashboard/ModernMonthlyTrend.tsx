import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Filler,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { MonthlyTrend as MonthlyTrendData } from '@/types/api.types';
import type { AccountBalanceTrendPoint } from '@/lib/investments';
import { formatCurrency, cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler, Title, Tooltip, Legend);

export type TrendVariant = 'moneyFlow' | 'performance';

interface ModernMonthlyTrendProps {
    data: MonthlyTrendData[] | AccountBalanceTrendPoint[];
    variant?: TrendVariant;
    accountName?: string;
    className?: string;
}

function isPerformanceData(d: MonthlyTrendData[] | AccountBalanceTrendPoint[]): d is AccountBalanceTrendPoint[] {
    return d.length > 0 && 'balance' in d[0] && typeof (d[0] as AccountBalanceTrendPoint).balance === 'number';
}

export function ModernMonthlyTrend({ data, variant = 'moneyFlow', accountName, className }: ModernMonthlyTrendProps) {
    const isPerformance = variant === 'performance' && isPerformanceData(data);

    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-[350px] text-muted-foreground">
                No trend data available
            </div>
        );
    }

    const chartData = isPerformance
        ? {
            labels: data.map((item) => item.monthName.substring(0, 3)),
            datasets: [
                {
                    label: 'Balance',
                    data: (data as AccountBalanceTrendPoint[]).map((item) => item.balance ?? 0),
                    borderColor: '#346154',
                    backgroundColor: 'rgba(52, 97, 84, 0.1)',
                    fill: true,
                    tension: 0.3,
                    pointRadius: 4,
                    pointBackgroundColor: '#346154',
                },
            ],
        }
        : {
            labels: data.map((item) => item.monthName.substring(0, 3)),
            datasets: [
                {
                    label: 'Income',
                    data: (data as MonthlyTrendData[]).map((item) => item.income),
                    backgroundColor: '#346154',
                    borderRadius: 8,
                    barThickness: 20,
                },
                {
                    label: 'Expense',
                    data: (data as MonthlyTrendData[]).map((item) => item.expense),
                    backgroundColor: '#A3E635',
                    borderRadius: 8,
                    barThickness: 20,
                },
                {
                    label: 'Space',
                    data: (data as MonthlyTrendData[]).map((item) => (item.income - item.expense) * 0.2),
                    backgroundColor: '#F1F5F9',
                    borderRadius: 8,
                    barThickness: 20,
                },
            ],
        };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false, // Custom legend below
            },
            tooltip: {
                backgroundColor: '#000',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' as const },
                bodyFont: { size: 13 },
                cornerRadius: 12,
                callbacks: {
                    label: (context: { dataset: { label: string }; raw: number }) => {
                        return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                border: {
                    display: false,
                },
                ticks: {
                    font: {
                        size: 11,
                        weight: 500 as any,
                    },
                    color: '#94A3B8',
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: '#F1F5F9',
                    drawTicks: false,
                },
                border: {
                    display: false,
                    dash: [4, 4] as any,
                },
                ticks: {
                    font: {
                        size: 11,
                    },
                    color: '#94A3B8',
                    callback: (value: any) => {
                        return value >= 1000 ? `${value / 1000}k` : value;
                    },
                },
            },
        },
    };

    return (
        <Card className={cn("h-full flex flex-col", className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <CardTitle className="text-base font-semibold">
                    {isPerformance ? (accountName ? `${accountName} Performance` : 'Account Performance') : 'Money Flow'}
                </CardTitle>
                <div className="flex items-center gap-4">
                    {isPerformance ? (
                        <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#346154]" />
                            <span className="text-xs font-medium text-muted-foreground">Balance</span>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#346154]" />
                                <span className="text-xs font-medium text-muted-foreground">Income</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#A3E635]" />
                                <span className="text-xs font-medium text-muted-foreground">Expense</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-[#F1F5F9]" />
                                <span className="text-xs font-medium text-muted-foreground">Space</span>
                            </div>
                        </>
                    )}
                    <select className="bg-transparent text-xs font-semibold border-none focus:ring-0 cursor-pointer">
                        <option>Monthly</option>
                        <option>Weekly</option>
                    </select>
                </div>
            </CardHeader>
            <CardContent className="flex-1 pb-4">
                <div className="h-[300px]">
                    {isPerformance ? (
                        <Line data={chartData} options={options} />
                    ) : (
                        <Bar data={chartData} options={options} />
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
