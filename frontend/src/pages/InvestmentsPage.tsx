import { useState, useMemo, useRef, useEffect, useSyncExternalStore } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  PieChart,
  List,
  Clock,
  Search,
  ArrowRightLeft,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { formatCurrency, splitCurrency, cn } from '@/lib/utils';
import { format, subDays, subMonths } from 'date-fns';
import { CompanyIcon } from '@/components/investments/CompanyIcon';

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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend
);

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type AccountId = 'tfsa' | 'rrsp' | 'fhsa' | 'personal' | 'cash' | 'venture';
type TimeRange = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';
type AssetType = 'stocks' | 'etfs' | 'crypto' | 'private';
type ActivityType = 'buy' | 'sell' | 'dividend' | 'deposit';

interface AccountOption {
  id: AccountId;
  name: string;
  fullName: string;
  balance: number;
  bookValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalReturn: number;
  totalReturnPercent: number;
  dividendsEarned: number;
  totalDeposits: number;
}

interface Holding {
  symbol: string;
  name: string;
  assetType: AssetType;
  shares: number;
  avgCost: number;
  currentPrice: number;
  dayChangePercent: number;
}

interface ActivityItem {
  id: string;
  date: string;
  type: ActivityType;
  symbol: string;
  description: string;
  amount: number;
}

interface Instrument {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  category: 'Stocks' | 'ETFs' | 'Crypto' | 'Bonds' | 'Private';
}

