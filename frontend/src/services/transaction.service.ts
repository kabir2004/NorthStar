import api from './api';
import { Transaction, TransactionRequest, TransactionFilters } from '@/types/transaction.types';
import { PageResponse } from '@/types/api.types';

export const transactionService = {
  async getAll(page = 0, size = 20, filters?: TransactionFilters): Promise<PageResponse<Transaction>> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('size', size.toString());

    if (filters?.type) params.append('type', filters.type);
    if (filters?.categoryId) params.append('categoryId', filters.categoryId.toString());
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get<PageResponse<Transaction>>(`/transactions?${params}`);
    return response.data;
  },

  async getById(id: number): Promise<Transaction> {
    const response = await api.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  async create(data: TransactionRequest): Promise<Transaction> {
    const response = await api.post<Transaction>('/transactions', data);
    return response.data;
  },

  async update(id: number, data: TransactionRequest): Promise<Transaction> {
    const response = await api.put<Transaction>(`/transactions/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },
};
