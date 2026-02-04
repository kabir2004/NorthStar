import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TransactionList } from '@/components/transactions/TransactionList';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { Card, CardContent } from '@/components/ui/card';
import { splitCurrency, cn } from '@/lib/utils';
import { useDashboard } from '@/hooks/useDashboard';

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

export default function TransactionsPage() {
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const { data: dashboardData } = useDashboard();

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 -mt-8"
    >
      <div className="flex items-center justify-between pt-0">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Transactions</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button onClick={() => setFormOpen(true)} className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm">
            <Plus className="h-4 w-4" />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Summary Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={item}>
          <SummaryCard
            title="Total Income"
            value={dashboardData?.monthlyIncome ?? 0}
            trend="+12.5%"
            trendIsPositive={true}
          />
        </motion.div>
        <motion.div variants={item}>
          <SummaryCard
            title="Total Expense"
            value={dashboardData?.monthlyExpense ?? 0}
            trend="-2.4%"
            trendIsPositive={false}
          />
        </motion.div>
        <motion.div variants={item}>
          <SummaryCard
            title="Net Savings"
            value={(dashboardData?.monthlyIncome ?? 0) - (dashboardData?.monthlyExpense ?? 0)}
            trend="+8.2%"
            trendIsPositive={true}
          />
        </motion.div>
      </div>

      {/* Filters & Search */}
      <motion.div variants={item}>
        <div className="flex flex-wrap items-center justify-between gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
          <div className="flex items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search transactions..."
                className="w-full pl-10 pr-4 py-2 bg-muted/50 text-foreground placeholder:text-muted-foreground border-0 rounded-lg text-sm focus:ring-1 focus:ring-ring outline-none transition-all"
              />
            </div>
            <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold gap-2 border-border shadow-sm">
              <Filter className="h-3.5 w-3.5" />
              Filters
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Showing:</span>
            <select className="bg-muted/50 text-foreground text-xs font-bold border-0 rounded-lg py-1.5 px-3 focus:ring-0 cursor-pointer outline-none">
              <option>This Month</option>
              <option>Last Month</option>
              <option>Last 3 Months</option>
              <option>Custom Range</option>
            </select>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <TransactionList page={page} onPageChange={setPage} />
      </motion.div>

      <TransactionForm open={formOpen} onOpenChange={setFormOpen} />
    </motion.div>
  );
}

function SummaryCard({ title, value, trend, trendIsPositive }: { title: string, value: number, trend: string, trendIsPositive: boolean }) {
  const { main, sub } = splitCurrency(value);
  return (
    <Card className="overflow-hidden border border-border shadow-sm bg-card">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-semibold text-muted-foreground">{title}</p>
          <div className={cn(
            "px-2 py-0.5 rounded-lg text-[10px] font-bold border",
            trendIsPositive
              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
              : "bg-red-50 text-red-600 border-red-100"
          )}>
            {trend}
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold tracking-tight text-foreground">{main}</span>
          <span className="text-lg font-bold text-muted-foreground/40">.{sub}</span>
        </div>
      </CardContent>
    </Card>
  );
}
