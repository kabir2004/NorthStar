import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Landmark,
  Plus,
  ChevronRight,
  PiggyBank,
  GraduationCap,
  Home,
  Wallet,
  Link2,
  TrendingUp,
  Eye,
  EyeOff,
  Rocket,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency, splitCurrency, cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type TaxTreatment = 'tax-free' | 'tax-deferred' | 'taxable';

interface OwnedAccount {
  id: string;
  shortName: string;
  fullName: string;
  institution: string;
  accountNumber: string;
  balance: number;
  bookValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalReturn: number;
  totalReturnPercent: number;
  holdingsCount: number;
  taxTreatment: TaxTreatment;
  icon: React.ElementType;
  cardGradient?: string;
}

interface AccountPlan {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: React.ElementType;
  contributionRoom?: number;
  hasRoom: boolean;
  taxTreatment: TaxTreatment;
}

// ---------------------------------------------------------------------------
// Mock data — owned accounts (consistent with InvestmentsPage)
// ---------------------------------------------------------------------------
const OWNED_ACCOUNTS: OwnedAccount[] = [
  {
    id: 'tfsa',
    shortName: 'TFSA',
    fullName: 'Tax-Free Savings Account',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 4821',
    balance: 47832.15,
    bookValue: 38500.0,
    dayChange: 234.67,
    dayChangePercent: 0.49,
    totalReturn: 9332.15,
    totalReturnPercent: 24.24,
    holdingsCount: 6,
    taxTreatment: 'tax-free',
    icon: PiggyBank,
  },
  {
    id: 'rrsp',
    shortName: 'RRSP',
    fullName: 'Registered Retirement Savings Plan',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 7193',
    balance: 23456.78,
    bookValue: 19200.0,
    dayChange: -89.23,
    dayChangePercent: -0.38,
    totalReturn: 4256.78,
    totalReturnPercent: 22.17,
    holdingsCount: 3,
    taxTreatment: 'tax-deferred',
    cardGradient: 'from-slate-800/25 via-slate-900/25 to-slate-950/25',
    icon: Landmark,
  },
  {
    id: 'fhsa',
    shortName: 'FHSA',
    fullName: 'First Home Savings Account',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 3056',
    balance: 8124.5,
    bookValue: 8000.0,
    dayChange: 12.3,
    dayChangePercent: 0.15,
    totalReturn: 124.5,
    totalReturnPercent: 1.56,
    holdingsCount: 1,
    taxTreatment: 'tax-free',
    icon: Home,
  },
  {
    id: 'personal',
    shortName: 'Personal',
    fullName: 'Non-Registered Account',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 9412',
    balance: 15678.9,
    bookValue: 12500.0,
    dayChange: 156.4,
    dayChangePercent: 1.01,
    totalReturn: 3178.9,
    totalReturnPercent: 25.43,
    holdingsCount: 3,
    taxTreatment: 'taxable',
    cardGradient: 'from-violet-800 via-violet-900 to-violet-950',
    icon: TrendingUp,
  },
  {
    id: 'cash',
    shortName: 'Cash',
    fullName: 'Cash Account',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 6738',
    balance: 2450.0,
    bookValue: 2450.0,
    dayChange: 0,
    dayChangePercent: 0,
    totalReturn: 0,
    totalReturnPercent: 0,
    holdingsCount: 0,
    taxTreatment: 'taxable',
    icon: Wallet,
  },
  {
    id: 'venture',
    shortName: 'Venture',
    fullName: 'Private Capital Account',
    institution: 'NorthStar Wealth',
    accountNumber: '••• 2847',
    balance: 87500.0,
    bookValue: 62000.0,
    dayChange: 0,
    dayChangePercent: 0,
    totalReturn: 25500.0,
    totalReturnPercent: 41.13,
    holdingsCount: 4,
    taxTreatment: 'taxable',
    cardGradient: 'from-amber-900/30 via-orange-900/20 to-amber-950/30',
    icon: Rocket,
  },
];

