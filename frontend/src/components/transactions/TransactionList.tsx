import { useState } from 'react';
import { Receipt } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { TransactionItem } from './TransactionItem';
import { TransactionForm } from './TransactionForm';
import { useTransactions, useDeleteTransaction } from '@/hooks/useTransactions';
import { Transaction } from '@/types/transaction.types';

interface TransactionListProps {
  page: number;
  onPageChange: (page: number) => void;
}

export function TransactionList({ page, onPageChange }: TransactionListProps) {
  const [editTransaction, setEditTransaction] = useState<Transaction | undefined>();
  const [deleteTransaction, setDeleteTransaction] = useState<Transaction | undefined>();
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading } = useTransactions(page, 20);
  const deleteMutation = useDeleteTransaction();

  const handleEdit = (transaction: Transaction) => {
    setEditTransaction(transaction);
    setFormOpen(true);
  };

  const handleDelete = (transaction: Transaction) => {
    setDeleteTransaction(transaction);
  };

  const confirmDelete = () => {
    if (deleteTransaction) {
      deleteMutation.mutate(deleteTransaction.id, {
        onSuccess: () => setDeleteTransaction(undefined),
      });
    }
  };

  const handleFormClose = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditTransaction(undefined);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 py-3">
              <Skeleton className="h-11 w-11 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48 mt-2" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!data?.content || data.content.length === 0) {
    return (
      <Card className="border border-border shadow-sm bg-card">
        <CardContent className="p-8">
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Add your first transaction to start tracking your expenses"
            action={
              <Button onClick={() => setFormOpen(true)} className="h-10 rounded-xl px-4 font-semibold gap-2 bg-foreground text-background hover:bg-foreground/90 shadow-sm">Add Transaction</Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border border-border shadow-sm bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] font-bold tracking-wide text-muted-foreground/60 border-b border-muted">
                <th className="pb-3 pt-6 px-6 font-bold">Transaction</th>
                <th className="pb-3 pt-6 px-6 font-bold">Date</th>
                <th className="pb-3 pt-6 px-6 font-bold">Category</th>
                <th className="pb-3 pt-6 px-4 font-bold text-right">Amount</th>
                <th className="pb-3 pt-6 px-6 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <Button
            variant="outline"
            disabled={data.first}
            onClick={() => onPageChange(page - 1)}
            className="h-10 rounded-xl px-4 font-semibold border-border shadow-sm"
          >
            Previous
          </Button>
          <span className="text-xs font-bold text-muted-foreground bg-slate-50 px-3 py-1.5 rounded-lg border border-border">
            Page {page + 1} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={data.last}
            onClick={() => onPageChange(page + 1)}
            className="h-10 rounded-xl px-4 font-semibold border-border shadow-sm"
          >
            Next
          </Button>
        </div>
      )}

      <TransactionForm
        open={formOpen}
        onOpenChange={handleFormClose}
        transaction={editTransaction}
      />

      <ConfirmDialog
        open={!!deleteTransaction}
        onOpenChange={() => setDeleteTransaction(undefined)}
        title="Delete Transaction"
        description="Are you sure you want to delete this transaction? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}
