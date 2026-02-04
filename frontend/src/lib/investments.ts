import { format, subDays, subMonths } from 'date-fns';

export type AccountId = 'tfsa' | 'rrsp' | 'fhsa' | 'personal' | 'cash' | 'venture';
export type TimeRange = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

export interface Instrument {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  category: 'Stocks' | 'ETFs' | 'Crypto' | 'Bonds' | 'Private';
}

export interface AccountOption {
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

export interface Holding {
  symbol: string;
  name: string;
  assetType: 'stocks' | 'etfs' | 'crypto' | 'private';
  shares: number;
  avgCost: number;
  currentPrice: number;
  dayChangePercent: number;
}

export const INSTRUMENTS: Instrument[] = [
  { symbol: 'SHOP', name: 'Shopify Inc', price: 72.45, changePercent: 1.24, category: 'Stocks' },
  { symbol: 'RY', name: 'Royal Bank of Canada', price: 142.8, changePercent: -0.31, category: 'Stocks' },
  { symbol: 'TD', name: 'Toronto-Dominion Bank', price: 78.92, changePercent: 0.58, category: 'Stocks' },
  { symbol: 'BMO', name: 'Bank of Montreal', price: 128.5, changePercent: -0.12, category: 'Stocks' },
  { symbol: 'CNR', name: 'Canadian National Railway', price: 178.2, changePercent: 0.89, category: 'Stocks' },
  { symbol: 'ENB', name: 'Enbridge Inc', price: 54.3, changePercent: 0.22, category: 'Stocks' },
  { symbol: 'CP', name: 'Canadian Pacific Kansas City', price: 112.45, changePercent: 0.65, category: 'Stocks' },
  { symbol: 'XEQT', name: 'iShares Core Equity ETF Portfolio', price: 32.18, changePercent: 0.42, category: 'ETFs' },
  { symbol: 'VFV', name: 'Vanguard S&P 500 Index ETF', price: 128.5, changePercent: 0.67, category: 'ETFs' },
  { symbol: 'VEQT', name: 'Vanguard All-Equity ETF', price: 42.9, changePercent: 0.38, category: 'ETFs' },
  { symbol: 'ZSP', name: 'BMO S&P 500 Index ETF', price: 62.4, changePercent: 0.55, category: 'ETFs' },
  { symbol: 'XIC', name: 'iShares S&P/TSX Capped Composite', price: 28.75, changePercent: -0.21, category: 'ETFs' },
  { symbol: 'ZAG', name: 'BMO Aggregate Bond Index ETF', price: 14.28, changePercent: 0.08, category: 'Bonds' },
  { symbol: 'XBB', name: 'iShares Core Canadian Universe Bond', price: 27.42, changePercent: -0.05, category: 'Bonds' },
  { symbol: 'VAB', name: 'Vanguard Canadian Aggregate Bond', price: 24.65, changePercent: 0.03, category: 'Bonds' },
  { symbol: 'CLF', name: 'iShares 1-5 Year Laddered Corp Bond', price: 17.82, changePercent: 0.12, category: 'Bonds' },
  { symbol: 'BTC', name: 'Bitcoin', price: 97234, changePercent: 2.1, category: 'Crypto' },
  { symbol: 'ETH', name: 'Ethereum', price: 3456, changePercent: 1.8, category: 'Crypto' },
  { symbol: 'SOL', name: 'Solana', price: 198.5, changePercent: -0.5, category: 'Crypto' },
  { symbol: 'NEXTA', name: 'NextAI Inc (Seed)', price: 12.5, changePercent: 0, category: 'Private' },
  { symbol: 'GREEN', name: 'GreenScale Energy (Series A)', price: 8.75, changePercent: 0, category: 'Private' },
  { symbol: 'HEALTH', name: 'HealthBridge Diagnostics (Series B)', price: 22, changePercent: 0, category: 'Private' },
  { symbol: 'FINX', name: 'FinX Payments (Seed)', price: 5.25, changePercent: 0, category: 'Private' },
  { symbol: 'DEEPTECH', name: 'DeepTech Labs (Series A)', price: 15, changePercent: 0, category: 'Private' },
];

export const ACCOUNT_CATEGORIES: Record<AccountId, Instrument['category'][]> = {
  tfsa: ['Stocks', 'ETFs', 'Bonds'],
  rrsp: ['Stocks', 'ETFs', 'Bonds'],
  fhsa: ['ETFs', 'Bonds'],
  personal: ['Stocks', 'ETFs', 'Bonds', 'Crypto'],
  cash: [],
  venture: ['Private'],
};

export const ACCOUNTS: AccountOption[] = [
  { id: 'tfsa', name: 'TFSA', fullName: 'Tax-Free Savings Account', balance: 47832.15, bookValue: 38500, dayChange: 234.67, dayChangePercent: 0.49, totalReturn: 9332.15, totalReturnPercent: 24.24, dividendsEarned: 1247.82, totalDeposits: 38500 },
  { id: 'rrsp', name: 'RRSP', fullName: 'Registered Retirement Savings Plan', balance: 23456.78, bookValue: 19200, dayChange: -89.23, dayChangePercent: -0.38, totalReturn: 4256.78, totalReturnPercent: 22.17, dividendsEarned: 634.5, totalDeposits: 19200 },
  { id: 'fhsa', name: 'FHSA', fullName: 'First Home Savings Account', balance: 8124.5, bookValue: 8000, dayChange: 12.3, dayChangePercent: 0.15, totalReturn: 124.5, totalReturnPercent: 1.56, dividendsEarned: 42.1, totalDeposits: 8000 },
  { id: 'personal', name: 'Personal', fullName: 'Non-Registered Account', balance: 15678.9, bookValue: 12500, dayChange: 156.4, dayChangePercent: 1.01, totalReturn: 3178.9, totalReturnPercent: 25.43, dividendsEarned: 389.2, totalDeposits: 12500 },
  { id: 'cash', name: 'Cash', fullName: 'Cash Account', balance: 2450, bookValue: 2450, dayChange: 0, dayChangePercent: 0, totalReturn: 0, totalReturnPercent: 0, dividendsEarned: 0, totalDeposits: 2450 },
  { id: 'venture', name: 'Venture', fullName: 'Private Capital Account', balance: 87500, bookValue: 62000, dayChange: 0, dayChangePercent: 0, totalReturn: 25500, totalReturnPercent: 41.13, dividendsEarned: 0, totalDeposits: 62000 },
];

export const HOLDINGS: Record<AccountId, Holding[]> = {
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
    { symbol: 'SHOP', name: 'Shopify Inc', assetType: 'stocks', shares: 80, avgCost: 55, currentPrice: 72.45, dayChangePercent: 1.24 },
    { symbol: 'ETH', name: 'Ethereum', assetType: 'crypto', shares: 1.5, avgCost: 2800, currentPrice: 3456, dayChangePercent: 1.8 },
    { symbol: 'SOL', name: 'Solana', assetType: 'crypto', shares: 12, avgCost: 145, currentPrice: 198.5, dayChangePercent: -0.5 },
  ],
  cash: [],
  venture: [
    { symbol: 'NEXTA', name: 'NextAI Inc (Seed)', assetType: 'private', shares: 4000, avgCost: 8, currentPrice: 12.5, dayChangePercent: 0 },
    { symbol: 'GREEN', name: 'GreenScale Energy (Series A)', assetType: 'private', shares: 2000, avgCost: 5.5, currentPrice: 8.75, dayChangePercent: 0 },
    { symbol: 'HEALTH', name: 'HealthBridge Diagnostics (Series B)', assetType: 'private', shares: 500, avgCost: 18, currentPrice: 22, dayChangePercent: 0 },
    { symbol: 'FINX', name: 'FinX Payments (Seed)', assetType: 'private', shares: 3000, avgCost: 3.25, currentPrice: 5.25, dayChangePercent: 0 },
  ],
};

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getInstrumentBySymbol(symbol: string): Instrument | undefined {
  return INSTRUMENTS.find((i) => i.symbol.toUpperCase() === symbol.toUpperCase());
}

