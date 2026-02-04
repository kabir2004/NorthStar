import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, PiggyBank, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { Card, CardContent } from '@/components/ui/card';
import { useCategories, useDeleteCategory } from '@/hooks/useCategories';
import { Category } from '@/types/category.types';
import { cn } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function CategoriesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | undefined>();
  const [deleteCategory, setDeleteCategory] = useState<Category | undefined>();

  const { data: categories, isLoading } = useCategories();
  const deleteMutation = useDeleteCategory();

  const systemCategories = categories?.filter((c) => c.isSystem) ?? [];
  const customCategories = categories?.filter((c) => !c.isSystem) ?? [];

  const handleEdit = (category: Category) => {
    setEditCategory(category);
    setFormOpen(true);
  };

  const handleDelete = (category: Category) => {
    setDeleteCategory(category);
  };

  const confirmDelete = () => {
    if (deleteCategory) {
      deleteMutation.mutate(deleteCategory.id, {
        onSuccess: () => setDeleteCategory(undefined),
      });
    }
  };

  const handleFormClose = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditCategory(undefined);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6 -mt-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 -mt-8"
    >
      <div className="flex items-center justify-between pt-0">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Budgets</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block w-64 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            <input
              type="text"
              placeholder="Search budgets..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-card text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-slate-100 transition-all shadow-sm shadow-black/5"
            />
          </div>
          <Button onClick={() => setFormOpen(true)} className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm transition-all active:scale-[0.98]">
            <Plus className="h-4 w-4" />
            Set Budget
          </Button>
        </div>
      </div>

      {/* Summary Widgets — same style as Transactions page tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={item}>
          <SummaryCard
            title="Total Budgets"
            value={categories?.length.toString() ?? '0'}
            trend="+2 from last month"
            trendIsPositive={true}
          />
        </motion.div>
        <motion.div variants={item}>
          <SummaryCard
            title="Core Utilization"
            value="12.4%"
            trend="Peak: Entertainment"
            trendIsPositive={true}
          />
        </motion.div>
        <motion.div variants={item}>
          <SummaryCard
            title="Monthly Insights"
            value="6 new tags"
            trend="+15% activity vs. Jan"
            trendIsPositive={true}
          />
        </motion.div>
      </div>

      {/* Categories Grid */}
      <div className="space-y-10 mt-2">
        {customCategories.length > 0 && (
          <motion.section variants={item}>
            <div className="flex items-center justify-between mb-5 px-1">
              <h2 className="text-[10px] font-bold tracking-wide text-muted-foreground/60">Your Personal Workspace</h2>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-8 rounded-lg text-[10px] font-bold text-muted-foreground tracking-wide hover:bg-muted transition-colors">
                  Sort: Frequency
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {customCategories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </motion.section>
        )}

        {customCategories.length === 0 && (
          <motion.div variants={item}>
            <Card className="border border-border shadow-sm bg-card rounded-2xl">
              <CardContent className="p-16 text-center">
                <EmptyState
                  icon={PiggyBank}
                  title="No custom budgets"
                  description="Establish custom budgets to organize your specific spending habits"
                  action={
                    <Button onClick={() => setFormOpen(true)} className="rounded-xl px-8 h-12 font-bold shadow-lg shadow-black/5">
                      <Plus className="h-4 w-4 mr-2" />
                      Set your first budget
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.section variants={item}>
          <div className="flex items-center justify-between mb-5 px-1">
            <h2 className="text-[10px] font-bold tracking-wide text-muted-foreground/60">System Core Templates</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
            {systemCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </motion.section>
      </div>

      <CategoryForm
        open={formOpen}
        onOpenChange={handleFormClose}
        category={editCategory}
      />

      <ConfirmDialog
        open={!!deleteCategory}
        onOpenChange={() => setDeleteCategory(undefined)}
        title="Delete Budget"
        description="Are you sure you want to delete this budget? Transactions using this budget will be unassigned."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </motion.div>
  );
}

function SummaryCard({ title, value, trend, trendIsPositive }: { title: string; value: string; trend: string; trendIsPositive: boolean }) {
  return (
    <Card className="overflow-hidden border border-border shadow-sm bg-card">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-semibold text-muted-foreground">{title}</p>
          <div
            className={cn(
              'px-2 py-0.5 rounded-lg text-[10px] font-bold border',
              trendIsPositive
                ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                : 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
            )}
          >
            {trend}
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold tracking-tight text-foreground">{value}</span>
        </div>
      </CardContent>
    </Card>
  );
}
