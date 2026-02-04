import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { Download, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight, Activity, Percent, ShieldCheck, Zap, BarChart3, Target, List, PieChart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CategoryDonut } from '@/components/dashboard/CategoryDonut';
import { ModernMonthlyTrend } from '@/components/dashboard/ModernMonthlyTrend';
import { reportService } from '@/services/report.service';
import { ReportResponse, CategoryBreakdown } from '@/types/api.types';
import { formatCurrency, splitCurrency, cn } from '@/lib/utils';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { DateRangePicker } from '@/components/reports/DateRangePicker';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function ReportsPage() {
  const now = new Date();
  const [startDate, setStartDate] = useState(format(startOfMonth(subMonths(now, 2)), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(now), 'yyyy-MM-dd'));
  const [isExporting, setIsExporting] = useState(false);

  const { data: report, isLoading } = useQuery({
    queryKey: ['report', startDate, endDate],
    queryFn: () => reportService.getSummary(startDate, endDate),
    retry: false,
  });

  const { data: trendData } = useQuery({
    queryKey: ['report-trend', now.getFullYear()],
    queryFn: () => reportService.getMonthlyTrend(now.getFullYear()),
    retry: false,
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await reportService.exportPdf(startDate, endDate);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `northstar-statement-${startDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Official statement generated');
    } catch {
      toast.error('Statement generation requires backend access');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 -mt-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-[400px] rounded-2xl" />
          <Skeleton className="h-[400px] rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 -mt-8 pb-6"
    >
      {/* Precision Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Reports</h1>
        </div>

        <div className="flex items-center gap-3">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onRangeChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
          />
          <Button onClick={handleExport} disabled={isExporting} className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm">
            {isExporting ? <Activity className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Generate Snapshot
          </Button>
        </div>
      </div>

      {/* Primary KPI Ecosystem */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div variants={item}>
          <ReportMetric label="Inflow Intensity" value={report?.totalIncome ?? 0} sign="+" trend="+12.4%" trendIsPositive={true} />
        </motion.div>
        <motion.div variants={item}>
          <ReportMetric label="Expense Velocity" value={report?.totalExpense ?? 0} sign="-" trend="+2.1%" trendIsPositive={false} />
        </motion.div>
        <motion.div variants={item}>
          <ReportMetric label="Liquid Retained" value={report?.netSavings ?? 0} sign={(report?.netSavings ?? 0) >= 0 ? "+" : "-"} trend="Stable" trendIsPositive={(report?.netSavings ?? 0) >= 0} trendIsNeutral />
        </motion.div>
        <motion.div variants={item}>
          <ReportMetric label="Savings Protocol" value={report?.savingsRate ?? 0} suffix="%" trend="Optimized" trendIsPositive={true} trendIsNeutral />
        </motion.div>
      </div>

      {/* Advanced Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
        {/* Trend Analysis */}
        <motion.div variants={item} className="lg:col-span-2 min-h-0 flex flex-col">
          <ModernMonthlyTrend data={trendData?.monthlyTrend ?? []} className="border border-border shadow-sm shadow-black/[0.02] h-full min-h-0 flex-1" />
        </motion.div>

        {/* Allocation Density */}
        <motion.div variants={item} className="min-h-0 flex flex-col">
          <AllocationDensityCard categoryBreakdown={report?.categoryBreakdown ?? []} />
        </motion.div>
      </div>

      {/* Secondary Insights Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <motion.div variants={item} className="flex">
          <InsightWidget
            icon={ShieldCheck}
            title="Fiscal Security"
            value="Secure"
            description="Your reserves cover 6.2 months of fixed obligations."
            color="text-emerald-700 dark:text-emerald-400"
            bgColor="bg-emerald-50 dark:bg-emerald-500/20"
          />
        </motion.div>
        <motion.div variants={item} className="flex">
          <InsightWidget
            icon={Zap}
            title="Burn Efficiency"
            value="High"
            description="Operational costs decreased by 4.5% versus last period."
            color="text-lime-700 dark:text-lime-400"
            bgColor="bg-lime-50 dark:bg-lime-500/20"
          />
        </motion.div>
        <motion.div variants={item} className="flex">
          <InsightWidget
            icon={Target}
            title="Objective Sync"
            value="On Track"
            description="You are 82% towards your annual savings target."
            color="text-foreground"
            bgColor="bg-muted"
          />
        </motion.div>
      </div>

      {/* Deep-Dive: Flipable pie chart cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={item} className="flex">
          <RiskAllocationCard categoryBreakdown={report?.categoryBreakdown ?? []} />
        </motion.div>
        <motion.div variants={item} className="flex">
          <StrategicOutlookCard />
        </motion.div>
      </div>
    </motion.div>
  );
}

function AllocationDensityCard({ categoryBreakdown }: { categoryBreakdown: CategoryBreakdown[] }) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const flip = {
    initial: { opacity: 0, rotateY: -12 },
    animate: { opacity: 1, rotateY: 0 },
    exit: { opacity: 0, rotateY: 12 },
    transition: { duration: 0.2 },
  };
  return (
    <Card className="border border-border shadow-sm shadow-black/[0.02] bg-card rounded-2xl h-full min-h-0 flex flex-col flex-1">
      <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
        <h3 className="text-sm font-bold text-foreground">Allocation Density</h3>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="h-1 w-3 bg-[#346154] rounded-full" />
            <div className="h-1 w-1.5 bg-[#A3E635] rounded-full" />
          </div>
          <Button
            variant={showBreakdown ? "secondary" : "ghost"}
            size="sm"
            className="h-8 gap-1.5 px-2.5 text-[10px] font-bold transition-colors"
            onClick={() => setShowBreakdown((v) => !v)}
            aria-label={showBreakdown ? "View chart" : "View breakdown"}
          >
            {showBreakdown ? (
              <>
                <PieChart className="h-3.5 w-3.5" />
                View chart
              </>
            ) : (
              <>
                <List className="h-3.5 w-3.5" />
                Breakdown
              </>
            )}
          </Button>
        </div>
      </div>
      <CardContent className="flex-1 min-h-0 p-6 flex flex-col justify-center overflow-hidden" style={{ perspective: 320 }}>
        <AnimatePresence mode="wait">
          {!showBreakdown ? (
            <motion.div
              key="chart"
              className="flex flex-col items-center justify-center min-h-[220px]"
              {...flip}
            >
              <CategoryDonut data={categoryBreakdown} showLegend={false} />
            </motion.div>
          ) : (
            <motion.div
              key="breakdown"
              className="space-y-1 overflow-y-auto pr-1 min-h-[220px]"
              {...flip}
            >
              {categoryBreakdown.length === 0 ? (
                <p className="text-[10px] text-muted-foreground py-2">No data</p>
              ) : (
                categoryBreakdown.map((item) => {
                  const Icon = getCategoryIcon(item.categoryName);
                  return (
                    <div
                      key={item.categoryId}
                      className="flex items-center justify-between gap-2 py-2 px-2 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="h-2 w-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <Icon className="h-3.5 w-3.5 text-foreground flex-shrink-0" />
                        <span className="text-xs font-bold text-foreground truncate">
                          {item.categoryName}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-muted-foreground flex-shrink-0">
                        {item.percentage.toFixed(0)}%
                      </span>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

const flipVariants = {
  initial: { opacity: 0, rotateY: -8 },
  animate: { opacity: 1, rotateY: 0 },
  exit: { opacity: 0, rotateY: 8 },
  transition: { duration: 0.25 },
};

function RiskAllocationCard({ categoryBreakdown }: { categoryBreakdown: CategoryBreakdown[] }) {
  const [showData, setShowData] = useState(false);
  const topCategories = categoryBreakdown.slice(0, 4);

  return (
    <Card className="border border-border shadow-sm bg-card rounded-2xl overflow-hidden ring-1 ring-black/[0.02] h-full flex flex-col w-full">
      <div className="p-5 border-b border-border flex items-center justify-between bg-muted/50 flex-shrink-0">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-slate-400" />
          <h3 className="text-xs font-bold text-foreground tracking-wide">Risk Allocation</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-400 tracking-wide">Top Exposure</span>
          <Button
            variant={showData ? 'secondary' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 px-2.5 text-[10px] font-bold transition-colors rounded-lg"
            onClick={() => setShowData((v) => !v)}
            aria-label={showData ? 'View chart' : 'View data'}
          >
            {showData ? (
              <>
                <PieChart className="h-3.5 w-3.5" />
                Chart
              </>
            ) : (
              <>
                <List className="h-3.5 w-3.5" />
                Data
              </>
            )}
          </Button>
        </div>
      </div>
      <CardContent className="p-0 flex-1 min-h-0 flex flex-col" style={{ perspective: 360 }}>
        <AnimatePresence mode="wait">
          {!showData ? (
            <motion.div
              key="chart"
              className="flex flex-col items-center justify-center min-h-[280px] py-6"
              {...flipVariants}
            >
              <CategoryDonut data={topCategories.length ? topCategories : categoryBreakdown} showLegend={false} />
            </motion.div>
          ) : (
            <motion.div
              key="data"
              className="divide-y divide-border flex-1 min-h-[280px] overflow-y-auto"
              {...flipVariants}
            >
              {topCategories.length === 0 ? (
                <p className="text-[10px] text-muted-foreground p-4">No data</p>
              ) : (
                topCategories.map((cat, i) => {
                  const CategoryIcon = getCategoryIcon(cat.categoryName);
                  return (
                    <div key={i} className="p-4 flex items-center justify-between group hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <CategoryIcon className="h-4 w-4 text-slate-500 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-foreground">{cat.categoryName}</p>
                          <p className="text-[10px] font-bold text-slate-400 tracking-tight">Current Period Exposure</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-foreground">{formatCurrency(cat.amount)}</p>
                        <p className="text-[10px] font-bold text-rose-500 tracking-wide">{cat.percentage.toFixed(1)}% of total</p>
                      </div>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function StrategicProgressDonut() {
  const pct = 82;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-44 w-44 flex-shrink-0 rounded-full p-2 bg-muted/50">
        <div
          className="h-full w-full rounded-full"
          style={{
            background: `conic-gradient(#10b981 0% ${pct}%, #e5e7eb ${pct}% 100%)`,
          }}
        />
        <div className="absolute inset-2 flex items-center justify-center rounded-full bg-card">
          <div className="text-center">
            <span className="text-2xl font-bold text-foreground tracking-tight">{pct}%</span>
            <p className="text-[9px] font-bold text-muted-foreground tracking-wide">target</p>
          </div>
        </div>
      </div>
      <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 tracking-wide">FY26 surplus progress</p>
    </div>
  );
}

