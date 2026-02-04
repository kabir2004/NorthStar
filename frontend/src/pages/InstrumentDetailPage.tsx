import { useState, useMemo, useSyncExternalStore } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  TrendingUp,
  ArrowRightLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getInstrumentBySymbol,
  generateChartData,
  formatPercent,
  formatCompactCurrency,
  ACCOUNTS,
  HOLDINGS,
  type TimeRange,
  type AccountId,
} from '@/lib/investments';
import { formatCurrency, cn } from '@/lib/utils';
import { CompanyIcon } from '@/components/investments/CompanyIcon';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

function useIsDark() {
  const subscribe = (cb: () => void) => {
    const el = document.documentElement;
    const observer = new MutationObserver(cb);
    observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  };
  const getSnapshot = () => document.documentElement.classList.contains('dark');
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

const TIME_RANGES: TimeRange[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

export default function InstrumentDetailPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const [accountId, setAccountId] = useState<AccountId>('tfsa');

  const instrument = symbol ? getInstrumentBySymbol(symbol) : undefined;
  const account = ACCOUNTS.find((a) => a.id === accountId) ?? ACCOUNTS[0];
  const holdings = HOLDINGS[accountId] ?? [];
  const holding = instrument ? holdings.find((h) => h.symbol === instrument.symbol) : null;

  const chartData = useMemo(() => {
    if (!instrument) return { labels: [] as string[], values: [] as number[] };
    const seed = instrument.symbol.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
    return generateChartData(timeRange, instrument.price, seed);
  }, [instrument, timeRange]);

  const isDark = useIsDark();
  const chartConfig = useMemo(() => {
    const values = chartData.values;
    if (values.length === 0) return null;
    const isPositive = values[values.length - 1] >= values[0];
    const lineColor = isPositive
      ? (isDark ? '#CEFF00' : '#346154')
      : '#E11D48';
    const hoverBorderColor = isDark ? '#94A3B8' : '#fff';
    return {
      labels: chartData.labels,
      datasets: [
        {
          data: values,
          borderColor: lineColor,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: lineColor,
          pointHoverBorderColor: hoverBorderColor,
          pointHoverBorderWidth: 2,
          tension: 0.35,
          fill: true,
          backgroundColor: (context: any) => {
            const ctx = context.chart.ctx;
            const chartArea = context.chart.chartArea;
            if (!chartArea) return 'transparent';
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            if (isPositive) {
              if (isDark) {
                gradient.addColorStop(0, 'rgba(206, 255, 0, 0.18)');
                gradient.addColorStop(1, 'rgba(206, 255, 0, 0)');
              } else {
                gradient.addColorStop(0, 'rgba(52, 97, 84, 0.18)');
                gradient.addColorStop(1, 'rgba(52, 97, 84, 0)');
              }
            } else {
              gradient.addColorStop(0, 'rgba(225, 29, 72, 0.18)');
              gradient.addColorStop(1, 'rgba(225, 29, 72, 0)');
            }
            return gradient;
          },
        },
      ],
    };
  }, [chartData, isDark]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#000',
          padding: 12,
          cornerRadius: 12,
          titleFont: { size: 11, weight: 'bold' as const },
          bodyFont: { size: 13, weight: 'bold' as const },
          displayColors: false,
          callbacks: {
            title: (items: any[]) => items[0]?.label || '',
            label: (context: any) => formatCurrency(context.raw, 'CAD'),
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            maxTicksLimit: 6,
            font: { size: 10, weight: 500 as any },
            color: isDark ? 'rgba(148, 163, 184, 0.5)' : '#94A3B8',
          },
        },
        y: {
          grid: { color: isDark ? 'rgba(148, 163, 184, 0.35)' : '#F1F5F9', drawTicks: false },
          border: { display: false },
          ticks: {
            font: { size: 10 },
            color: isDark ? 'rgba(148, 163, 184, 0.5)' : '#94A3B8',
            callback: (value: any) => formatCompactCurrency(value as number),
            maxTicksLimit: 5,
          },
        },
      },
    }),
    [isDark]
  );

  if (!instrument) {
    return (
      <div className="space-y-6 -mt-8 pb-8">
        <Link to="/investments" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Investments
        </Link>
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <p className="text-foreground font-medium">Symbol not found</p>
          <p className="text-sm text-muted-foreground mt-1">We don’t have data for “{symbol}”.</p>
          <Button variant="outline" className="mt-4 h-10 rounded-xl px-4 font-semibold border-border shadow-sm" asChild>
            <Link to="/investments">Back to Investments</Link>
          </Button>
        </div>
      </div>
    );
  }

  const up = instrument.changePercent >= 0;
  const isPrivate = instrument.category === 'Private';

  return (
    <div className="space-y-6 -mt-8 pb-8">
      {/* Back + Account */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          to="/investments"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Investments
        </Link>
        <Select value={accountId} onValueChange={(v) => setAccountId(v as AccountId)}>
          <SelectTrigger className="w-[200px] rounded-lg border-border bg-card focus:ring-0 focus:ring-offset-0">
            <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACCOUNTS.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name} · {formatCurrency(a.balance, 'CAD')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Header: Symbol, name, price, change */}
      <Card className="rounded-2xl border border-border bg-card overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CompanyIcon symbol={instrument.symbol} size="lg" className="rounded-xl" />
                <div>
                  <h1 className="text-2xl font-bold text-foreground tracking-tight">{instrument.symbol}</h1>
                  <p className="text-sm text-muted-foreground">{instrument.name}</p>
                </div>
              </div>
              <span className="inline-block mt-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded">
                {instrument.category}
              </span>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tracking-tight text-foreground">
                {formatCurrency(instrument.price, 'CAD')}
              </p>
              {isPrivate ? (
                <p className="flex items-center justify-end gap-1 text-sm font-medium mt-0.5 text-muted-foreground">
                  Last round valuation · Not publicly traded
                </p>
              ) : (
                <p
                  className={cn(
                    'flex items-center justify-end gap-1 text-sm font-medium mt-0.5',
                    up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  )}
                >
                  {up ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  {formatPercent(instrument.changePercent)} today
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <Card className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold text-foreground">{isPrivate ? 'Valuation' : 'Price'}</h2>
          <div className="flex items-center gap-1">
            {TIME_RANGES.map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors',
                  timeRange === range
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        <CardContent className="p-4 pt-0">
          <div className="h-[260px]">
            {chartConfig && <Line data={chartConfig} options={chartOptions} />}
          </div>
        </CardContent>
      </Card>

      {/* Stats row — OHLC for public; valuation info for private */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {(isPrivate
          ? [
              { label: 'Last round', value: formatCurrency(instrument.price, 'CAD') },
              { label: 'Valuation', value: formatCurrency(instrument.price, 'CAD') },
              { label: 'Liquidity', value: 'Illiquid' },
              { label: 'Market', value: 'Private' },
            ]
          : [
              { label: 'Open', value: formatCurrency(instrument.price * 0.998, 'CAD') },
              { label: 'High', value: formatCurrency(instrument.price * 1.012, 'CAD') },
              { label: 'Low', value: formatCurrency(instrument.price * 0.985, 'CAD') },
              { label: 'Volume', value: '—' },
            ]
        ).map(({ label, value }) => (
          <Card key={label} className="rounded-xl border border-border bg-card">
            <CardContent className="p-4">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{label}</p>
              <p className="text-sm font-bold text-foreground mt-1">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Your position (if held) */}
      {holding && (
        <Card className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h2 className="text-sm font-bold text-foreground">Your position</h2>
            <p className="text-[10px] text-muted-foreground mt-0.5">{account.name}</p>
          </div>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Shares</p>
                <p className="text-sm font-bold text-foreground">
                  {holding.shares < 1 ? holding.shares.toFixed(6) : holding.shares.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Avg cost</p>
                <p className="text-sm font-bold text-foreground">{formatCurrency(holding.avgCost, 'CAD')}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Market value</p>
                <p className="text-sm font-bold text-foreground">
                  {formatCurrency(holding.shares * holding.currentPrice, 'CAD')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Total return</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {formatPercent(
                    holding.avgCost > 0
                      ? ((holding.currentPrice - holding.avgCost) / holding.avgCost) * 100
                      : 0
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          className="rounded-xl flex-1 h-12 font-semibold gap-2"
          onClick={() => navigate('/investments', { state: { tradeSymbol: instrument.symbol, action: 'buy' } })}
        >
          <TrendingUp className="h-4 w-4" />
          Buy {instrument.symbol}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm flex-1"
          onClick={() => navigate('/investments', { state: { tradeSymbol: instrument.symbol, action: 'sell' } })}
          disabled={!holding}
        >
          <ArrowRightLeft className="h-4 w-4" />
          Sell {instrument.symbol}
        </Button>
      </div>
    </div>
  );
}
