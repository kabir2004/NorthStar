import type { InternalAxiosRequestConfig } from 'axios';
import type { User } from '@/types/auth.types';
import type { DashboardResponse, PageResponse, ReportResponse } from '@/types/api.types';
import type { Category } from '@/types/category.types';
import type { Transaction } from '@/types/transaction.types';
import type { Budget } from '@/types/budget.types';

const mockUser: User = {
  id: 1,
  email: 'offline@demo.app',
  firstName: 'Offline',
  lastName: 'Demo',
  currency: 'CAD',
  createdAt: new Date().toISOString(),
};

const emptyPage = <T>(content: T[] = []): PageResponse<T> => ({
  content,
  totalElements: content.length,
  totalPages: 1,
  size: 20,
  number: 0,
  first: true,
  last: true,
});

const emptyReport = (): ReportResponse => ({
  startDate: new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1).toISOString().slice(0, 10),
  endDate: new Date().toISOString().slice(0, 10),
  totalIncome: 12500.00,
  totalExpense: 8420.50,
  netSavings: 4079.50,
  savingsRate: 32.6,
  categoryBreakdown: [
    { categoryId: 1, categoryName: 'Housing', emoji: '🏠', color: '#1E293B', amount: 3200.00, percentage: 38.0 },
    { categoryId: 2, categoryName: 'Food & Dining', emoji: '🍔', color: '#F59E0B', amount: 1450.50, percentage: 17.2 },
    { categoryId: 3, categoryName: 'Salary', emoji: '💰', color: '#10B981', amount: 0, percentage: 0 },
    { categoryId: 4, categoryName: 'Entertainment', emoji: '🎬', color: '#F43F5E', amount: 850.00, percentage: 10.1 },
    { categoryId: 5, categoryName: 'Software', emoji: '💻', color: '#6366F1', amount: 420.00, percentage: 5.0 },
    { categoryId: 6, categoryName: 'Transportation', emoji: '🚗', color: '#3B82F6', amount: 1200.00, percentage: 14.2 },
    { categoryId: 7, categoryName: 'Shopping', emoji: '🛍️', color: '#EC4899', amount: 1300.00, percentage: 15.5 },
  ],
  monthlyTrend: [
    { month: 1, monthName: 'Jan', income: 4200, expense: 3100 },
    { month: 2, monthName: 'Feb', income: 4500, expense: 2800 },
    { month: 3, monthName: 'Mar', income: 4200, expense: 3400 },
    { month: 4, monthName: 'Apr', income: 4800, expense: 3200 },
    { month: 5, monthName: 'May', income: 4500, expense: 3000 },
    { month: 6, monthName: 'Jun', income: 5000, expense: 3240 },
  ],
});

