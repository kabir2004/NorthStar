import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { budgetService } from '@/services/budget.service';
import { BudgetRequest, Budget } from '@/types/budget.types';

const mockBudgets: Budget[] = [
  { id: 1, category: { id: 1, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: '' }, amount: 600, spent: 450.25, remaining: 149.75, percentUsed: 75.0, month: 2, year: 2026, createdAt: '', updatedAt: '' },
  { id: 2, category: { id: 9, name: 'Groceries', emoji: '🛒', color: '#22C55E', isSystem: true, createdAt: '' }, amount: 500, spent: 420.00, remaining: 80.00, percentUsed: 84.0, month: 2, year: 2026, createdAt: '', updatedAt: '' },
  { id: 3, category: { id: 2, name: 'Transportation', emoji: '🚗', color: '#3B82F6', isSystem: true, createdAt: '' }, amount: 300, spent: 180.50, remaining: 119.50, percentUsed: 60.2, month: 2, year: 2026, createdAt: '', updatedAt: '' },
  { id: 4, category: { id: 3, name: 'Entertainment', emoji: '🎬', color: '#8B5CF6', isSystem: true, createdAt: '' }, amount: 200, spent: 189.99, remaining: 10.01, percentUsed: 95.0, month: 2, year: 2026, createdAt: '', updatedAt: '' },
  { id: 5, category: { id: 4, name: 'Shopping', emoji: '🛍️', color: '#EC4899', isSystem: true, createdAt: '' }, amount: 400, spent: 499.00, remaining: -99.00, percentUsed: 124.8, month: 2, year: 2026, createdAt: '', updatedAt: '' },
  { id: 6, category: { id: 6, name: 'Health', emoji: '💊', color: '#10B981', isSystem: true, createdAt: '' }, amount: 150, spent: 75.00, remaining: 75.00, percentUsed: 50.0, month: 2, year: 2026, createdAt: '', updatedAt: '' },
];

export function useBudgets(month?: number, year?: number) {
  return useQuery({
    queryKey: ['budgets', month, year],
    queryFn: () => budgetService.getAll(month, year),
    placeholderData: mockBudgets,
    retry: false,
  });
}

export function useBudget(id: number) {
  return useQuery({
    queryKey: ['budget', id],
    queryFn: () => budgetService.getById(id),
    enabled: !!id,
  });
}

export function useCreateOrUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BudgetRequest) => budgetService.createOrUpdate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget saved');
    },
    onError: () => {
      toast.error('Failed to save budget');
    },
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => budgetService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      toast.success('Budget deleted');
    },
    onError: () => {
      toast.error('Failed to delete budget');
    },
  });
}
