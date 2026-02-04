import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { CategoryBreakdown } from '@/types/api.types';
import { formatCurrency } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/categoryIcons';

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryDonutProps {
  data: CategoryBreakdown[];
  /** When false, only the donut and center total are shown (legend moved to breakdown button). */
  showLegend?: boolean;
}

export function CategoryDonut({ data, showLegend = true }: CategoryDonutProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No spending data for this month
      </div>
    );
  }

  const chartData = {
    labels: data.map((item) => item.categoryName),
    datasets: [
      {
        data: data.map((item) => item.amount),
        backgroundColor: [
          '#346154', // Emerald dark
          '#3E7565',
          '#4E9481',
          '#A3E635', // Lime
          '#C1EF6D',
          '#D9F99D',
        ],
        hoverBackgroundColor: [
          '#2A4D43',
          '#346154',
          '#3E7565',
          '#87C12C',
          '#A3E635',
          '#BADE5E',
        ],
        borderWidth: 0,
        hoverBorderWidth: 0,
        hoverBorderColor: 'transparent',
        hoverOffset: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '78%',
    onHover: () => {},
    elements: {
      arc: {
        borderWidth: 0,
        hoverBorderWidth: 0,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#000000',
        padding: 12,
        cornerRadius: 12,
        titleFont: { size: 13, weight: 'bold' as const },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context: any) => {
            return ` ${context.label}: ${formatCurrency(context.raw)}`;
          },
        },
      },
    },
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-56 w-56 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-full">
        <div className="relative h-48 w-48 [&_canvas]:outline-none [&_canvas]:rounded-full">
          <Doughnut data={chartData} options={options} />
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[9px] font-bold text-foreground tracking-wide mb-0.5">Total</span>
          <span className="text-base font-bold text-foreground tracking-tight">
            {formatCurrency(data.reduce((sum, item) => sum + item.amount, 0))}
          </span>
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="space-y-1.5 w-full min-w-0">
          {data.slice(0, 5).map((item) => {
            const Icon = getCategoryIcon(item.categoryName);
            return (
              <div key={item.categoryId} className="flex items-center justify-between gap-2 group">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="h-1.5 w-1.5 rounded-full shadow-sm flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <Icon className="h-3.5 w-3.5 text-foreground flex-shrink-0" />
                  <span className="text-[10px] font-bold text-foreground transition-colors group-hover:text-foreground truncate">
                    {item.categoryName}
                  </span>
                </div>
                <span className="w-8 text-right text-[9px] font-bold text-foreground bg-muted px-1 py-0.5 rounded flex-shrink-0">
                  {item.percentage.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
