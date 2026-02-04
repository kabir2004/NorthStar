import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { MonthlyTrend as MonthlyTrendData } from '@/types/api.types';
import { formatCurrency } from '@/lib/utils';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface MonthlyTrendProps {
  data: MonthlyTrendData[];
}

export function MonthlyTrend({ data }: MonthlyTrendProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No trend data available
      </div>
    );
  }

  const chartData = {
    labels: data.map((item) => item.monthName),
    datasets: [
      {
        label: 'Income',
        data: data.map((item) => item.income),
        backgroundColor: '#10B981',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: data.map((item) => item.expense),
        backgroundColor: '#EF4444',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          boxWidth: 8,
        },
      },
      tooltip: {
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
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6',
        },
        ticks: {
          callback: (value: number | string) => {
            if (typeof value === 'number') {
              return value >= 1000 ? `$${value / 1000}k` : `$${value}`;
            }
            return value;
          },
        },
      },
    },
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
}
