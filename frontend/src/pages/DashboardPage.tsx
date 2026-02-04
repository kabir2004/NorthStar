import { useState, useMemo } from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import { WealthWidget } from '@/components/dashboard/WealthWidget';
import { IncomeWidget } from '@/components/dashboard/IncomeWidget';
import { GenericStatWidget } from '@/components/dashboard/GenericStatWidget';
import { AccountReturnsWidget } from '@/components/dashboard/AccountReturnsWidget';
import { AccountDividendsWidget } from '@/components/dashboard/AccountDividendsWidget';
import { CashOverviewWidget } from '@/components/dashboard/CashOverviewWidget';
import { ModernMonthlyTrend } from '@/components/dashboard/ModernMonthlyTrend';
import { BudgetWidget, type BudgetTile } from '@/components/dashboard/BudgetWidget';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, Plus, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CategoryBreakdown } from '@/types/api.types';
import { ACCOUNTS, getAccountMonthlyBalanceTrend, type AccountId } from '@/lib/investments';

function getBudgetTilesFromBreakdown(breakdown: CategoryBreakdown[]): [BudgetTile, BudgetTile, BudgetTile] {
  const byName = (name: string) => breakdown.find((c) => c.categoryName.toLowerCase().includes(name.toLowerCase()));
  const needsCat = byName('Bills') ?? byName('Utilities') ?? byName('Housing') ?? breakdown[0];
  const foodCat = byName('Food') ?? byName('Dining') ?? byName('Groceries');
  const educationCat = byName('Education');
  return [
    { label: 'Needs', amount: needsCat?.amount ?? 7890, percentage: needsCat?.percentage ?? 89 },
    { label: 'Food', amount: foodCat?.amount ?? 2536, percentage: foodCat?.percentage ?? 78 },
    { label: 'Education', amount: educationCat?.amount ?? 680, percentage: educationCat?.percentage ?? 42 },
  ];
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const INVESTMENT_ACCOUNT_IDS: AccountId[] = ['tfsa', 'rrsp', 'fhsa', 'personal'];

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const [selectedAccountId, setSelectedAccountId] = useState<string>('total');

  const totalBalance = ACCOUNTS.reduce((sum, a) => sum + a.balance, 0);
  const balanceOptions = [
    { id: 'total', name: 'All accounts', balance: totalBalance },
    ...ACCOUNTS.map((a) => ({ id: a.id, name: a.name, balance: a.balance })),
  ];
  const displayBalance =
    selectedAccountId === 'total'
      ? totalBalance
      : ACCOUNTS.find((a) => a.id === selectedAccountId)?.balance ?? data?.balance ?? 0;

  const selectedAccount = useMemo(
    () => (selectedAccountId !== 'total' ? ACCOUNTS.find((a) => a.id === selectedAccountId) ?? null : null),
    [selectedAccountId]
  );
  const isInvestmentView = selectedAccount && INVESTMENT_ACCOUNT_IDS.includes(selectedAccount.id as AccountId);
  const isCashView = selectedAccount?.id === 'cash';
  const isTotalView = selectedAccountId === 'total';

  const trendData = useMemo(() => {
    if (isTotalView) return data?.monthlyTrend ?? [];
    if (selectedAccount) return getAccountMonthlyBalanceTrend(selectedAccount.id as AccountId);
    return data?.monthlyTrend ?? [];
  }, [isTotalView, selectedAccount, data?.monthlyTrend]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 -mt-8"
    >
      <div className="pt-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm" onClick={() => {}}>
            <ArrowRightLeft className="h-4 w-4" />
            Transfer
          </Button>
          <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm" onClick={() => {}}>
            <CreditCard className="h-4 w-4" />
            Open
          </Button>
          <Button className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm" onClick={() => {}}>
            <Plus className="h-4 w-4" />
            Add money
          </Button>
        </div>
      </div>

      {/* Top row Widgets - layout depends on selected account */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={item} className="h-full">
          <WealthWidget
            accountOptions={balanceOptions}
            selectedAccountId={selectedAccountId}
            onAccountChange={setSelectedAccountId}
            value={displayBalance}
            account={selectedAccount}
            className="h-full"
          />
        </motion.div>

        <motion.div variants={item} className="h-full">
          {isInvestmentView && selectedAccount ? (
            <AccountReturnsWidget account={selectedAccount} className="h-full" />
          ) : isCashView && selectedAccount ? (
            <CashOverviewWidget account={selectedAccount} className="h-full" />
          ) : (
            <IncomeWidget title="My Income" value={data?.monthlyIncome ?? 0} className="h-full" />
          )}
        </motion.div>

        <motion.div variants={item} className="h-full">
          {isInvestmentView && selectedAccount ? (
            <AccountDividendsWidget account={selectedAccount} className="h-full" />
          ) : (
            <GenericStatWidget title="Total Expense" value={data?.monthlyExpense ?? 0} className="h-full" />
          )}
        </motion.div>
      </div>

      {/* Middle row - chart shows Money Flow (total) or Account Performance (per-account) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2 shadow-2xl shadow-emerald-500/5">
          <ModernMonthlyTrend
            data={trendData}
            variant={isTotalView ? 'moneyFlow' : 'performance'}
            accountName={selectedAccount?.name}
          />
        </motion.div>

        <motion.div variants={item} className="lg:col-span-1">
          <BudgetWidget
            percentage={69}
            tiles={getBudgetTilesFromBreakdown(data?.categoryBreakdown ?? [])}
          />
        </motion.div>
      </div>

      {/* Bottom row Widgets */}
      <motion.div variants={item}>
        <Card className="overflow-hidden flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-base font-semibold">Transaction History</CardTitle>
            <Link to="/transactions" className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            <RecentTransactions transactions={data?.recentTransactions ?? []} />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-48 mt-2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
