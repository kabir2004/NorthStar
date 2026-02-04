import { cn, formatCurrency } from '@/lib/utils';

interface CurrencyDisplayProps {
  amount: number;
  className?: string;
  showSign?: boolean;
  type?: 'income' | 'expense' | 'neutral';
}

export function CurrencyDisplay({
  amount,
  className,
  showSign = false,
  type = 'neutral',
}: CurrencyDisplayProps) {
  const colorClass = {
    income: 'text-foreground',
    expense: 'text-destructive',
    neutral: '',
  };

  const prefix = showSign && amount > 0 ? '+' : '';

  return (
    <span className={cn(colorClass[type], className)}>
      {prefix}{formatCurrency(amount)}
    </span>
  );
}