// ---------------------------------------------------------------------------
// Mock data — account plans available to add
// ---------------------------------------------------------------------------
const ACCOUNT_PLANS: AccountPlan[] = [
  {
    id: 'tfsa',
    name: 'Tax-Free Savings Account',
    shortName: 'TFSA',
    description: 'Tax-free growth. Withdraw any time.',
    icon: PiggyBank,
    contributionRoom: 7000,
    hasRoom: true,
    taxTreatment: 'tax-free',
  },
  {
    id: 'rrsp',
    name: 'Registered Retirement Savings Plan',
    shortName: 'RRSP',
    description: 'Tax deduction now, tax-deferred growth.',
    icon: Landmark,
    contributionRoom: 0,
    hasRoom: false,
    taxTreatment: 'tax-deferred',
  },
  {
    id: 'fhsa',
    name: 'First Home Savings Account',
    shortName: 'FHSA',
    description: 'Save for your first home, tax-free.',
    icon: Home,
    contributionRoom: 8000,
    hasRoom: true,
    taxTreatment: 'tax-free',
  },
  {
    id: 'resp',
    name: 'Registered Education Savings Plan',
    shortName: 'RESP',
    description: 'Save for education with government grants.',
    icon: GraduationCap,
    hasRoom: false,
    taxTreatment: 'tax-deferred',
  },
  {
    id: 'rrif',
    name: 'Registered Retirement Income Fund',
    shortName: 'RRIF',
    description: 'Retirement income from your savings.',
    icon: Wallet,
    hasRoom: false,
    taxTreatment: 'tax-deferred',
  },
  {
    id: 'cash',
    name: 'Cash Account',
    shortName: 'Cash',
    description: 'Unregistered cash and short-term holdings.',
    icon: Wallet,
    hasRoom: false,
    taxTreatment: 'taxable',
  },
  {
    id: 'personal',
    name: 'Non-Registered Account',
    shortName: 'Personal',
    description: 'Non-registered investment account.',
    icon: Landmark,
    hasRoom: false,
    taxTreatment: 'taxable',
  },
  {
    id: 'venture',
    name: 'Private Capital Account',
    shortName: 'Venture',
    description: 'Invest in startups, seed rounds, and private companies. Taxable capital gains on exit. Illiquid, long-term horizon.',
    icon: Rocket,
    hasRoom: false,
    taxTreatment: 'taxable',
  },
];

const REGISTERED_IDS = ['tfsa', 'rrsp', 'fhsa', 'resp', 'rrif'];