const dashboardData: DashboardResponse = {
  balance: 74503.63,
  monthlyIncome: 101333.00,
  monthlyExpense: 26830.00,
  categoryBreakdown: [
    { categoryId: 1, categoryName: 'Salary', emoji: '💰', color: '#10B981', amount: 28300, percentage: 30 },
    { categoryId: 2, categoryName: 'Business', emoji: '🏢', color: '#3B82F6', amount: 38500, percentage: 40 },
    { categoryId: 3, categoryName: 'Investment', emoji: '📈', color: '#8B5CF6', amount: 34400, percentage: 30 },
  ],
  monthlyTrend: [
    { month: 1, monthName: 'Jan', income: 84000, expense: 32000 },
    { month: 2, monthName: 'Feb', income: 89000, expense: 35000 },
    { month: 3, monthName: 'Mar', income: 92000, expense: 38000 },
    { month: 4, monthName: 'Apr', income: 95000, expense: 42000 },
    { month: 5, monthName: 'May', income: 98000, expense: 45000 },
    { month: 6, monthName: 'Jun', income: 102000, expense: 48000 },
  ],
  recentTransactions: [
    {
      id: 1,
      amount: 850.00,
      type: 'EXPENSE',
      description: 'Youtube Subscription',
      notes: null,
      transactionDate: '2024-08-02T11:00:00Z',
      isRecurring: true,
      recurringFrequency: 'MONTHLY',
      category: { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
      createdAt: '2024-08-02T11:00:00Z',
      updatedAt: '2024-08-02T11:00:00Z'
    },
    {
      id: 2,
      amount: 15.00,
      type: 'EXPENSE',
      description: 'Spotify Premium',
      notes: null,
      transactionDate: '2024-06-01T01:58:00Z',
      isRecurring: true,
      recurringFrequency: 'MONTHLY',
      category: { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
      createdAt: '2024-06-01T01:58:00Z',
      updatedAt: '2024-06-01T01:58:00Z'
    },
    {
      id: 3,
      amount: 1250.05,
      type: 'EXPENSE',
      description: 'Figma Pro',
      notes: null,
      transactionDate: '2024-05-21T09:11:00Z',
      isRecurring: true,
      recurringFrequency: 'YEARLY',
      category: { id: 5, name: 'Software', emoji: '💻', color: '#6366F1', isSystem: true, createdAt: new Date().toISOString() },
      createdAt: '2024-05-21T09:11:00Z',
      updatedAt: '2024-05-21T09:11:00Z'
    }
  ],
};

function getMockData(config: InternalAxiosRequestConfig): unknown {
  const url = config.url ?? '';
  const method = (config.method ?? 'get').toLowerCase();

  if (url.startsWith('/auth/me') && method === 'get') return mockUser;
  if (url.startsWith('/dashboard/stats') && method === 'get') return dashboardData;
  if (url.startsWith('/transactions')) {
    if (method === 'get') {
      if (url.match(/\/transactions\/\d+$/)) return null;
      return emptyPage<Transaction>([
        {
          id: 1,
          amount: 850.00,
          type: 'EXPENSE',
          description: 'Youtube Subscription',
          notes: 'Family plan monthly',
          transactionDate: '2024-08-02T11:00:00Z',
          isRecurring: true,
          recurringFrequency: 'MONTHLY',
          category: { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-08-02T11:00:00Z',
          updatedAt: '2024-08-02T11:00:00Z'
        },
        {
          id: 2,
          amount: 15.00,
          type: 'EXPENSE',
          description: 'Spotify Premium',
          notes: null,
          transactionDate: '2024-06-01T01:58:00Z',
          isRecurring: true,
          recurringFrequency: 'MONTHLY',
          category: { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-06-01T01:58:00Z',
          updatedAt: '2024-06-01T01:58:00Z'
        },
        {
          id: 3,
          amount: 1250.05,
          type: 'EXPENSE',
          description: 'Figma Pro',
          notes: 'UI Design Tool',
          transactionDate: '2024-05-21T09:11:00Z',
          isRecurring: true,
          recurringFrequency: 'YEARLY',
          category: { id: 5, name: 'Software', emoji: '💻', color: '#6366F1', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-05-21T09:11:00Z',
          updatedAt: '2024-05-21T09:11:00Z'
        },
        {
          id: 4,
          amount: 4500.00,
          type: 'INCOME',
          description: 'Software Engineering Salary',
          notes: 'Monthly payout',
          transactionDate: '2024-08-01T09:00:00Z',
          isRecurring: true,
          recurringFrequency: 'MONTHLY',
          category: { id: 1, name: 'Salary', emoji: '💰', color: '#10B981', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-08-01T09:00:00Z',
          updatedAt: '2024-08-01T09:00:00Z'
        },
        {
          id: 5,
          amount: 120.50,
          type: 'EXPENSE',
          description: 'Uber Eats',
          notes: 'Dinner at home',
          transactionDate: '2024-08-03T20:15:00Z',
          isRecurring: false,
          recurringFrequency: null,
          category: { id: 6, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-08-03T20:15:00Z',
          updatedAt: '2024-08-03T20:15:00Z'
        },
        {
          id: 6,
          amount: 250.00,
          type: 'EXPENSE',
          description: 'Groceries - Whole Foods',
          notes: null,
          transactionDate: '2024-08-04T14:30:00Z',
          isRecurring: true,
          recurringFrequency: 'WEEKLY',
          category: { id: 6, name: 'Food & Dining', emoji: '🛒', color: '#F59E0B', isSystem: true, createdAt: new Date().toISOString() },
          createdAt: '2024-08-04T14:30:00Z',
          updatedAt: '2024-08-04T14:30:00Z'
        }
      ]);
    }
    if (method === 'post' && config.data) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      return { id: 1, ...body, category: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
    if (method === 'put' && config.data) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      return { ...body, updatedAt: new Date().toISOString() };
    }
    if (method === 'delete') return undefined;
  }
  if (url.startsWith('/categories')) {
    if (method === 'get') {
      if (url.match(/\/categories\/\d+$/)) return { id: 1, name: '', emoji: '', color: '', isSystem: false, createdAt: new Date().toISOString() };
      return [
        { id: 1, name: 'Salary', emoji: '💰', color: '#10B981', isSystem: true, createdAt: new Date().toISOString() },
        { id: 2, name: 'Investments', emoji: '📈', color: '#3B82F6', isSystem: true, createdAt: new Date().toISOString() },
        { id: 3, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: new Date().toISOString() },
        { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
        { id: 5, name: 'Software', emoji: '💻', color: '#6366F1', isSystem: true, createdAt: new Date().toISOString() },
        { id: 6, name: 'Transportation', emoji: '🚗', color: '#1E293B', isSystem: true, createdAt: new Date().toISOString() },
        { id: 7, name: 'Shopping', emoji: '🛍️', color: '#EC4899', isSystem: true, createdAt: new Date().toISOString() },
        { id: 8, name: 'Housing', emoji: '🏠', color: '#8B5CF6', isSystem: true, createdAt: new Date().toISOString() },
        { id: 9, name: 'Freelance', emoji: '💻', color: '#06B6D4', isSystem: false, createdAt: new Date().toISOString() },
        { id: 10, name: 'Gift', emoji: '🎁', color: '#F97316', isSystem: false, createdAt: new Date().toISOString() },
      ];
    }
    if (method === 'post' && config.data) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      return { id: 1, ...body, isSystem: false, createdAt: new Date().toISOString() };
    }
    if (method === 'put' && config.data) {
      const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      return { ...body };
    }
    if (method === 'delete') return undefined;
  }
  if (url.startsWith('/budgets')) {
    if (method === 'get') {
      if (url.match(/\/budgets\/\d+$/)) return null;
      return [
        {
          id: 1,
          category: { id: 3, name: 'Food & Dining', emoji: '🍔', color: '#F59E0B', isSystem: true, createdAt: new Date().toISOString() },
          amount: 800.00,
          spent: 540.20,
          remaining: 259.80,
          percentUsed: 67.5,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 2,
          category: { id: 4, name: 'Entertainment', emoji: '🎬', color: '#F43F5E', isSystem: true, createdAt: new Date().toISOString() },
          amount: 300.00,
          spent: 315.00,
          remaining: -15.00,
          percentUsed: 105.0,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 3,
          category: { id: 6, name: 'Transportation', emoji: '🚗', color: '#1E293B', isSystem: true, createdAt: new Date().toISOString() },
          amount: 400.00,
          spent: 380.00,
          remaining: 20.00,
          percentUsed: 95.0,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 4,
          category: { id: 5, name: 'Software', emoji: '💻', color: '#6366F1', isSystem: true, createdAt: new Date().toISOString() },
          amount: 200.00,
          spent: 45.00,
          remaining: 155.00,
          percentUsed: 22.5,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 5,
          category: { id: 7, name: 'Shopping', emoji: '🛍️', color: '#EC4899', isSystem: true, createdAt: new Date().toISOString() },
          amount: 500.00,
          spent: 120.00,
          remaining: 380.00,
          percentUsed: 24.0,
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }
    if (method === 'post' && config.data) return { id: 1, ...JSON.parse(typeof config.data === 'string' ? config.data : JSON.stringify(config.data)), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (method === 'delete') return undefined;
  }
  if (url.startsWith('/reports/')) {
    if (method === 'get') return emptyReport();
    if (url.includes('export-pdf')) return new Blob();
  }

  return null;
}

export function buildOfflineMockResponse(config: InternalAxiosRequestConfig): { data: unknown; status: number; statusText: string; headers: Record<string, string>; config: InternalAxiosRequestConfig } {
  const data = getMockData(config);
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
}
