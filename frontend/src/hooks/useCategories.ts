import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { categoryService } from '@/services/category.service';
import { CategoryRequest, Category } from '@/types/category.types';

const mockCategories: Category[] = [
  { id: 1, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: '' },
  { id: 2, name: 'Transportation', emoji: '🚗', color: '#3B82F6', isSystem: true, createdAt: '' },
  { id: 3, name: 'Entertainment', emoji: '🎬', color: '#8B5CF6', isSystem: true, createdAt: '' },
  { id: 4, name: 'Shopping', emoji: '🛍️', color: '#EC4899', isSystem: true, createdAt: '' },
  { id: 5, name: 'Bills & Utilities', emoji: '📄', color: '#6366F1', isSystem: true, createdAt: '' },
  { id: 6, name: 'Health', emoji: '💊', color: '#10B981', isSystem: true, createdAt: '' },
  { id: 7, name: 'Travel', emoji: '✈️', color: '#14B8A6', isSystem: true, createdAt: '' },
  { id: 8, name: 'Education', emoji: '📚', color: '#F97316', isSystem: true, createdAt: '' },
  { id: 9, name: 'Groceries', emoji: '🛒', color: '#22C55E', isSystem: true, createdAt: '' },
  { id: 10, name: 'Salary', emoji: '💰', color: '#10B981', isSystem: true, createdAt: '' },
  { id: 11, name: 'Investments', emoji: '📈', color: '#0EA5E9', isSystem: true, createdAt: '' },
  { id: 12, name: 'Other', emoji: '📦', color: '#6B7280', isSystem: true, createdAt: '' },
  { id: 13, name: 'Coffee', emoji: '☕', color: '#92400E', isSystem: false, createdAt: '' },
  { id: 14, name: 'Gaming', emoji: '🎮', color: '#7C3AED', isSystem: false, createdAt: '' },
];

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
    placeholderData: mockCategories,
    retry: false,
  });
}

export function useCategory(id: number) {
  return useQuery({
    queryKey: ['category', id],
    queryFn: () => categoryService.getById(id),
    enabled: !!id,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CategoryRequest) => categoryService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category created');
    },
    onError: () => {
      toast.error('Failed to create category');
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: CategoryRequest }) =>
      categoryService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category updated');
    },
    onError: () => {
      toast.error('Failed to update category');
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => categoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted');
    },
    onError: () => {
      toast.error('Failed to delete category');
    },
  });
}
