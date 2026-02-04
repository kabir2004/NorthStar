import { Transaction } from './transaction.types';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  status: number;
  message: string;
  error?: string;
  path?: string;
  timestamp?: string;
  fieldErrors?: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
}

export interface CategoryBreakdown {
  categoryId: number;
  categoryName: string;
  emoji: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: number;
  monthName: string;
  income: number;
  expense: number;
}

export interface DashboardResponse {
  balance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  categoryBreakdown: CategoryBreakdown[];
  monthlyTrend: MonthlyTrend[];
  recentTransactions: Transaction[];
}

export interface ReportResponse {
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  savingsRate: number;
  categoryBreakdown?: CategoryBreakdown[];
  monthlyTrend?: MonthlyTrend[];
}
