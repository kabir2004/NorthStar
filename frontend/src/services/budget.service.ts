import api from './api';
import { Budget, BudgetRequest } from '@/types/budget.types';

export const budgetService = {
  async getAll(month?: number, year?: number): Promise<Budget[]> {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());

    const url = params.toString() ? `/budgets?${params}` : '/budgets';
    const response = await api.get<Budget[]>(url);
    return response.data;
  },

  async getById(id: number): Promise<Budget> {
    const response = await api.get<Budget>(`/budgets/${id}`);
    return response.data;
  },

  async createOrUpdate(data: BudgetRequest): Promise<Budget> {
    const response = await api.post<Budget>('/budgets', data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/budgets/${id}`);
  },
};
