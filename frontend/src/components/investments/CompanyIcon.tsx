import { useState } from 'react';
import { cn } from '@/lib/utils';

/** Logo URL by symbol. Clearbit for companies; CoinGecko for crypto. Fallback to initials if missing or load fails. */
const SYMBOL_LOGO: Record<string, string> = {
  XEQT: 'https://logo.clearbit.com/blackrock.com',
  VEQT: 'https://logo.clearbit.com/vanguard.com',
  VFV: 'https://logo.clearbit.com/vanguard.com',
  ZSP: 'https://logo.clearbit.com/bmo.com',
  XIC: 'https://logo.clearbit.com/blackrock.com',
  ZAG: 'https://logo.clearbit.com/bmo.com',
  XBB: 'https://logo.clearbit.com/blackrock.com',
  VAB: 'https://logo.clearbit.com/vanguard.com',
  CLF: 'https://logo.clearbit.com/blackrock.com',
  SHOP: 'https://logo.clearbit.com/shopify.com',
  RY: 'https://logo.clearbit.com/rbc.com',
  TD: 'https://logo.clearbit.com/td.com',
  BMO: 'https://logo.clearbit.com/bmo.com',
  CNR: 'https://logo.clearbit.com/cn.ca',
  ENB: 'https://logo.clearbit.com/enbridge.com',
  CP: 'https://logo.clearbit.com/cpr.ca',
  BTC: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
  ETH: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  SOL: 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
};

export function getCompanyLogoUrl(symbol: string): string | undefined {
  return SYMBOL_LOGO[symbol?.toUpperCase()];
}

interface CompanyIconProps {
  symbol: string;
  className?: string;
  /** Size of the icon container (default 32 = 8 in Tailwind) */
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
};

export function CompanyIcon({ symbol, className, size = 'md' }: CompanyIconProps) {
  const [failed, setFailed] = useState(false);
  const url = getCompanyLogoUrl(symbol);
  const initials = symbol?.slice(0, 2)?.toUpperCase() ?? '—';
  const showImg = url && !failed;

  return (
    <div
      className={cn(
        'rounded-full bg-muted flex items-center justify-center shrink-0 overflow-hidden',
        sizeClasses[size],
        className
      )}
    >
      {showImg ? (
        <img
          src={url}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-[10px] font-bold text-muted-foreground">
          {size === 'lg' ? (
            <span className="text-xs">{initials}</span>
          ) : size === 'sm' ? (
            <span className="text-[9px]">{initials}</span>
          ) : (
            initials
          )}
        </span>
      )}
    </div>
  );
}
