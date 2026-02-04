import { Category } from './category.types';

export interface Budget {
  id: number;
  category: Category;
  amount: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetRequest {
  categoryId: number;
  amount: number;
  month: number;
  year: number;
}
