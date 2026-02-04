import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Sun, Moon, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useLogout } from '@/hooks/useAuth';
import { getInitials, formatCurrency, cn } from '@/lib/utils';
import { INSTRUMENTS } from '@/lib/investments';
import { CompanyIcon } from '@/components/investments/CompanyIcon';

/** US/Canada market hours: Mon–Fri 9:30 AM – 4:00 PM Eastern */
function getMarketStatus(): { open: boolean; label: string; sublabel: string } {
  const et = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' });
  const d = new Date(et);
  const day = d.getDay();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const minutesSinceMidnight = hours * 60 + minutes;
  const openMinutes = 9 * 60 + 30;
  const closeMinutes = 16 * 60;

  const isWeekday = day >= 1 && day <= 5;
  const isOpen = isWeekday && minutesSinceMidnight >= openMinutes && minutesSinceMidnight < closeMinutes;

  if (isOpen) {
    return { open: true, label: 'Market open', sublabel: 'Closes 4:00 PM ET' };
  }
  if (!isWeekday) {
    const next = day === 0 ? 'Mon' : 'Tue';
    return { open: false, label: 'Market closed', sublabel: `Opens ${next} 9:30 AM ET` };
  }
  if (minutesSinceMidnight < openMinutes) {
    return { open: false, label: 'Market closed', sublabel: 'Opens 9:30 AM ET' };
  }
  // After 4 PM on weekday (e.g. Friday -> next Monday)
  const isFriday = day === 5;
  return { open: false, label: 'Market closed', sublabel: isFriday ? 'Opens Mon 9:30 AM ET' : 'Opens 9:30 AM ET tomorrow' };
}

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const logout = useLogout();
  const navigate = useNavigate();
  const isDark = theme === 'dark';
  const [market, setMarket] = useState(getMarketStatus);
  const [time, setTime] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString('en-CA', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return INSTRUMENTS.filter(
      (i) =>
        i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const showSearchResults = searchFocused && searchQuery.length > 0;

  useEffect(() => {
    const t = setInterval(() => setMarket(getMarketStatus()), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setTime(d.toLocaleTimeString('en-CA', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 bg-background px-4 lg:px-6 relative">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden shrink-0"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1 min-w-0" />

      {/* Center: search stocks, ETFs, etc. — absolutely centered */}
      <div
        ref={searchRef}
        className="hidden sm:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(480px,calc(100vw-8rem))]"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search stocks, ETFs, bonds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className="w-full pl-9 pr-8 h-9 rounded-lg bg-muted/30 border-border text-sm focus-visible:ring-1"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setSearchFocused(false); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {showSearchResults && (
          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 w-[min(400px,90vw)] rounded-xl border border-border bg-card shadow-xl z-[100] overflow-hidden">
            <div className="max-h-[320px] overflow-y-auto">
              {filteredInstruments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No results for &quot;{searchQuery}&quot;
                </p>
              ) : (
                filteredInstruments.map((inst) => {
                  const up = inst.changePercent >= 0;
                  return (
                    <button
                      key={inst.symbol}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchFocused(false);
                        navigate(`/investments/symbol/${inst.symbol}`);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 transition-colors text-left"
                    >
                      <CompanyIcon symbol={inst.symbol} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground">{inst.symbol}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{inst.name}</p>
                      </div>
                      <span className="text-[9px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                        {inst.category}
                      </span>
                      <div className="text-right shrink-0 w-20">
                        <p className="text-xs font-bold text-foreground">{formatCurrency(inst.price, 'CAD')}</p>
                        <p className={cn('text-[10px] font-medium', up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')}>
                          {up ? '+' : ''}{inst.changePercent.toFixed(2)}%
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0" />

      <span className="hidden sm:inline-flex text-xs font-medium text-muted-foreground tabular-nums" aria-label="Current time">
        {time}
      </span>

      <div
        className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted/60 border border-transparent"
        title={market.sublabel}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${market.open ? 'bg-emerald-500' : 'bg-muted-foreground/60'}`}
          aria-hidden
        />
        <span className="text-xs font-medium text-muted-foreground">{market.label}</span>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-9 w-9 rounded-full bg-muted">
            <span className="text-sm font-medium text-foreground">
              {getInitials(user?.firstName, user?.lastName)}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span>{user?.firstName} {user?.lastName}</span>
              <span className="text-xs text-muted-foreground">{user?.email}</span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => window.location.href = '/settings'}>
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}>
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
