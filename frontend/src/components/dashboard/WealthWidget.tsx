import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { splitCurrency, cn } from '@/lib/utils';
import type { AccountOption } from '@/lib/investments';
import { formatPercent } from '@/lib/investments';

export interface AccountBalanceOption {
  id: string;
  name: string;
  balance: number;
}

interface WealthWidgetProps {
  title?: string;
  value: number;
  className?: string;
  /** When provided, renders an account selector instead of static title */
  accountOptions?: AccountBalanceOption[];
  selectedAccountId?: string;
  onAccountChange?: (id: string) => void;
  /** When provided (investment/cash account), shows account-specific stats instead of generic Earned/Bonus */
  account?: AccountOption | null;
}

export function WealthWidget({
  title = 'My Balance',
  value,
  className,
  accountOptions,
  selectedAccountId,
  onAccountChange,
  account,
}: WealthWidgetProps) {
  const { main, sub } = splitCurrency(value);
  const showSelector = accountOptions && accountOptions.length > 0 && onAccountChange;
  const isInvestment = account && account.id !== 'cash';
  const isCash = account?.id === 'cash';

  return (
    <Card className={cn("overflow-hidden flex flex-col", className)}>
      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          {showSelector ? (
            <Select value={selectedAccountId ?? ''} onValueChange={onAccountChange}>
              <SelectTrigger className="w-auto min-w-[140px] h-auto py-0 px-0 border-0 bg-transparent shadow-none text-sm font-medium text-muted-foreground hover:text-foreground focus:ring-0 focus:ring-offset-0 [&>span]:flex [&>span]:items-center [&>span]:gap-1">
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accountOptions.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
          )}
          <span className="text-[10px] font-semibold text-muted-foreground/80 uppercase tracking-wider">
            All time
          </span>
        </div>

        <div className="flex items-baseline gap-1 overflow-hidden mb-6">
          <AnimatePresence mode="wait">
            <motion.span
              key={`${main}-${sub}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex items-baseline gap-1"
            >
              <span className="text-4xl font-bold tracking-tight text-foreground">{main}</span>
              <span className="text-2xl font-bold text-muted-foreground/40">.{sub}</span>
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-auto pt-4 border-t border-border/50">
          {isInvestment && account ? (
            <>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Total return</p>
                <p className={cn(
                  "text-sm font-bold",
                  account.totalReturnPercent >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                )}>
                  {formatPercent(account.totalReturnPercent)}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Dividends</p>
                <p className="text-sm font-bold text-foreground">
                  ${account.dividendsEarned.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </>
          ) : isCash && account ? (
            <>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Deposits</p>
                <p className="text-sm font-bold text-foreground">
                  ${account.totalDeposits.toLocaleString('en-CA', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Day change</p>
                <p className="text-sm font-bold text-muted-foreground">—</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Earned</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">+$14,503.00</p>
              </div>
              <div className="p-2.5 rounded-xl bg-muted/40">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Bonus</p>
                <p className="text-sm font-bold text-foreground">+$700.00</p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