const TAX_LABELS: Record<TaxTreatment, string> = {
  'tax-free': 'Tax-free',
  'tax-deferred': 'Tax-deferred',
  taxable: 'Taxable',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Debit card style account card */
function DebitCard({
  account,
  masked,
}: {
  account: OwnedAccount;
  masked: boolean;
}) {
  const { main, sub } = splitCurrency(account.balance, 'CAD');
  const dayUp = account.dayChange >= 0;
  const returnUp = account.totalReturn >= 0;
  const Icon = account.icon;

  return (
    <Link to="/investments" className="block group">
      <div
        className={cn(
          'relative aspect-[1.586] rounded-2xl border border-border bg-card p-5 overflow-hidden',
          'transition-all group-hover:scale-[1.02] group-hover:shadow-lg group-hover:border-foreground/20'
        )}
      >
        {/* Top row */}
        <div className="relative flex items-start justify-between pt-1">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold text-foreground">{account.shortName}</p>
          </div>
          <p className="text-[10px] text-muted-foreground font-mono tracking-widest">{account.accountNumber}</p>
        </div>

        {/* Balance */}
        <div className="relative mt-6">
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-0.5">Balance</p>
          {masked ? (
            <p className="text-2xl font-bold tracking-tight text-muted-foreground">••••••</p>
          ) : (
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl font-bold tracking-tight text-foreground">{main}</span>
              <span className="text-base font-bold text-muted-foreground">.{sub}</span>
            </div>
          )}
        </div>

        {/* Bottom row */}
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
          <div className="flex gap-4">
            {!masked && (
              <>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {account.dayChange !== 0 && (dayUp ? '+' : '')}
                  {formatPercent(account.dayChangePercent)} today
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {account.totalReturn !== 0 && (returnUp ? '+' : '')}
                  {formatCurrency(account.totalReturn, 'CAD')}
                </span>
              </>
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </div>
      </div>
    </Link>
  );
}

/** Plan card for the "Add Account" tab */
function PlanCard({ plan }: { plan: AccountPlan }) {
  const Icon = plan.icon;

  return (
    <motion.div
      variants={item}
      className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-border/80 hover:bg-muted/30"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted/80">
            <Icon className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-foreground">{plan.shortName}</p>
              <span className="rounded-md px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider bg-muted text-muted-foreground">
                {TAX_LABELS[plan.taxTreatment]}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
            {plan.contributionRoom != null && plan.hasRoom && (
              <p className="text-xs text-muted-foreground mt-1.5">
                Contribution room: {formatCurrency(plan.contributionRoom, 'CAD')}
              </p>
            )}
          </div>
        </div>
        <Button
          variant="outline"
          className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm shrink-0"
          onClick={() => {}}
        >
          <Plus className="h-4 w-4" />
          Open
        </Button>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function AccountsPage() {
  const [masked, setMasked] = useState(false);

  const totalBalance = OWNED_ACCOUNTS.reduce((sum, a) => sum + a.balance, 0);
  const totalReturn = OWNED_ACCOUNTS.reduce((sum, a) => sum + a.totalReturn, 0);
  const totalBookValue = OWNED_ACCOUNTS.reduce((sum, a) => sum + a.bookValue, 0);
  const totalReturnPercent = totalBookValue > 0 ? (totalReturn / totalBookValue) * 100 : 0;
  const totalDayChange = OWNED_ACCOUNTS.reduce((sum, a) => sum + a.dayChange, 0);
  const { main: totalMain, sub: totalSub } = splitCurrency(totalBalance, 'CAD');

  const registeredPlans = ACCOUNT_PLANS.filter((p) => REGISTERED_IDS.includes(p.id));
  const nonRegisteredPlans = ACCOUNT_PLANS.filter((p) => !REGISTERED_IDS.includes(p.id));

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 -mt-8 pb-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Accounts</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMasked(!masked)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title={masked ? 'Show balances' : 'Hide balances'}
            >
              {masked ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm" onClick={() => {}}>
              <Link2 className="h-4 w-4" />
              Connect
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Portfolio summary — same style as Transactions page tile */}
      <motion.div variants={item}>
        <Card className="overflow-hidden border border-border shadow-sm bg-card">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-muted-foreground">Total Portfolio</p>
              <div
                className={cn(
                  'px-2 py-0.5 rounded-lg text-[10px] font-bold border',
                  totalReturnPercent >= 0
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                    : 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
                )}
              >
                {formatPercent(totalReturnPercent)} all time
              </div>
            </div>
            {masked ? (
              <p className="text-2xl font-bold tracking-tight text-foreground/30">••••••</p>
            ) : (
              <div className="flex items-baseline gap-0.5">
                <span className="text-2xl font-bold tracking-tight text-foreground">{totalMain}</span>
                <span className="text-lg font-bold text-muted-foreground/40">.{totalSub}</span>
              </div>
            )}
            {!masked && (
              <p className="text-xs font-medium text-muted-foreground mt-1.5">
                {formatCurrency(Math.abs(totalDayChange), 'CAD')} today · {OWNED_ACCOUNTS.length} account{OWNED_ACCOUNTS.length !== 1 ? 's' : ''}
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={item}>
        <Tabs defaultValue="my-accounts" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-11 gap-0 mb-6">
            <TabsTrigger
              value="my-accounts"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:shadow-none bg-transparent px-4 text-sm font-bold"
            >
              My Accounts
            </TabsTrigger>
            <TabsTrigger
              value="add-account"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:shadow-none bg-transparent px-4 text-sm font-bold"
            >
              Add Account
            </TabsTrigger>
          </TabsList>

          {/* ---- My Accounts tab ---- */}
          <TabsContent value="my-accounts" className="mt-0">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-6"
            >
              {/* Account cards grid */}
              <div className="grid gap-5 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {OWNED_ACCOUNTS.map((acct) => (
                  <motion.div key={acct.id} variants={item}>
                    <DebitCard account={acct} masked={masked} />
                  </motion.div>
                ))}
              </div>

              {/* Summary breakdown table */}
              <motion.div variants={item}>
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="p-5 border-b border-border">
                    <h3 className="text-sm font-bold text-foreground">Account Summary</h3>
                  </div>

                  {/* Desktop table */}
                  <div className="hidden md:block">
                    <div className="grid grid-cols-12 gap-2 px-4 py-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border bg-muted/30">
                      <div className="col-span-3">Account</div>
                      <div className="col-span-2 text-right">Balance</div>
                      <div className="col-span-2 text-right">Book Value</div>
                      <div className="col-span-2 text-right">Today</div>
                      <div className="col-span-2 text-right">Total Return</div>
                      <div className="col-span-1 text-right">Holdings</div>
                    </div>
                    {OWNED_ACCOUNTS.map((acct) => {
                      const dayUp = acct.dayChange >= 0;
                      const retUp = acct.totalReturn >= 0;
                      return (
                        <Link
                          key={acct.id}
                          to="/investments"
                          className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-muted/40 transition-colors border-b border-border last:border-b-0"
                        >
                          <div className="col-span-3 flex items-center gap-3 min-w-0">
                            <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                              <acct.icon className="h-3.5 w-3.5 text-muted-foreground" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-foreground">{acct.shortName}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{acct.fullName}</p>
                            </div>
                          </div>
                          <div className="col-span-2 text-right text-sm font-bold text-foreground">
                            {masked ? '••••' : formatCurrency(acct.balance, 'CAD')}
                          </div>
                          <div className="col-span-2 text-right text-xs font-medium text-muted-foreground">
                            {masked ? '••••' : formatCurrency(acct.bookValue, 'CAD')}
                          </div>
                          <div className="col-span-2 text-right">
                            {masked ? (
                              <span className="text-xs text-muted-foreground/50">•••</span>
                            ) : (
                              <span className="text-xs font-bold text-muted-foreground">
                                {dayUp && acct.dayChange !== 0 ? '+' : ''}
                                {formatCurrency(acct.dayChange, 'CAD')}
                              </span>
                            )}
                          </div>
                          <div className="col-span-2 text-right">
                            {masked ? (
                              <span className="text-xs text-muted-foreground/50">•••</span>
                            ) : (
                              <div>
                                <p className="text-xs font-bold text-muted-foreground">
                                  {retUp && acct.totalReturn !== 0 ? '+' : ''}
                                  {formatCurrency(acct.totalReturn, 'CAD')}
                                </p>
                                <p className="text-[10px] font-medium text-muted-foreground">
                                  {formatPercent(acct.totalReturnPercent)}
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="col-span-1 text-right text-xs font-medium text-muted-foreground">
                            {acct.holdingsCount}
                          </div>
                        </Link>
                      );
                    })}
                    {/* Totals row */}
                    <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-muted/30 border-t border-border items-center">
                      <div className="col-span-3 text-xs font-bold text-foreground">
                        Total ({OWNED_ACCOUNTS.length})
                      </div>
                      <div className="col-span-2 text-right text-sm font-bold text-foreground">
                        {masked ? '••••' : formatCurrency(totalBalance, 'CAD')}
                      </div>
                      <div className="col-span-2 text-right text-xs font-bold text-foreground">
                        {masked ? '••••' : formatCurrency(totalBookValue, 'CAD')}
                      </div>
                      <div className="col-span-2 text-right">
                        {masked ? (
                          <span className="text-xs text-muted-foreground/50">•••</span>
                        ) : (
                          <span className="text-xs font-bold text-muted-foreground">
                            {totalDayChange >= 0 ? '+' : ''}
                            {formatCurrency(totalDayChange, 'CAD')}
                          </span>
                        )}
                      </div>
                      <div className="col-span-2 text-right">
                        {masked ? (
                          <span className="text-xs text-muted-foreground/50">•••</span>
                        ) : (
                          <span className="text-xs font-bold text-muted-foreground">
                            {totalReturn >= 0 ? '+' : ''}
                            {formatCurrency(totalReturn, 'CAD')} ({formatPercent(totalReturnPercent)})
                          </span>
                        )}
                      </div>
                      <div className="col-span-1 text-right text-xs font-bold text-muted-foreground">
                        {OWNED_ACCOUNTS.reduce((s, a) => s + a.holdingsCount, 0)}
                      </div>
                    </div>
                  </div>

                  {/* Mobile list */}
                  <div className="md:hidden divide-y divide-border">
                    {OWNED_ACCOUNTS.map((acct) => {
                      const retUp = acct.totalReturn >= 0;
                      return (
                        <Link
                          key={acct.id}
                          to="/investments"
                          className="flex items-center gap-3 px-4 py-3"
                        >
                          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <acct.icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-foreground">{acct.shortName}</p>
                            <p className="text-[10px] text-muted-foreground">{acct.holdingsCount} holdings</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-foreground">
                              {masked ? '••••' : formatCurrency(acct.balance, 'CAD')}
                            </p>
                            {!masked && acct.totalReturn !== 0 && (
                              <p
                                className={cn(
                                  'text-[10px] font-medium',
                                  retUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                                )}
                              >
                                {retUp ? '+' : ''}{formatCurrency(acct.totalReturn, 'CAD')}
                              </p>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* Quick link to Investments */}
              <motion.div variants={item}>
                <div className="rounded-2xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="font-semibold text-foreground">Investments</p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      View your portfolio, holdings, and performance.
                    </p>
                  </div>
                  <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm shrink-0" asChild>
                    <Link to="/investments">
                      View investments
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* ---- Add Account tab ---- */}
          <TabsContent value="add-account" className="mt-0">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-8"
            >
              {/* Registered */}
              <section>
                <motion.div variants={item}>
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Registered Accounts
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4 max-w-xl">
                    Tax-advantaged accounts with contribution limits and rules set by the CRA. Contribution room is shown where applicable.
                  </p>
                </motion.div>
                <div className="grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
                  {registeredPlans.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} />
                  ))}
                </div>
              </section>

              {/* Non-registered */}
              <section>
                <motion.div variants={item}>
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Non-Registered
                  </h2>
                  <p className="text-xs text-muted-foreground mb-4 max-w-xl">
                    Cash and investment accounts. No contribution limits; interest and gains are taxable.
                  </p>
                </motion.div>
                <div className="grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
                  {nonRegisteredPlans.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} />
                  ))}
                </div>
              </section>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
