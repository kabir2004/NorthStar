import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboard.service';
import { DashboardResponse } from '@/types/api.types';

const mockDashboardData: DashboardResponse = {
  balance: 12450.75,
  monthlyIncome: 5200.00,
  monthlyExpense: 3240.50,
  categoryBreakdown: [
    { categoryId: 1, categoryName: 'Food & Dining', emoji: '🍔', color: '#F59E0B', amount: 850.25, percentage: 26.2 },
    { categoryId: 9, categoryName: 'Groceries', emoji: '🛒', color: '#22C55E', amount: 620.00, percentage: 19.1 },
    { categoryId: 2, categoryName: 'Transportation', emoji: '🚗', color: '#3B82F6', amount: 480.50, percentage: 14.8 },
    { categoryId: 5, categoryName: 'Bills & Utilities', emoji: '📄', color: '#6366F1', amount: 450.00, percentage: 13.9 },
    { categoryId: 3, categoryName: 'Entertainment', emoji: '🎬', color: '#8B5CF6', amount: 340.75, percentage: 10.5 },
    { categoryId: 4, categoryName: 'Shopping', emoji: '🛍️', color: '#EC4899', amount: 499.00, percentage: 15.4 },
  ],
  monthlyTrend: [
    { month: 1, monthName: 'JAN', income: 5000, expense: 3200 },
    { month: 2, monthName: 'FEB', income: 5200, expense: 2900 },
    { month: 3, monthName: 'MAR', income: 4800, expense: 3500 },
    { month: 4, monthName: 'APR', income: 5100, expense: 3100 },
    { month: 5, monthName: 'MAY', income: 5500, expense: 3400 },
    { month: 6, monthName: 'JUN', income: 5200, expense: 3240 },
  ],
  recentTransactions: [
    { id: 1, amount: 45.50, type: 'EXPENSE', description: 'Lunch at Chipotle', notes: null, transactionDate: '2026-02-01', isRecurring: false, recurringFrequency: null, category: { id: 1, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: '' }, createdAt: '2026-02-01T12:00:00', updatedAt: '2026-02-01T12:00:00' },
    { id: 2, amount: 5200.00, type: 'INCOME', description: 'Monthly Salary', notes: null, transactionDate: '2026-02-01', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 10, name: 'Salary', emoji: '💰', color: '#10B981', isSystem: true, createdAt: '' }, createdAt: '2026-02-01T09:00:00', updatedAt: '2026-02-01T09:00:00' },
    { id: 3, amount: 89.99, type: 'EXPENSE', description: 'Netflix & Spotify', notes: null, transactionDate: '2026-01-31', isRecurring: true, recurringFrequency: 'MONTHLY', category: { id: 3, name: 'Entertainment', emoji: '🎬', color: '#8B5CF6', isSystem: true, createdAt: '' }, createdAt: '2026-01-31T10:00:00', updatedAt: '2026-01-31T10:00:00' },
    { id: 4, amount: 156.78, type: 'EXPENSE', description: 'Grocery shopping', notes: null, transactionDate: '2026-01-30', isRecurring: false, recurringFrequency: null, category: { id: 9, name: 'Groceries', emoji: '🛒', color: '#22C55E', isSystem: true, createdAt: '' }, createdAt: '2026-01-30T15:00:00', updatedAt: '2026-01-30T15:00:00' },
    { id: 5, amount: 65.00, type: 'EXPENSE', description: 'Gas station', notes: null, transactionDate: '2026-01-29', isRecurring: false, recurringFrequency: null, category: { id: 2, name: 'Transportation', emoji: '🚗', color: '#3B82F6', isSystem: true, createdAt: '' }, createdAt: '2026-01-29T18:00:00', updatedAt: '2026-01-29T18:00:00' },
  ],
};

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getStats(),
    placeholderData: mockDashboardData,
    retry: false,
  });
}
