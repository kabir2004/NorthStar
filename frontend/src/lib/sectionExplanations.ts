import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Inbox,
  LineChart,
  Receipt,
  PiggyBank,
  FileText,
  Zap,
  FolderOpen,
  Settings,
  Landmark,
  Sparkles,
} from 'lucide-react';
import type { TourSectionId } from '@/stores/tutorialStore';

export interface SectionExplainerContent {
  id: TourSectionId;
  title: string;
  description: string;
  icon: LucideIcon;
  cta?: { label: string; href: string };
  steps?: Array<{
    title: string;
    description: string;
    icon: LucideIcon;
    cta?: { label: string; href: string };
  }>;
}

const PATH_TO_SECTION: Record<string, TourSectionId> = {
  '/': 'dashboard',
  '/inbox': 'inbox',
  '/analyst': 'analyst',
  '/transactions': 'transactions',
  '/budgets': 'budgets',
  '/reports': 'reports',
  '/rules-automation': 'automation',
  '/documents': 'documents',
  '/settings': 'settings',
};

export const SECTION_CONTENT: Record<TourSectionId, SectionExplainerContent> = {
  dashboard: {
    id: 'dashboard',
    title: 'Dashboard',
    description:
      'Your financial overview at a glance. See your balance, income, and expenses. Track monthly spending trends and budget progress across categories.',
    icon: LayoutDashboard,
    steps: [
      {
        title: 'Welcome to NorthStar',
        description: 'Your personal expense tracker. We\'re glad you\'re here.',
        icon: Sparkles,
      },
      {
        title: 'What NorthStar Does',
        description:
          'Track spending, manage budgets, and get AI-powered insights—all in one place. See your balance, income, expenses, and trends at a glance.',
        icon: LayoutDashboard,
      },
      {
        title: 'Connect Your Bank',
        description:
          'Pair with any bank to automatically import transactions. Supports Chase, Bank of America, Wells Fargo, and thousands more.',
        icon: Landmark,
        cta: { label: 'Pair bank account', href: '/settings?section=account' },
      },
    ],
  },
  inbox: {
    id: 'inbox',
    title: 'Inbox',
    description:
      'Review and categorize transactions that need your attention. New imports and uncategorized items appear here for quick processing.',
    icon: Inbox,
  },
  analyst: {
    id: 'analyst',
    title: 'Robo-Analyst',
    description:
      'Ask questions about your finances in plain English. Get instant insights on spending patterns, budget status, and personalized suggestions—powered by AI.',
    icon: LineChart,
  },
  transactions: {
    id: 'transactions',
    title: 'Transactions',
    description:
      'View and manage all your income and expenses. Add, edit, or delete transactions. Filter by date, category, or search to find anything quickly.',
    icon: Receipt,
  },
  budgets: {
    id: 'budgets',
    title: 'Budgets',
    description:
      'Set monthly limits by category and track your progress. Visual indicators show when you\'re approaching or exceeding limits so you can stay on track.',
    icon: PiggyBank,
  },
  reports: {
    id: 'reports',
    title: 'Reports',
    description:
      'Generate detailed financial reports. Export to PDF for taxes, planning, or record-keeping. Analyze income vs. expenses and net savings over time.',
    icon: FileText,
  },
  automation: {
    id: 'automation',
    title: 'Automation',
    description:
      'Create rules to automatically categorize transactions, apply tags, or trigger actions. Save time by letting NorthStar handle repetitive tasks.',
    icon: Zap,
  },
  documents: {
    id: 'documents',
    title: 'Documents',
    description:
      'Store and organize financial documents. Upload statements, receipts, and invoices. Search and filter to find what you need when you need it.',
    icon: FolderOpen,
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    description:
      'Manage your account, security, and preferences. Connect your bank to automatically import transactions—supports thousands of banks including Chase, Bank of America, and Wells Fargo.',
    icon: Settings,
    cta: { label: 'Connect your bank', href: '/settings?section=account' },
  },
};

export function getSectionForPath(pathname: string): TourSectionId | null {
  return PATH_TO_SECTION[pathname] ?? null;
}
