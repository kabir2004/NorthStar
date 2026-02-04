import { Transaction } from '@/types/transaction.types';
import { formatCurrency, cn } from '@/lib/utils';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No transactions yet
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-[10px] font-bold tracking-wide text-muted-foreground/60 border-b border-muted">
            <th className="pb-3 pt-0 px-4 font-bold">Name</th>
            <th className="pb-3 pt-0 px-4 font-bold">Date</th>
            <th className="pb-3 pt-0 px-4 font-bold">Transaction</th>
            <th className="pb-3 pt-0 px-4 font-bold text-right">Amount</th>
            <th className="pb-3 pt-0 px-4 font-bold text-center">Status</th>
            <th className="pb-3 pt-0 px-4 font-bold text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const isYoutube = transaction.description?.toLowerCase().includes('youtube');
            const isSpotify = transaction.description?.toLowerCase().includes('spotify');
            const isFigma = transaction.description?.toLowerCase().includes('figma');
            const isUber = transaction.description?.toLowerCase().includes('uber');

            return (
              <tr key={transaction.id} className="group hover:bg-muted/30 transition-colors border-b border-muted/50 last:border-0">
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center p-1.5",
                      isYoutube ? "bg-red-50" : isSpotify ? "bg-emerald-50" : isFigma ? "bg-violet-50" : isUber ? "bg-black" : "bg-muted"
                    )}>
                      {isYoutube && <img src="https://www.gstatic.com/youtube/img/branding/favicon/main/favicon_96x96.png" className="w-full h-full object-contain" alt="YouTube" />}
                      {isSpotify && <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg" className="w-full h-full object-contain" alt="Spotify" />}
                      {isFigma && <img src="https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg" className="w-full h-full object-contain" alt="Figma" />}
                      {isUber && <span className="text-white text-[8px] font-bold">Uber</span>}
                      {!isYoutube && !isSpotify && !isFigma && !isUber && (transaction.category?.emoji || '📦')}
                    </div>
                    <span className="text-sm font-semibold text-foreground">{transaction.description}</span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-foreground">
                      {new Date(transaction.transactionDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-muted/50 flex items-center justify-center">
                      {isYoutube ? '📺' : isSpotify ? '🎵' : isFigma ? '🎨' : isUber ? '🚗' : '💳'}
                    </div>
                    <span className="text-xs font-bold text-muted-foreground">Bank Transfer</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-sm font-bold text-right text-foreground">
                  {formatCurrency(transaction.amount)}
                </td>
                <td className="py-4 px-4">
                  <div className="flex justify-center">
                    <div className="px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-[10px] font-bold">
                      Completed
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <button className="w-6 h-6 rounded-lg border border-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground transition-all">
                    <span className="text-[10px] font-black">i</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