function StrategicOutlookCard() {
  const [showData, setShowData] = useState(false);

  return (
    <Card className="border border-border shadow-sm bg-card rounded-2xl overflow-hidden ring-1 ring-black/[0.02] h-full flex flex-col w-full">
      <div className="p-5 border-b border-border flex items-center justify-between bg-emerald-900 text-white flex-shrink-0">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" />
          <h3 className="text-xs font-bold tracking-wide">Strategic outlook</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-300 tracking-wide">FY26 Forecast</span>
          <Button
            variant={showData ? 'secondary' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 px-2.5 text-[10px] font-bold transition-colors rounded-lg bg-white/10 hover:bg-white/20 text-white border-0"
            onClick={() => setShowData((v) => !v)}
            aria-label={showData ? 'View chart' : 'View details'}
          >
            {showData ? (
              <>
                <PieChart className="h-3.5 w-3.5" />
                Chart
              </>
            ) : (
              <>
                <List className="h-3.5 w-3.5" />
                Details
              </>
            )}
          </Button>
        </div>
      </div>
      <CardContent className="flex-1 min-h-0 flex flex-col p-0 overflow-hidden" style={{ perspective: 360 }}>
        <AnimatePresence mode="wait">
          {!showData ? (
            <motion.div
              key="chart"
              className="flex flex-col items-center justify-center min-h-[280px] py-6 bg-emerald-50/50 dark:bg-emerald-950/20"
              {...flipVariants}
            >
              <StrategicProgressDonut />
            </motion.div>
          ) : (
            <motion.div
              key="data"
              className="p-6 space-y-6 flex-1 min-h-[280px] overflow-y-auto"
              {...flipVariants}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-500 tracking-wide">Projected year-end surplus</p>
                  <p className="text-lg font-bold text-emerald-600 tracking-tight">$48,203.12</p>
                </div>
                <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full w-[82%]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-border bg-muted/50">
                  <p className="text-[10px] font-bold text-slate-400 tracking-wide mb-1">Efficiency Delta</p>
                  <p className="text-sm font-bold text-foreground">+12.4% Optimal</p>
                </div>
                <div className="p-4 rounded-2xl border border-border bg-muted/50">
                  <p className="text-[10px] font-bold text-slate-400 tracking-wide mb-1">Risk Exposure</p>
                  <p className="text-sm font-bold text-rose-600">Low Protocol</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900">
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 tracking-wide mb-2">Internal Advisor Note</p>
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-200 leading-relaxed">
                  Consolidation patterns suggest a strong surplus baseline. We recommend increasing allocation to growth-oriented categories in the next fiscal quarter.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function InsightWidget({ icon: Icon, title, value, description, color, bgColor }: { icon: any, title: string, value: string, description: string, color: string, bgColor: string }) {
  return (
    <Card className="border border-border shadow-sm bg-card rounded-2xl overflow-hidden ring-1 ring-border h-full flex flex-col w-full">
      <CardContent className="p-5 flex items-start gap-4 flex-1">
        <div className={cn("p-2.5 rounded-xl flex-shrink-0 shadow-sm", bgColor)}>
          <Icon className={cn("h-4 w-4", color)} />
        </div>
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-[10px] font-bold text-muted-foreground tracking-wide">{title}</h4>
            <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-md tracking-wide shadow-sm", bgColor, color)}>
              {value}
            </span>
          </div>
          <p className="text-xs font-medium text-foreground leading-tight">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ReportMetric({
  label,
  value,
  sign,
  trend,
  suffix = '',
  trendIsPositive,
  trendIsNeutral,
}: {
  label: string;
  value: number;
  sign?: string;
  trend?: string;
  suffix?: string;
  trendIsPositive: boolean;
  trendIsNeutral?: boolean;
}) {
  const { main, sub } = splitCurrency(value);
  const isPercent = suffix === '%';
  const displayValue = isPercent ? `${value.toFixed(1)}%` : main;
  const displaySub = isPercent ? null : `.${sub}`;

  const trendClass = trendIsNeutral
    ? 'bg-muted text-muted-foreground border-border dark:bg-muted/80 dark:text-muted-foreground dark:border-border'
    : trendIsPositive
      ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
      : 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20';

  return (
    <Card className="overflow-hidden border border-border shadow-sm bg-card">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          {trend != null && trend !== '' && (
            <div className={cn('px-2 py-0.5 rounded-lg text-[10px] font-bold border', trendClass)}>
              {trend}
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-0.5">
          {sign && !isPercent && <span className="text-2xl font-bold tracking-tight text-foreground">{sign}</span>}
          <span className="text-2xl font-bold tracking-tight text-foreground">{displayValue}</span>
          {displaySub != null && <span className="text-lg font-bold text-muted-foreground/40">{displaySub}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