// ---------------------------------------------------------------------------
// Mock data — instruments (searchable / tradeable)
// ---------------------------------------------------------------------------
const INSTRUMENTS: Instrument[] = [
  { symbol: 'SHOP', name: 'Shopify Inc', price: 72.45, changePercent: 1.24, category: 'Stocks' },
  { symbol: 'RY', name: 'Royal Bank of Canada', price: 142.80, changePercent: -0.31, category: 'Stocks' },
  { symbol: 'TD', name: 'Toronto-Dominion Bank', price: 78.92, changePercent: 0.58, category: 'Stocks' },
  { symbol: 'BMO', name: 'Bank of Montreal', price: 128.50, changePercent: -0.12, category: 'Stocks' },
  { symbol: 'CNR', name: 'Canadian National Railway', price: 178.20, changePercent: 0.89, category: 'Stocks' },
  { symbol: 'ENB', name: 'Enbridge Inc', price: 54.30, changePercent: 0.22, category: 'Stocks' },
  { symbol: 'CP', name: 'Canadian Pacific Kansas City', price: 112.45, changePercent: 0.65, category: 'Stocks' },
  { symbol: 'XEQT', name: 'iShares Core Equity ETF Portfolio', price: 32.18, changePercent: 0.42, category: 'ETFs' },
  { symbol: 'VFV', name: 'Vanguard S&P 500 Index ETF', price: 128.50, changePercent: 0.67, category: 'ETFs' },
  { symbol: 'VEQT', name: 'Vanguard All-Equity ETF', price: 42.90, changePercent: 0.38, category: 'ETFs' },
  { symbol: 'ZSP', name: 'BMO S&P 500 Index ETF', price: 62.40, changePercent: 0.55, category: 'ETFs' },
  { symbol: 'XIC', name: 'iShares S&P/TSX Capped Composite', price: 28.75, changePercent: -0.21, category: 'ETFs' },
  { symbol: 'ZAG', name: 'BMO Aggregate Bond Index ETF', price: 14.28, changePercent: 0.08, category: 'Bonds' },
  { symbol: 'XBB', name: 'iShares Core Canadian Universe Bond', price: 27.42, changePercent: -0.05, category: 'Bonds' },
  { symbol: 'VAB', name: 'Vanguard Canadian Aggregate Bond', price: 24.65, changePercent: 0.03, category: 'Bonds' },
  { symbol: 'CLF', name: 'iShares 1-5 Year Laddered Corp Bond', price: 17.82, changePercent: 0.12, category: 'Bonds' },
  { symbol: 'BTC', name: 'Bitcoin', price: 97234, changePercent: 2.10, category: 'Crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3456, changePercent: 1.80, category: 'Crypto' },
  { symbol: 'SOL', name: 'Solana', price: 198.50, changePercent: -0.50, category: 'Crypto' },
  // Private / venture — not publicly traded; last round or internal valuation
  { symbol: 'NEXTA', name: 'NextAI Inc (Seed)', price: 12.50, changePercent: 0, category: 'Private' },
  { symbol: 'GREEN', name: 'GreenScale Energy (Series A)', price: 8.75, changePercent: 0, category: 'Private' },
  { symbol: 'HEALTH', name: 'HealthBridge Diagnostics (Series B)', price: 22.00, changePercent: 0, category: 'Private' },
  { symbol: 'FINX', name: 'FinX Payments (Seed)', price: 5.25, changePercent: 0, category: 'Private' },
  { symbol: 'DEEPTECH', name: 'DeepTech Labs (Series A)', price: 15.00, changePercent: 0, category: 'Private' },
];

// Which instrument categories are available per account type
const ACCOUNT_CATEGORIES: Record<AccountId, Instrument['category'][]> = {
  tfsa: ['Stocks', 'ETFs', 'Bonds'],
  rrsp: ['Stocks', 'ETFs', 'Bonds'],
  fhsa: ['ETFs', 'Bonds'],
  personal: ['Stocks', 'ETFs', 'Bonds', 'Crypto'],
  cash: [],
  venture: ['Private'],
};

// ---------------------------------------------------------------------------
// Mock data — accounts
// ---------------------------------------------------------------------------
const ACCOUNTS: AccountOption[] = [
  {
    id: 'tfsa',
    name: 'TFSA',
    fullName: 'Tax-Free Savings Account',
    balance: 47832.15,
    bookValue: 38500.0,
    dayChange: 234.67,
    dayChangePercent: 0.49,
    totalReturn: 9332.15,
    totalReturnPercent: 24.24,
    dividendsEarned: 1247.82,
    totalDeposits: 38500.0,
  },
  {
    id: 'rrsp',
    name: 'RRSP',
    fullName: 'Registered Retirement Savings Plan',
    balance: 23456.78,
    bookValue: 19200.0,
    dayChange: -89.23,
    dayChangePercent: -0.38,
    totalReturn: 4256.78,
    totalReturnPercent: 22.17,
    dividendsEarned: 634.5,
    totalDeposits: 19200.0,
  },
  {
    id: 'fhsa',
    name: 'FHSA',
    fullName: 'First Home Savings Account',
    balance: 8124.5,
    bookValue: 8000.0,
    dayChange: 12.3,
    dayChangePercent: 0.15,
    totalReturn: 124.5,
    totalReturnPercent: 1.56,
    dividendsEarned: 42.1,
    totalDeposits: 8000.0,
  },
  {
    id: 'personal',
    name: 'Personal',
    fullName: 'Non-Registered Account',
    balance: 15678.9,
    bookValue: 12500.0,
    dayChange: 156.4,
    dayChangePercent: 1.01,
    totalReturn: 3178.9,
    totalReturnPercent: 25.43,
    dividendsEarned: 389.2,
    totalDeposits: 12500.0,
  },
  {
    id: 'cash',
    name: 'Cash',
    fullName: 'Cash Account',
    balance: 2450.0,
    bookValue: 2450.0,
    dayChange: 0,
    dayChangePercent: 0,
    totalReturn: 0,
    totalReturnPercent: 0,
    dividendsEarned: 0,
    totalDeposits: 2450.0,
  },
  {
    id: 'venture',
    name: 'Venture',
    fullName: 'Private Capital Account',
    balance: 87500.0,
    bookValue: 62000.0,
    dayChange: 0,
    dayChangePercent: 0,
    totalReturn: 25500.0,
    totalReturnPercent: 41.13,
    dividendsEarned: 0,
    totalDeposits: 62000.0,
  },
];

// ---------------------------------------------------------------------------
// Mock data — holdings per account
// ---------------------------------------------------------------------------
const HOLDINGS: Record<AccountId, Holding[]> = {
  tfsa: [
    { symbol: 'XEQT', name: 'iShares Core Equity ETF Portfolio', assetType: 'etfs', shares: 520, avgCost: 28.4, currentPrice: 32.18, dayChangePercent: 0.42 },
    { symbol: 'SHOP', name: 'Shopify Inc', assetType: 'stocks', shares: 45, avgCost: 58.2, currentPrice: 72.45, dayChangePercent: 1.24 },
    { symbol: 'RY', name: 'Royal Bank of Canada', assetType: 'stocks', shares: 30, avgCost: 125.6, currentPrice: 142.8, dayChangePercent: -0.31 },
    { symbol: 'VFV', name: 'Vanguard S&P 500 Index ETF', assetType: 'etfs', shares: 65, avgCost: 108.75, currentPrice: 128.5, dayChangePercent: 0.67 },
    { symbol: 'BTC', name: 'Bitcoin', assetType: 'crypto', shares: 0.025, avgCost: 68000, currentPrice: 97234, dayChangePercent: 2.1 },
    { symbol: 'TD', name: 'Toronto-Dominion Bank', assetType: 'stocks', shares: 40, avgCost: 72.15, currentPrice: 78.92, dayChangePercent: 0.58 },
  ],
  rrsp: [
    { symbol: 'VEQT', name: 'Vanguard All-Equity ETF Portfolio', assetType: 'etfs', shares: 340, avgCost: 38.5, currentPrice: 42.9, dayChangePercent: 0.38 },
    { symbol: 'CNR', name: 'Canadian National Railway', assetType: 'stocks', shares: 20, avgCost: 155.8, currentPrice: 178.2, dayChangePercent: 0.89 },
    { symbol: 'BMO', name: 'Bank of Montreal', assetType: 'stocks', shares: 25, avgCost: 115.4, currentPrice: 128.5, dayChangePercent: -0.12 },
  ],
  fhsa: [
    { symbol: 'XEQT', name: 'iShares Core Equity ETF Portfolio', assetType: 'etfs', shares: 250, avgCost: 29.8, currentPrice: 32.18, dayChangePercent: 0.42 },
  ],
  personal: [
    { symbol: 'SHOP', name: 'Shopify Inc', assetType: 'stocks', shares: 80, avgCost: 55.0, currentPrice: 72.45, dayChangePercent: 1.24 },
    { symbol: 'ETH', name: 'Ethereum', assetType: 'crypto', shares: 1.5, avgCost: 2800, currentPrice: 3456, dayChangePercent: 1.8 },
    { symbol: 'SOL', name: 'Solana', assetType: 'crypto', shares: 12, avgCost: 145.0, currentPrice: 198.5, dayChangePercent: -0.5 },
  ],
  cash: [],
  venture: [
    { symbol: 'NEXTA', name: 'NextAI Inc (Seed)', assetType: 'private', shares: 4000, avgCost: 8.00, currentPrice: 12.50, dayChangePercent: 0 },
    { symbol: 'GREEN', name: 'GreenScale Energy (Series A)', assetType: 'private', shares: 2000, avgCost: 5.50, currentPrice: 8.75, dayChangePercent: 0 },
    { symbol: 'HEALTH', name: 'HealthBridge Diagnostics (Series B)', assetType: 'private', shares: 500, avgCost: 18.00, currentPrice: 22.00, dayChangePercent: 0 },
    { symbol: 'FINX', name: 'FinX Payments (Seed)', assetType: 'private', shares: 3000, avgCost: 3.25, currentPrice: 5.25, dayChangePercent: 0 },
  ],
};

// ---------------------------------------------------------------------------
// Mock data — activity per account
// ---------------------------------------------------------------------------
const ACTIVITY: Record<AccountId, ActivityItem[]> = {
  tfsa: [
    { id: '1', date: '2026-01-31', type: 'buy', symbol: 'XEQT', description: 'Bought 25 shares of XEQT', amount: 801.25 },
    { id: '2', date: '2026-01-28', type: 'dividend', symbol: 'RY', description: 'Quarterly dividend — RY', amount: 39.6 },
    { id: '3', date: '2026-01-15', type: 'deposit', symbol: '', description: 'TFSA contribution', amount: 500.0 },
    { id: '4', date: '2026-01-10', type: 'buy', symbol: 'SHOP', description: 'Bought 10 shares of SHOP', amount: 689.0 },
    { id: '5', date: '2025-12-20', type: 'dividend', symbol: 'XEQT', description: 'Distribution — XEQT', amount: 84.5 },
    { id: '6', date: '2025-12-15', type: 'sell', symbol: 'BMO', description: 'Sold 5 shares of BMO', amount: 632.0 },
  ],
  rrsp: [
    { id: '1', date: '2026-01-25', type: 'buy', symbol: 'VEQT', description: 'Bought 40 shares of VEQT', amount: 1716.0 },
    { id: '2', date: '2026-01-05', type: 'deposit', symbol: '', description: 'RRSP contribution', amount: 1000.0 },
    { id: '3', date: '2025-12-18', type: 'dividend', symbol: 'CNR', description: 'Quarterly dividend — CNR', amount: 15.8 },
  ],
  fhsa: [
    { id: '1', date: '2026-01-20', type: 'buy', symbol: 'XEQT', description: 'Bought 30 shares of XEQT', amount: 965.4 },
    { id: '2', date: '2026-01-01', type: 'deposit', symbol: '', description: 'FHSA contribution', amount: 666.67 },
  ],
  personal: [
    { id: '1', date: '2026-01-28', type: 'buy', symbol: 'SOL', description: 'Bought 4 SOL', amount: 794.0 },
    { id: '2', date: '2026-01-18', type: 'buy', symbol: 'ETH', description: 'Bought 0.5 ETH', amount: 1728.0 },
    { id: '3', date: '2026-01-05', type: 'sell', symbol: 'SHOP', description: 'Sold 10 shares of SHOP', amount: 724.5 },
  ],
  cash: [],
  venture: [
    { id: '1', date: '2025-11-15', type: 'buy', symbol: 'NEXTA', description: 'Seed round — NextAI Inc', amount: 32000.0 },
    { id: '2', date: '2025-09-20', type: 'buy', symbol: 'GREEN', description: 'Series A — GreenScale Energy', amount: 11000.0 },
    { id: '3', date: '2025-08-01', type: 'buy', symbol: 'HEALTH', description: 'Series B — HealthBridge Diagnostics', amount: 9000.0 },
    { id: '4', date: '2025-06-10', type: 'buy', symbol: 'FINX', description: 'Seed round — FinX Payments', amount: 9750.0 },
  ],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateChartData(
  range: TimeRange,
  baseValue: number,
  accountSeed: number
): { labels: string[]; values: number[] } {
  const configs: Record<TimeRange, { points: number; volatility: number; daysBack: number }> = {
    '1D': { points: 78, volatility: 0.001, daysBack: 1 },
    '1W': { points: 35, volatility: 0.004, daysBack: 7 },
    '1M': { points: 22, volatility: 0.01, daysBack: 30 },
    '3M': { points: 45, volatility: 0.015, daysBack: 90 },
    '1Y': { points: 52, volatility: 0.025, daysBack: 365 },
    ALL: { points: 36, volatility: 0.04, daysBack: 1095 },
  };
  const cfg = configs[range];
  const rng = mulberry32(accountSeed + range.charCodeAt(0));

  const values: number[] = new Array(cfg.points);
  values[cfg.points - 1] = baseValue;
  for (let i = cfg.points - 2; i >= 0; i--) {
    const change = values[i + 1] * cfg.volatility * (rng() - 0.45);
    values[i] = Math.max(values[i + 1] - change, baseValue * 0.4);
  }

  const now = new Date();
  const labels: string[] = [];
  for (let i = 0; i < cfg.points; i++) {
    const daysAgo = Math.round(cfg.daysBack * (1 - i / (cfg.points - 1)));
    if (range === '1D') {
      const minuteOffset = Math.round((390 * i) / (cfg.points - 1));
      const h = Math.floor(minuteOffset / 60) + 9;
      const m = (minuteOffset % 60) + 30;
      const hour = m >= 60 ? h + 1 : h;
      const min = m >= 60 ? m - 60 : m;
      labels.push(
        `${hour > 12 ? hour - 12 : hour}:${String(min).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
      );
    } else if (range === 'ALL') {
      labels.push(format(subMonths(now, Math.round((cfg.daysBack / 30) * (1 - i / (cfg.points - 1)))), 'MMM yy'));
    } else {
      labels.push(format(subDays(now, daysAgo), 'MMM d'));
    }
  }

  return { labels, values };
}

function getActivityColor(type: ActivityType): string {
  switch (type) {
    case 'buy':
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10';
    case 'sell':
      return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10';
    case 'dividend':
      return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10';
    case 'deposit':
      return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10';
  }
}

function getActivityIcon(type: ActivityType) {
  switch (type) {
    case 'buy':
      return ArrowUpRight;
    case 'sell':
      return ArrowDownRight;
    case 'dividend':
      return DollarSign;
    case 'deposit':
      return Wallet;
  }
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({
  label,
  value,
  currency = 'CAD',
  trend,
  trendIsPositive,
}: {
  label: string;
  value: number;
  currency?: string;
  trend?: string;
  trendIsPositive?: boolean;
}) {
  const { main, sub } = splitCurrency(value, currency);
  const trendClass =
    trendIsPositive === true
      ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
      : trendIsPositive === false
        ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
        : 'bg-muted text-muted-foreground border-border dark:bg-muted/80 dark:text-muted-foreground dark:border-border';

  return (
    <Card className="overflow-hidden border border-border shadow-sm bg-card">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          {trend != null && trend !== '' && (
            <div className={cn('px-2 py-0.5 rounded-lg text-[10px] font-bold border', trendClass)}>
              {trend}
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-0.5">
          <span className="text-2xl font-bold tracking-tight text-foreground">{main}</span>
          <span className="text-lg font-bold text-muted-foreground/40">.{sub}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function StatsRow({ account }: { account: AccountOption }) {
  const isVenture = account.id === 'venture';
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {!isVenture && (
        <StatCard
          label="Today's Change"
          value={account.dayChange}
          trend={formatPercent(account.dayChangePercent)}
          trendIsPositive={account.dayChange > 0 ? true : account.dayChange < 0 ? false : undefined}
        />
      )}
      <StatCard
        label="Total Return"
        value={account.totalReturn}
        trend={formatPercent(account.totalReturnPercent)}
        trendIsPositive={account.totalReturn > 0 ? true : account.totalReturn < 0 ? false : undefined}
      />
      {!isVenture && (
        <StatCard
          label="Dividends Earned"
          value={account.dividendsEarned}
        />
      )}
      <StatCard
        label={isVenture ? 'Capital Committed' : 'Total Deposits'}
        value={account.totalDeposits}
      />
    </div>
  );
}

function PortfolioChart({
  accountBalance,
  accountSeed,
  timeRange,
  onTimeRangeChange,
}: {
  accountBalance: number;
  accountSeed: number;
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
}) {
  const isDark = useIsDark();
  const chartData = useMemo(() => {
    const { labels, values } = generateChartData(timeRange, accountBalance, accountSeed);
    const isPositive = values[values.length - 1] >= values[0];
    const lineColor = isPositive
      ? (isDark ? '#CEFF00' : '#346154')
      : '#E11D48';
    const hoverBorderColor = isDark ? '#94A3B8' : '#fff';

    return {
      labels,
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
                gradient.addColorStop(1, 'rgba(206, 255, 0, 0.0)');
              } else {
                gradient.addColorStop(0, 'rgba(52, 97, 84, 0.18)');
                gradient.addColorStop(1, 'rgba(52, 97, 84, 0.0)');
              }
            } else {
              gradient.addColorStop(0, 'rgba(225, 29, 72, 0.18)');
              gradient.addColorStop(1, 'rgba(225, 29, 72, 0.0)');
            }
            return gradient;
          },
        },
      ],
    };
  }, [timeRange, accountBalance, accountSeed, isDark]);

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

  return (
    <div>
      <div className="h-[260px]">
        <Line data={chartData} options={chartOptions} />
      </div>
      <div className="flex items-center justify-center gap-1 pt-4">
        {(['1D', '1W', '1M', '3M', '1Y', 'ALL'] as TimeRange[]).map((range) => (
          <button
            key={range}
            onClick={() => onTimeRangeChange(range)}
            className={cn(
              'px-3 py-1.5 text-xs font-bold rounded-lg transition-colors',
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
  );
}

function HoldingRowMobile({
  holding,
  portfolioValue,
  onClick,
}: {
  holding: Holding;
  portfolioValue: number;
  onClick?: () => void;
}) {
  const marketValue = holding.shares * holding.currentPrice;
  const totalCost = holding.shares * holding.avgCost;
  const gainLoss = marketValue - totalCost;
  const gainLossPercent = holding.avgCost > 0 ? ((holding.currentPrice - holding.avgCost) / holding.avgCost) * 100 : 0;
  const weight = portfolioValue > 0 ? (marketValue / portfolioValue) * 100 : 0;
  const totalUp = gainLoss >= 0;

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0',
        onClick && 'cursor-pointer hover:bg-muted/40 transition-colors active:bg-muted/60'
      )}
    >
      <CompanyIcon symbol={holding.symbol} size="md" className="h-9 w-9" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-foreground">{holding.symbol}</p>
        <p className="text-[10px] text-muted-foreground truncate">
          {holding.shares < 1 ? holding.shares.toFixed(6) : holding.shares.toLocaleString()} shares · {weight.toFixed(1)}%
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-foreground">{formatCurrency(marketValue, 'CAD')}</p>
        <p
          className={cn(
            'text-[10px] font-medium',
            totalUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          )}
        >
          {totalUp ? '+' : ''}
          {formatCurrency(gainLoss, 'CAD')} ({formatPercent(gainLossPercent)})
        </p>
      </div>
    </div>
  );
}

function HoldingsTable({
  holdings,
  portfolioValue,
  onHoldingClick,
}: {
  holdings: Holding[];
  portfolioValue: number;
  onHoldingClick?: (holding: Holding) => void;
}) {
  const totals = useMemo(() => {
    let totalMarket = 0;
    let totalBook = 0;
    holdings.forEach((h) => {
      totalMarket += h.shares * h.currentPrice;
      totalBook += h.shares * h.avgCost;
    });
    return { totalMarket, totalBook, totalGainLoss: totalMarket - totalBook };
  }, [holdings]);

  if (holdings.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">No holdings in this account</p>
      </div>
    );
  }

  const totalUp = totals.totalGainLoss >= 0;
  const totalPct =
    totals.totalBook > 0 ? ((totals.totalMarket - totals.totalBook) / totals.totalBook) * 100 : 0;

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground">Holdings</h3>
        <span className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">
          {holdings.length} Position{holdings.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-2 px-4 py-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border bg-muted/30">
          <div className="col-span-3">Asset</div>
          <div className="col-span-1 text-right">Shares</div>
          <div className="col-span-2 text-right">Avg Cost</div>
          <div className="col-span-2 text-right">Mkt Value</div>
          <div className="col-span-1 text-right">Day</div>
          <div className="col-span-2 text-right">Total P&L</div>
          <div className="col-span-1 text-right">Weight</div>
        </div>
        {holdings.map((h) => {
          const marketValue = h.shares * h.currentPrice;
          const totalCost = h.shares * h.avgCost;
          const gainLoss = marketValue - totalCost;
          const gainLossPercent = h.avgCost > 0 ? ((h.currentPrice - h.avgCost) / h.avgCost) * 100 : 0;
          const weight = portfolioValue > 0 ? (marketValue / portfolioValue) * 100 : 0;
          const dayUp = h.dayChangePercent >= 0;
          const glUp = gainLoss >= 0;

          return (
            <div
              key={h.symbol}
              role={onHoldingClick ? 'button' : undefined}
              tabIndex={onHoldingClick ? 0 : undefined}
              onClick={onHoldingClick ? () => onHoldingClick(h) : undefined}
              onKeyDown={onHoldingClick ? (e) => e.key === 'Enter' && onHoldingClick(h) : undefined}
              className={cn(
                'grid grid-cols-12 gap-2 px-4 py-3 items-center border-b border-border last:border-b-0',
                onHoldingClick && 'cursor-pointer hover:bg-muted/40 transition-colors'
              )}
            >
              <div className="col-span-3 flex items-center gap-3 min-w-0">
                <CompanyIcon symbol={h.symbol} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">{h.symbol}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{h.name}</p>
                </div>
              </div>
              <div className="col-span-1 text-right text-xs font-medium text-foreground">
                {h.shares < 1 ? h.shares.toFixed(6) : h.shares.toLocaleString()}
              </div>
              <div className="col-span-2 text-right text-xs font-medium text-foreground">
                {formatCurrency(h.avgCost, 'CAD')}
              </div>
              <div className="col-span-2 text-right text-xs font-bold text-foreground">
                {formatCurrency(marketValue, 'CAD')}
              </div>
              <div
                className={cn(
                  'col-span-1 text-right text-xs font-medium',
                  dayUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                )}
              >
                {formatPercent(h.dayChangePercent)}
              </div>
              <div className="col-span-2 text-right">
                <p
                  className={cn(
                    'text-xs font-bold',
                    glUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  )}
                >
                  {glUp ? '+' : ''}
                  {formatCurrency(gainLoss, 'CAD')}
                </p>
                <p
                  className={cn(
                    'text-[10px] font-medium',
                    glUp ? 'text-emerald-600/70 dark:text-emerald-400/70' : 'text-rose-600/70 dark:text-rose-400/70'
                  )}
                >
                  {formatPercent(gainLossPercent)}
                </p>
              </div>
              <div className="col-span-1 text-right text-xs font-medium text-muted-foreground">
                {weight.toFixed(1)}%
              </div>
            </div>
          );
        })}
        {/* Summary row */}
        <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-muted/30 border-t border-border items-center">
          <div className="col-span-3 text-xs font-bold text-foreground">
            Total ({holdings.length})
          </div>
          <div className="col-span-1" />
          <div className="col-span-2 text-right text-xs font-bold text-foreground">
            {formatCurrency(totals.totalBook, 'CAD')}
          </div>
          <div className="col-span-2 text-right text-xs font-bold text-foreground">
            {formatCurrency(totals.totalMarket, 'CAD')}
          </div>
          <div className="col-span-1" />
          <div className="col-span-2 text-right">
            <p
              className={cn(
                'text-xs font-bold',
                totalUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              )}
            >
              {totalUp ? '+' : ''}
              {formatCurrency(totals.totalGainLoss, 'CAD')}
            </p>
            <p
              className={cn(
                'text-[10px] font-medium',
                totalUp ? 'text-emerald-600/70 dark:text-emerald-400/70' : 'text-rose-600/70 dark:text-rose-400/70'
              )}
            >
              {formatPercent(totalPct)}
            </p>
          </div>
          <div className="col-span-1 text-right text-xs font-bold text-muted-foreground">100%</div>
        </div>
      </div>

      {/* Mobile list */}
      <div className="md:hidden">
        {holdings.map((h) => (
          <HoldingRowMobile
            key={h.symbol}
            holding={h}
            portfolioValue={portfolioValue}
            onClick={onHoldingClick ? () => onHoldingClick(h) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

const allocationFlipVariants = {
  initial: { opacity: 0, rotateY: -8 },
  animate: { opacity: 1, rotateY: 0 },
  exit: { opacity: 0, rotateY: 8 },
  transition: { duration: 0.25 },
};

function AssetAllocationChart({
  holdings,
  portfolioValue,
}: {
  holdings: Holding[];
  portfolioValue: number;
}) {
  const [showData, setShowData] = useState(false);

  const allocation = useMemo(() => {
    const groups: Record<string, number> = {};
    holdings.forEach((h) => {
      const mv = h.shares * h.currentPrice;
      const label = h.assetType === 'stocks' ? 'Stocks' : h.assetType === 'etfs' ? 'ETFs' : h.assetType === 'private' ? 'Private' : 'Crypto';
      groups[label] = (groups[label] || 0) + mv;
    });
    return Object.entries(groups).map(([name, value]) => ({
      name,
      value,
      percent: portfolioValue > 0 ? (value / portfolioValue) * 100 : 0,
    }));
  }, [holdings, portfolioValue]);

  if (allocation.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">No allocation data</p>
      </div>
    );
  }

  const colors = ['#346154', '#A3E635', '#3E7565', '#D9F99D'];
  const hoverColors = ['#2A4D43', '#87C12C', '#346154', '#BADE5E'];

  const donutData = {
    labels: allocation.map((a) => a.name),
    datasets: [
      {
        data: allocation.map((a) => a.value),
        backgroundColor: colors.slice(0, allocation.length),
        hoverBackgroundColor: hoverColors.slice(0, allocation.length),
        borderWidth: 0,
        hoverBorderWidth: 0,
        hoverOffset: 0,
      },
    ],
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '78%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#000',
        padding: 12,
        cornerRadius: 12,
        titleFont: { size: 12, weight: 'bold' as const },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context: any) => ` ${context.label}: ${formatCurrency(context.raw, 'CAD')}`,
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 h-full flex flex-col min-h-[320px]">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-sm font-bold text-foreground">Asset Allocation</h3>
        <Button
          variant={showData ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 gap-1.5 px-2.5 text-[10px] font-bold transition-colors rounded-lg"
          onClick={() => setShowData((v) => !v)}
          aria-label={showData ? 'View chart' : 'View data'}
        >
          {showData ? (
            <>
              <PieChart className="h-3.5 w-3.5" />
              Chart
            </>
          ) : (
            <>
              <List className="h-3.5 w-3.5" />
              Data
            </>
          )}
        </Button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center min-h-0" style={{ perspective: 360 }}>
        <AnimatePresence mode="wait">
          {!showData ? (
            <motion.div
              key="chart"
              className="flex flex-col items-center justify-center w-full flex-1"
              {...allocationFlipVariants}
            >
              <div className="relative h-64 w-64 flex-shrink-0">
                <Doughnut data={donutData} options={donutOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-bold text-muted-foreground tracking-wide mb-0.5">
                    Total
                  </span>
                  <span className="text-base font-bold text-foreground tracking-tight">
                    {formatCurrency(portfolioValue, 'CAD')}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="data"
              className="space-y-3 w-full overflow-y-auto flex-1 min-h-0"
              {...allocationFlipVariants}
            >
              <div className="flex items-center justify-between gap-3 py-2 px-2 rounded-lg bg-muted/50">
                <span className="text-xs font-bold text-foreground">Total</span>
                <span className="text-sm font-bold text-foreground">
                  {formatCurrency(portfolioValue, 'CAD')}
                </span>
              </div>
              {allocation.map((a, i) => (
                <div
                  key={a.name}
                  className="flex items-center justify-between gap-3 py-2 px-2 rounded-lg hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: colors[i] }}
                    />
                    <span className="text-xs font-bold text-foreground">{a.name}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-muted-foreground">
                      {formatCurrency(a.value, 'CAD')}
                    </span>
                    <span className="text-[10px] font-bold text-foreground bg-muted px-1.5 py-0.5 rounded">
                      {a.percent.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ActivityFeed({ activities }: { activities: ActivityItem[] }) {
  if (activities.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="p-5 border-b border-border flex items-center gap-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-bold text-foreground">Recent Activity</h3>
      </div>
      <div className="divide-y divide-border">
        {activities.slice(0, 6).map((a) => {
          const Icon = getActivityIcon(a.type);
          const colorClass = getActivityColor(a.type);
          const isCredit = a.type === 'sell' || a.type === 'dividend';

          return (
            <div
              key={a.id}
              className="px-5 py-3.5 flex items-center gap-4 hover:bg-muted/40 transition-colors"
            >
              <div
                className={cn(
                  'h-8 w-8 rounded-full flex items-center justify-center shrink-0',
                  colorClass
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-foreground">{a.description}</p>
                <p className="text-[10px] text-muted-foreground">
                  {a.symbol && `${a.symbol} · `}
                  {format(new Date(a.date), 'MMM d, yyyy')}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={cn(
                    'text-xs font-bold',
                    isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'
                  )}
                >
                  {isCredit ? '+' : '-'}
                  {formatCurrency(a.amount, 'CAD')}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function InvestmentsPage() {
  const [accountId, setAccountId] = useState<AccountId>('tfsa');
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tradeInstrument, setTradeInstrument] = useState<Instrument | null>(null);
  const [tradeQuantity, setTradeQuantity] = useState('');
  const [tradeAction, setTradeAction] = useState<'buy' | 'sell'>('buy');
  const searchRef = useRef<HTMLDivElement>(null);

  const account = ACCOUNTS.find((a) => a.id === accountId) ?? ACCOUNTS[0];
  const holdings = HOLDINGS[accountId] ?? [];
  const activities = ACTIVITY[accountId] ?? [];
  const accountSeed = ACCOUNTS.findIndex((a) => a.id === accountId) * 1000 + 42;
  const availableCategories = ACCOUNT_CATEGORIES[accountId];

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return INSTRUMENTS.filter(
      (i) =>
        availableCategories.includes(i.category) &&
        (i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q))
    );
  }, [searchQuery, availableCategories]);

  const showSearchResults = searchFocused && searchQuery.length > 0;

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = useNavigate();
  const location = useLocation();

  // Open trade dialog when returning from detail page with Buy/Sell
  useEffect(() => {
    const state = location.state as { tradeSymbol?: string; action?: 'buy' | 'sell' } | null;
    if (state?.tradeSymbol) {
      const inst = INSTRUMENTS.find((i) => i.symbol === state.tradeSymbol);
      if (inst) {
        setTradeInstrument(inst);
        setTradeAction(state.action ?? 'buy');
        setTradeQuantity('');
        setTradeOpen(true);
      }
      window.history.replaceState({}, '', location.pathname);
    }
  }, [location.state, location.pathname]);

  const handleSelectInstrument = (instrument: Instrument) => {
    setSearchQuery('');
    setSearchFocused(false);
    navigate(`/investments/symbol/${instrument.symbol}`);
  };

  const handlePlaceOrder = () => {
    setTradeOpen(false);
    setTradeInstrument(null);
    setTradeQuantity('');
  };

  const { main, sub } = splitCurrency(account.balance, 'CAD');
  const dayPositive = account.dayChange >= 0;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 -mt-8 pb-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Investments</h1>
          <div className="flex items-center gap-2">
            <Select value={accountId} onValueChange={(v) => setAccountId(v as AccountId)}>
              <SelectTrigger className="w-[220px] rounded-lg border-border bg-card focus:ring-0 focus:ring-offset-0">
                <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
                <SelectValue placeholder="Account" />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNTS.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name} · {formatCurrency(a.balance, 'CAD')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Inline search */}
            <div ref={searchRef} className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder={accountId === 'venture' ? 'Search startups, private companies...' : 'Search stocks, ETFs, bonds...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  className="w-[260px] sm:w-[300px] pl-9 pr-8 h-9 rounded-lg bg-muted/30 border-border text-sm focus-visible:ring-1"
                  disabled={availableCategories.length === 0}
                />
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(''); setSearchFocused(false); }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Search results dropdown */}
              {showSearchResults && (
                <div className="absolute right-0 top-full mt-1.5 w-[340px] sm:w-[400px] rounded-xl border border-border bg-card shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border bg-muted/30">
                    {availableCategories.map((cat) => (
                      <span
                        key={cat}
                        className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider bg-background px-1.5 py-0.5 rounded"
                      >
                        {cat}
                      </span>
                    ))}
                    <span className="ml-auto text-[10px] text-muted-foreground">
                      {filteredInstruments.length} result{filteredInstruments.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="max-h-[320px] overflow-y-auto">
                    {filteredInstruments.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-6 text-center">
                        No instruments match "{searchQuery}"
                      </p>
                    ) : (
                      filteredInstruments.map((inst) => {
                        const up = inst.changePercent >= 0;
                        return (
                          <button
                            key={inst.symbol}
                            onClick={() => handleSelectInstrument(inst)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 transition-colors text-left"
                          >
                            <CompanyIcon symbol={inst.symbol} size="md" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-foreground">{inst.symbol}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{inst.name}</p>
                            </div>
                            <span className="text-[9px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                              {inst.category}
                            </span>
                            <div className="text-right shrink-0 w-20">
                              <p className="text-xs font-bold text-foreground">{formatCurrency(inst.price, 'CAD')}</p>
                              <p
                                className={cn(
                                  'text-[10px] font-medium',
                                  up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                                )}
                              >
                                {up ? '+' : ''}{inst.changePercent.toFixed(2)}%
                              </p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <Button
              className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm"
              onClick={() => { setTradeInstrument(null); setTradeQuantity(''); setTradeAction('buy'); setTradeOpen(true); }}
              disabled={availableCategories.length === 0}
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Trade</span>
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Performance Chart Card */}
      <motion.div variants={item}>
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-5">
            <p className="text-sm font-semibold text-muted-foreground mb-1">
              {account.fullName}
            </p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl font-bold tracking-tight text-foreground">{main}</span>
              <span className="text-lg font-bold text-muted-foreground/40">.{sub}</span>
            </div>
            {accountId === 'venture' ? (
              <p className="mt-1.5 text-sm font-medium text-muted-foreground">
                Private holdings · No daily quote
              </p>
            ) : (
              <div
                className={cn(
                  'flex items-center gap-1.5 mt-1.5 text-sm font-medium',
                  dayPositive
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                )}
              >
                {dayPositive ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {formatCurrency(Math.abs(account.dayChange), 'CAD')} (
                {formatPercent(account.dayChangePercent)}) today
              </div>
            )}
          </div>
          <PortfolioChart
            accountBalance={account.balance}
            accountSeed={accountSeed}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
          />
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={item}>
        <StatsRow account={account} />
      </motion.div>

      {/* Holdings + Asset Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2">
          <HoldingsTable
            holdings={holdings}
            portfolioValue={account.balance}
            onHoldingClick={(h) => navigate(`/investments/symbol/${h.symbol}`)}
          />
        </motion.div>
        <motion.div variants={item} className="lg:col-span-1">
          <AssetAllocationChart holdings={holdings} portfolioValue={account.balance} />
        </motion.div>
      </div>

      {/* Activity Feed */}
      <motion.div variants={item}>
        <ActivityFeed activities={activities} />
      </motion.div>

      {/* Trade dialog */}
      <Dialog open={tradeOpen} onOpenChange={(open) => { if (!open) { setTradeOpen(false); setTradeInstrument(null); } }}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {tradeInstrument
                ? `${tradeAction === 'buy' ? 'Buy' : 'Sell'} ${tradeInstrument.symbol}`
                : `Trade — ${account.name}`}
            </DialogTitle>
          </DialogHeader>

          {!tradeInstrument ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Select an instrument to trade in your {account.fullName}.
              </p>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search symbol or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 rounded-lg bg-muted/30 border-0 focus-visible:ring-1"
                  autoFocus
                />
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-border rounded-lg border border-border">
                {filteredInstruments.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">No matches.</p>
                ) : (
                  filteredInstruments.slice(0, 8).map((inst) => (
                    <button
                      key={inst.symbol}
                      onClick={() => { setTradeInstrument(inst); setSearchQuery(''); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 transition-colors text-left"
                    >
                      <CompanyIcon symbol={inst.symbol} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground">{inst.symbol}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{inst.name}</p>
                      </div>
                      <p className="text-xs font-medium text-foreground shrink-0">{formatCurrency(inst.price, 'CAD')}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <CompanyIcon symbol={tradeInstrument.symbol} size="lg" />
                  <div>
                    <p className="font-medium text-foreground">{tradeInstrument.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(tradeInstrument.price, 'CAD')} · {account.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setTradeInstrument(null)}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  Change
                </button>
              </div>
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button
                  onClick={() => setTradeAction('buy')}
                  className={cn(
                    'flex-1 py-2 text-sm font-bold transition-colors',
                    tradeAction === 'buy'
                      ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                      : 'bg-card text-muted-foreground hover:text-foreground'
                  )}
                >
                  Buy
                </button>
                <button
                  onClick={() => setTradeAction('sell')}
                  className={cn(
                    'flex-1 py-2 text-sm font-bold transition-colors',
                    tradeAction === 'sell'
                      ? 'bg-rose-600 text-white dark:bg-rose-500'
                      : 'bg-card text-muted-foreground hover:text-foreground'
                  )}
                >
                  Sell
                </button>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Quantity</label>
                <Input
                  type="number"
                  placeholder="0"
                  value={tradeQuantity}
                  onChange={(e) => setTradeQuantity(e.target.value)}
                  className="rounded-lg"
                  min={0}
                  step="any"
                  autoFocus
                />
              </div>
              {tradeQuantity && parseFloat(tradeQuantity) > 0 && (
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/40">
                  <span className="text-sm text-muted-foreground">Est. total</span>
                  <span className="text-sm font-bold text-foreground">
                    {formatCurrency(parseFloat(tradeQuantity) * tradeInstrument.price, 'CAD')}
                  </span>
                </div>
              )}
            </>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setTradeOpen(false); setTradeInstrument(null); }} className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm">
              Cancel
            </Button>
            {tradeInstrument && (
              <Button
                className={cn(
                  'h-10 rounded-xl px-4 font-semibold gap-2 shadow-sm',
                  tradeAction === 'buy'
                    ? 'bg-foreground text-background hover:bg-foreground/90'
                    : 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600'
                )}
                onClick={handlePlaceOrder}
                disabled={!tradeQuantity || parseFloat(tradeQuantity) <= 0}
              >
                {tradeAction === 'buy' ? 'Place buy order' : 'Place sell order'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