export function generateChartData(
  range: TimeRange,
  baseValue: number,
  seed: number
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
  const rng = mulberry32(seed + range.charCodeAt(0));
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
      labels.push(`${hour > 12 ? hour - 12 : hour}:${String(min).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`);
    } else if (range === 'ALL') {
      labels.push(format(subMonths(now, Math.round((cfg.daysBack / 30) * (1 - i / (cfg.points - 1)))), 'MMM yy'));
    } else {
      labels.push(format(subDays(now, daysAgo), 'MMM d'));
    }
  }
  return { labels, values };
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

/** Monthly balance trend for account performance charts. Compatible with ModernMonthlyTrend performance variant. */
export interface AccountBalanceTrendPoint {
  month: number;
  monthName: string;
  income: number;
  expense: number;
  balance?: number;
}

export function getAccountMonthlyBalanceTrend(accountId: AccountId): AccountBalanceTrendPoint[] {
  const account = ACCOUNTS.find((a) => a.id === accountId);
  if (!account) return [];
  const { balance, bookValue } = account;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const rng = mulberry32(accountId.charCodeAt(0) * 1000);
  const result: AccountBalanceTrendPoint[] = [];
  for (let m = 1; m <= 6; m++) {
    const progress = m / 6;
    const historicalBalance = bookValue + (balance - bookValue) * (0.2 + 0.8 * progress) * (0.9 + rng() * 0.2);
    result.push({
      month: m,
      monthName: months[m - 1],
      income: 0,
      expense: 0,
      balance: Math.round(historicalBalance * 100) / 100,
    });
  }
  return result;
}
