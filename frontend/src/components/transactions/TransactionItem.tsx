import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Transaction } from '@/types/transaction.types';
import { formatCurrency, cn } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isYoutube = transaction.description?.toLowerCase().includes('youtube');
  const isSpotify = transaction.description?.toLowerCase().includes('spotify');
  const isFigma = transaction.description?.toLowerCase().includes('figma');
  const isUber = transaction.description?.toLowerCase().includes('uber');

  return (
    <tr className="group hover:bg-muted/30 transition-colors border-b border-muted/50 last:border-0">
      <td className="py-4 px-6">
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
          <div>
            <span className="text-sm font-semibold text-foreground block">{transaction.description}</span>
            {transaction.notes && <span className="text-[10px] text-muted-foreground line-clamp-1">{transaction.notes}</span>}
          </div>
        </div>
      </td>
      <td className="py-4 px-6">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-foreground">
            {new Date(transaction.transactionDate).toLocaleDateString('en-US', {
              month: 'short',
              day: '2-digit',
              year: 'numeric'
            })}
          </span>
          <span className="text-[10px] text-muted-foreground/60">
            {new Date(transaction.transactionDate).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            })}
          </span>
        </div>
      </td>
      <td className="py-4 px-6">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: transaction.category?.color || '#CBD5E1' }}
          />
          <span className="text-xs font-bold text-muted-foreground">
            {transaction.category?.name || 'Uncategorized'}
          </span>
        </div>
      </td>
      <td className="py-4 px-4 text-sm font-bold text-right text-foreground">
        <span className={cn(
          transaction.type === 'INCOME' ? 'text-emerald-600' : 'text-foreground'
        )}>
          {transaction.type === 'INCOME' ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </span>
      </td>
      <td className="py-4 px-6 text-right">
        <div className="flex justify-end gap-2 outline-none">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-muted transition-colors">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32 rounded-xl shadow-xl border-slate-100 pb-1 pt-1">
              <DropdownMenuItem onClick={() => onEdit(transaction)} className="gap-2 text-xs font-semibold rounded-lg mx-1 cursor-pointer">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="gap-2 text-xs font-semibold text-red-600 rounded-lg mx-1 cursor-pointer"
                onClick={() => onDelete(transaction)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  );
}
