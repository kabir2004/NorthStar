import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  LineChart,
  Receipt,
  PiggyBank,
  FileText,
  Zap,
  FolderOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  Shield,
  DollarSign,
  Palette,
  Bell,
  Database,
  Info,
  Landmark,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLogout } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import NorthStarLogo from '@/public/northstarwhite.png';
import NorthStarLogoDark from '@/public/northstardark.png';

const mainNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/accounts', icon: Landmark, label: 'Accounts' },
  { to: '/investments', icon: TrendingUp, label: 'Investments' },
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/analyst', icon: LineChart, label: 'Robo-Analyst' },
  { to: '/transactions', icon: Receipt, label: 'Transactions' },
  { to: '/budgets', icon: PiggyBank, label: 'Budgets' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/rules-automation', icon: Zap, label: 'Automation' },
  { to: '/documents', icon: FolderOpen, label: 'Documents' },
];

const settingsSections = [
  { section: 'account', label: 'Account', icon: User },
  { section: 'security', label: 'Security', icon: Shield },
  { section: 'financial', label: 'Financial Defaults', icon: DollarSign },
  { section: 'preferences', label: 'Preferences', icon: Palette },
  { section: 'notifications', label: 'Notifications', icon: Bell },
  { section: 'data', label: 'Data & Privacy', icon: Database },
  { section: 'about', label: 'About', icon: Info },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const logout = useLogout();
  const location = useLocation();
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const isSettingsPage = location.pathname === '/settings';
  const [settingsOpen, setSettingsOpen] = useState(isSettingsPage);

  useEffect(() => {
    setSettingsOpen(isSettingsPage);
  }, [isSettingsPage]);

  return (
    <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:overflow-visible bg-background transition-[width] duration-300 ease-in-out',
          collapsed ? 'lg:w-20' : 'lg:w-64'
        )}
      >
        <div className={cn('flex items-center gap-2 h-20 shrink-0 transition-[padding] duration-300 ease-in-out', collapsed ? 'px-3 justify-center' : 'px-6 justify-between')}>
          {!collapsed && (
            <div className="relative flex items-center gap-2 min-w-0 flex-1 justify-start">
              <img src={NorthStarLogo} alt="NorthStar" className="h-7 w-7 object-contain dark:hidden" />
              <img src={NorthStarLogoDark} alt="NorthStar" className="h-7 w-7 object-contain hidden dark:block" />
              <span className="text-xl font-bold text-foreground tracking-tighter whitespace-nowrap overflow-hidden">
                NorthStar
              </span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200 flex items-center justify-center"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        <nav className={cn('flex-1 px-3 py-8 space-y-2', collapsed ? 'overflow-visible' : 'overflow-hidden')}>
          {mainNavItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onMouseEnter={() => collapsed && setHoveredLabel(label)}
              onMouseLeave={() => collapsed && setHoveredLabel(null)}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-200 min-h-[44px]',
                  collapsed ? 'px-0 justify-center gap-0 w-full' : 'px-4 gap-3',
                  isActive
                    ? 'bg-muted shadow-sm ring-1 ring-border text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span
                className={cn(
                  'whitespace-nowrap overflow-hidden transition-all duration-300',
                  collapsed ? 'max-w-0 opacity-0 min-w-0' : 'max-w-[140px] opacity-100'
                )}
              >
                {label}
              </span>
              {collapsed && (
                <span
                  className={cn(
                    'absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-2 rounded-lg bg-popover text-popover-foreground border border-border text-xs font-semibold whitespace-nowrap pointer-events-none z-50 shadow-lg transition-opacity duration-150',
                    hoveredLabel === label ? 'opacity-100 visible' : 'opacity-0 invisible'
                  )}
                >
                  {label}
                </span>
              )}
            </NavLink>
          ))}

          {/* Collapsible Settings group */}
          {collapsed ? (
            <NavLink
              to="/settings"
              onMouseEnter={() => setHoveredLabel('Settings')}
              onMouseLeave={() => setHoveredLabel(null)}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-200 min-h-[44px]',
                  'px-0 justify-center gap-0 w-full',
                  isActive
                    ? 'bg-muted shadow-sm ring-1 ring-border text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              title="Settings"
            >
              <Settings className="h-5 w-5 shrink-0" />
              {hoveredLabel === 'Settings' && (
                <span className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-2 rounded-lg bg-popover text-popover-foreground border border-border text-xs font-semibold whitespace-nowrap pointer-events-none z-50 shadow-lg">
                  Settings
                </span>
              )}
            </NavLink>
          ) : (
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => setSettingsOpen((o) => !o)}
                className={cn(
                  'w-full group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-200 min-h-[44px] px-4 gap-3',
                  isSettingsPage
                    ? 'bg-muted shadow-sm ring-1 ring-border text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                aria-expanded={settingsOpen}
              >
                <Settings className="h-5 w-5 shrink-0" />
                <span className="whitespace-nowrap overflow-hidden flex-1 text-left">Settings</span>
                {settingsOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 opacity-70" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
                )}
              </button>
              <div
                className={cn(
                  'overflow-hidden transition-all duration-200 ease-out',
                  settingsOpen ? 'max-h-[320px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                )}
              >
                <div className="pl-4 pt-1 space-y-0 border-l border-border ml-5">
                  {settingsSections.map(({ section: sec, label: secLabel, icon: SecIcon }) => {
                    const to = `/settings?section=${sec}`;
                    const isActive =
                      location.pathname === '/settings' &&
                      (location.search === `?section=${sec}` ||
                        (sec === 'account' && !location.search));
                    return (
                      <NavLink
                        key={sec}
                        to={to}
                        className={cn(
                          'flex items-center gap-2 py-2 px-0 text-xs font-medium transition-colors border-0',
                          isActive
                            ? 'text-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <SecIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{secLabel}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </nav>

        <div className={cn('p-4 overflow-visible transition-[padding] duration-300', collapsed && 'px-3')}>
          <Button
            variant="ghost"
            onMouseEnter={() => collapsed && setHoveredLabel('Logout')}
            onMouseLeave={() => collapsed && setHoveredLabel(null)}
            className={cn(
              'relative rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all font-semibold duration-200',
              collapsed ? 'w-full justify-center gap-0 px-0 py-6' : 'w-full justify-start gap-4 px-4 py-6'
            )}
            onClick={logout}
            title="Logout"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                'whitespace-nowrap overflow-hidden transition-all duration-300',
                collapsed ? 'max-w-0 opacity-0 min-w-0' : 'max-w-[100px] opacity-100'
              )}
            >
              Logout
            </span>
            {collapsed && (
              <span
                className={cn(
                  'absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-2 rounded-lg bg-popover text-popover-foreground border border-border text-xs font-semibold whitespace-nowrap pointer-events-none z-50 shadow-lg transition-opacity duration-150',
                  hoveredLabel === 'Logout' ? 'opacity-100 visible' : 'opacity-0 invisible'
                )}
              >
                Logout
              </span>
            )}
          </Button>
        </div>
    </aside>
  );
}
