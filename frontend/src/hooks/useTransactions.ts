import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { transactionService } from '@/services/transaction.service';
import { TransactionRequest, TransactionFilters, Transaction } from '@/types/transaction.types';
import { PageResponse } from '@/types/api.types';

const mockTransactions: Transaction[] = [
  { id: 1, amount: 45.50, type: 'EXPENSE', description: 'Lunch at Chipotle', notes: null, transactionDate: '2026-02-01', isRecurring: false, recurringFrequency: null, category: { id: 1, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: '' }, createdAt: '2026-02-01T12:00:00', updatedAt: '2026-02-01T12:00:00' },
  { id: 2, amount: 5200.00, type: 'INCOME', description: 'Monthly Salary', notes: 'February paycheck', transactionDate: '2026-02-01', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 10, name: 'Salary', emoji: '💰', color: '#10B981', isSystem: true, createdAt: '' }, createdAt: '2026-02-01T09:00:00', updatedAt: '2026-02-01T09:00:00' },
  { id: 3, amount: 89.99, type: 'EXPENSE', description: 'Netflix & Spotify', notes: null, transactionDate: '2026-01-31', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 3, name: 'Entertainment', emoji: '🎬', color: '#8B5CF6', isSystem: true, createdAt: '' }, createdAt: '2026-01-31T10:00:00', updatedAt: '2026-01-31T10:00:00' },
  { id: 4, amount: 156.78, type: 'EXPENSE', description: 'Grocery shopping at Costco', notes: 'Weekly groceries', transactionDate: '2026-01-30', isRecurring: false, recurringFrequency: null, category: { id: 9, name: 'Groceries', emoji: '🛒', color: '#22C55E', isSystem: true, createdAt: '' }, createdAt: '2026-01-30T15:00:00', updatedAt: '2026-01-30T15:00:00' },
  { id: 5, amount: 65.00, type: 'EXPENSE', description: 'Gas station fill-up', notes: null, transactionDate: '2026-01-29', isRecurring: false, recurringFrequency: null, category: { id: 2, name: 'Transportation', emoji: '🚗', color: '#3B82F6', isSystem: true, createdAt: '' }, createdAt: '2026-01-29T18:00:00', updatedAt: '2026-01-29T18:00:00' },
  { id: 6, amount: 150.00, type: 'EXPENSE', description: 'Electric bill', notes: null, transactionDate: '2026-01-28', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 5, name: 'Bills & Utilities', emoji: '📄', color: '#6366F1', isSystem: true, createdAt: '' }, createdAt: '2026-01-28T09:00:00', updatedAt: '2026-01-28T09:00:00' },
  { id: 7, amount: 249.99, type: 'EXPENSE', description: 'New headphones', notes: 'Sony WH-1000XM5', transactionDate: '2026-01-27', isRecurring: false, recurringFrequency: null, category: { id: 4, name: 'Shopping', emoji: '🛍️', color: '#EC4899', isSystem: true, createdAt: '' }, createdAt: '2026-01-27T14:00:00', updatedAt: '2026-01-27T14:00:00' },
  { id: 8, amount: 32.50, type: 'EXPENSE', description: 'Coffee with friends', notes: null, transactionDate: '2026-01-26', isRecurring: false, recurringFrequency: null, category: { id: 1, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: '' }, createdAt: '2026-01-26T16:00:00', updatedAt: '2026-01-26T16:00:00' },
  { id: 9, amount: 500.00, type: 'INCOME', description: 'Freelance project', notes: 'Website redesign', transactionDate: '2026-01-25', isRecurring: false, recurringFrequency: null, category: { id: 12, name: 'Other', emoji: '📦', color: '#6B7280', isSystem: true, createdAt: '' }, createdAt: '2026-01-25T11:00:00', updatedAt: '2026-01-25T11:00:00' },
  { id: 10, amount: 75.00, type: 'EXPENSE', description: 'Gym membership', notes: null, transactionDate: '2026-01-24', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 6, name: 'Health', emoji: '💊', color: '#10B981', isSystem: true, createdAt: '' }, createdAt: '2026-01-24T08:00:00', updatedAt: '2026-01-24T08:00:00' },
];

const mockPageResponse: PageResponse<Transaction> = {
  content: mockTransactions,
  totalElements: mockTransactions.length,
  totalPages: 1,
  size: 20,
  number: 0,
  first: true,
  last: true,
};

export function useTransactions(page = 0, size = 20, filters?: TransactionFilters) {
  return useQuery({
    queryKey: ['transactions', page, size, filters],
    queryFn: () => transactionService.getAll(page, size, filters),
    placeholderData: mockPageResponse,
    retry: false,
  });
}

export function useTransaction(id: number) {
  return useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionService.getById(id),
    enabled: !!id,
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TransactionRequest) => transactionService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Transaction added');
    },
    onError: () => {
      toast.error('Failed to add transaction');
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TransactionRequest }) =>
      transactionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Transaction updated');
    },
    onError: () => {
      toast.error('Failed to update transaction');
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => transactionService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Transaction deleted');
    },
    onError: () => {
      toast.error('Failed to delete transaction');
    },
  });
}
