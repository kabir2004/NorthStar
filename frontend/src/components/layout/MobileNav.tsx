import { NavLink } from 'react-router-dom';
import { X, LayoutDashboard, Landmark, TrendingUp, Inbox, LineChart, Receipt, Tags, PiggyBank, FileText, Zap, FolderOpen, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLogout } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import NorthStarLogo from '@/public/northstarwhite.png';
import NorthStarLogoDark from '@/public/northstardark.png';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/accounts', icon: Landmark, label: 'Accounts' },
  { to: '/investments', icon: TrendingUp, label: 'Investments' },
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/analyst', icon: LineChart, label: 'Robo-Analyst' },
  { to: '/transactions', icon: Receipt, label: 'Transactions' },
  { to: '/categories', icon: Tags, label: 'Categories' },
  { to: '/budgets', icon: PiggyBank, label: 'Budgets' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/rules-automation', icon: Zap, label: 'Automation' },
  { to: '/documents', icon: FolderOpen, label: 'Documents' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const logout = useLogout();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-64 bg-background shadow-xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-2">
            <img src={NorthStarLogo} alt="NorthStar" className="h-7 w-7 object-contain dark:hidden" />
            <img src={NorthStarLogoDark} alt="NorthStar" className="h-7 w-7 object-contain hidden dark:block" />
            <span className="text-xl font-semibold text-foreground tracking-tight">NorthStar</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
            onClick={() => {
              logout();
              onClose();
            }}
          >
            <LogOut className="h-5 w-5" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
