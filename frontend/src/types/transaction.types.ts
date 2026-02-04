import { Category } from './category.types';

export type TransactionType = 'EXPENSE' | 'INCOME';
export type RecurringFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface Transaction {
  id: number;
  amount: number;
  type: TransactionType;
  description: string | null;
  notes: string | null;
  transactionDate: string;
  isRecurring: boolean;
  recurringFrequency: RecurringFrequency | null;
  category: Category | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRequest {
  amount: number;
  type: TransactionType;
  categoryId?: number | null;
  description?: string;
  notes?: string;
  transactionDate: string;
  isRecurring?: boolean;
  recurringFrequency?: RecurringFrequency;
}

export interface TransactionFilters {
  type?: TransactionType;
  categoryId?: number;
  startDate?: string;
  endDate?: string;
}
