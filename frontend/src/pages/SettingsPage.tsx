import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Shield,
  Palette,
  Bell,
  Database,
  Info,
  Lock,
  DollarSign,
  FileText,
  Mail,
  Trash2,
  PlayCircle,
  Landmark,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTutorialStore } from '@/stores/tutorialStore';
import { cn } from '@/lib/utils';

type SectionId =
  | 'account'
  | 'security'
  | 'financial'
  | 'preferences'
  | 'notifications'
  | 'data'
  | 'about';

const SECTIONS: { id: SectionId; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'account', label: 'Account', icon: User, description: 'Profile and access' },
  { id: 'security', label: 'Security', icon: Shield, description: 'Password and sessions' },
  { id: 'financial', label: 'Financial Defaults', icon: DollarSign, description: 'Currency and fiscal rules' },
  { id: 'preferences', label: 'Preferences', icon: Palette, description: 'Appearance and display' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Alerts and reminders' },
  { id: 'data', label: 'Data & Privacy', icon: Database, description: 'Export and data control' },
  { id: 'about', label: 'About', icon: Info, description: 'Version and support' },
];

function Toggle({
  checked,
  onCheckedChange,
  label,
  description,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border border-border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
          checked ? 'bg-primary border-primary' : 'bg-muted'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-background shadow-sm transition-transform',
            checked && 'translate-x-5'
          )}
        />
      </button>
    </div>
  );
}

const VALID_SECTIONS: SectionId[] = [
  'account', 'security', 'financial', 'preferences', 'notifications', 'data', 'about',
];

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const sectionParam = searchParams.get('section');
  const section: SectionId =
    sectionParam && VALID_SECTIONS.includes(sectionParam as SectionId)
      ? (sectionParam as SectionId)
      : 'account';

  useEffect(() => {
    if (!sectionParam || !VALID_SECTIONS.includes(sectionParam as SectionId)) {
      setSearchParams({ section: 'account' }, { replace: true });
    }
  }, [sectionParam, setSearchParams]);

  const { user } = useAuthStore();
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const settings = useSettingsStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-6 -mt-8 pb-8"
    >
      <div className="flex-1 min-w-0 space-y-6">
        {section === 'account' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Account</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage your profile and how you sign in.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base">Profile</CardTitle>
                <CardDescription>
                  This information is used to personalize your experience and for account recovery.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First name</Label>
                    <Input
                      id="firstName"
                      defaultValue={user?.firstName ?? ''}
                      placeholder="First name"
                      className="bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input
                      id="lastName"
                      defaultValue={user?.lastName ?? ''}
                      placeholder="Last name"
                      className="bg-muted/30"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    defaultValue={user?.email ?? ''}
                    disabled
                    className="bg-muted/30"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Email cannot be changed here. Contact support if you need to update it.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Time zone</Label>
                  <Select
                    value={settings.timezone}
                    onValueChange={settings.setTimezone}
                  >
                    <SelectTrigger className="bg-muted/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern (US)</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific (US)</SelectItem>
                      <SelectItem value="America/Chicago">Central (US)</SelectItem>
                      <SelectItem value="Europe/London">London</SelectItem>
                      <SelectItem value="Europe/Paris">Paris</SelectItem>
                      <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                      <SelectItem value="Asia/Kolkata">India</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm">Save changes</Button>
              </CardContent>
            </Card>
            <Card className="border border-border overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Landmark className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Connect your bank</CardTitle>
                    <CardDescription className="mt-1">
                      Link your accounts to automatically import transactions. Supports Chase, Bank of America, Wells Fargo, and thousands more.
                    </CardDescription>
                  </div>
                </div>
                <Button
                  className="shrink-0 h-10 rounded-xl px-4 font-semibold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                  disabled
                  title="Coming soon"
                >
                  Connect bank
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </>
        )}

        {section === 'security' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Security</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Protect your account and control access.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Password
                </CardTitle>
                <CardDescription>
                  Change your password regularly to keep your account secure.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    placeholder="••••••••"
                    className="bg-muted/30 max-w-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    className="bg-muted/30 max-w-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className="bg-muted/30 max-w-sm"
                  />
                </div>
                <Button variant="outline" className="h-10 rounded-xl px-4 font-semibold border-border shadow-sm">Update password</Button>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base">Two-factor authentication</CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Two-factor authentication is not yet available. Coming soon.
                </p>
                <Button variant="outline" disabled className="h-10 rounded-xl px-4 font-semibold border-border shadow-sm">
                  Enable 2FA
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {section === 'financial' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Financial Defaults</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Set how amounts, dates, and budgets are displayed and calculated.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Currency & formats
                </CardTitle>
                <CardDescription>
                  These apply across the app unless overridden per budget or report.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default currency</Label>
                  <Select value={settings.currency} onValueChange={settings.setCurrency}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD — US Dollar</SelectItem>
                      <SelectItem value="CAD">CAD — Canadian Dollar</SelectItem>
                      <SelectItem value="EUR">EUR — Euro</SelectItem>
                      <SelectItem value="GBP">GBP — British Pound</SelectItem>
                      <SelectItem value="AUD">AUD — Australian Dollar</SelectItem>
                      <SelectItem value="INR">INR — Indian Rupee</SelectItem>
                      <SelectItem value="JPY">JPY — Japanese Yen</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Number format</Label>
                  <Select value={settings.numberFormat} onValueChange={settings.setNumberFormat}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1,234.56">1,234.56 (US)</SelectItem>
                      <SelectItem value="1.234,56">1.234,56 (EU)</SelectItem>
                      <SelectItem value="1 234,56">1 234,56 (Space)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date format</Label>
                  <Select value={settings.dateFormat} onValueChange={settings.setDateFormat}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MM/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dd/MM/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="yyyy-MM-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fiscal year start</Label>
                  <Select
                    value={String(settings.fiscalYearStartMonth)}
                    onValueChange={(v) => settings.setFiscalYearStartMonth(Number(v))}
                  >
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        'January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December',
                      ].map((month, i) => (
                        <SelectItem key={month} value={String(i + 1)}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    Used for annual reports and tax-year alignment.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Budget cycle</Label>
                  <Select value={settings.budgetCycle} onValueChange={settings.setBudgetCycle}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm">Save changes</Button>
              </CardContent>
            </Card>
          </>
        )}

        {section === 'preferences' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Preferences</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Customize how the app looks and behaves.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Appearance
                </CardTitle>
                <CardDescription>
                  Theme and layout preferences.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <Select value={theme} onValueChange={(v) => setTheme(v as 'light' | 'dark' | 'system')}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Start of week</Label>
                  <Select value={settings.startOfWeek} onValueChange={settings.setStartOfWeek}>
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sunday">Sunday</SelectItem>
                      <SelectItem value="monday">Monday</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    Affects calendars and weekly views.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Default dashboard view</Label>
                  <Select
                    value={settings.defaultDashboardView}
                    onValueChange={settings.setDefaultDashboardView}
                  >
                    <SelectTrigger className="bg-muted/30 max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overview">Overview</SelectItem>
                      <SelectItem value="compact">Compact</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm">Save changes</Button>
              </CardContent>
            </Card>
          </>
        )}

        {section === 'notifications' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Choose what you want to be notified about.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Email & alerts
                </CardTitle>
                <CardDescription>
                  Manage email and in-app notification preferences.
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-border">
                <Toggle
                  label="Weekly digest"
                  description="Summary of spending and budgets every week"
                  checked={settings.emailWeeklyDigest}
                  onCheckedChange={settings.setEmailWeeklyDigest}
                />
                <Toggle
                  label="Budget threshold alerts"
                  description="Notify when a budget reaches a percentage used"
                  checked={settings.budgetThresholdAlerts}
                  onCheckedChange={settings.setBudgetThresholdAlerts}
                />
                {settings.budgetThresholdAlerts && (
                  <div className="py-3 pl-4 border-l-2 border-muted">
                    <Label className="text-xs">Alert when budget reaches (%)</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        value={settings.budgetThresholdPercent}
                        onChange={(e) =>
                          settings.setBudgetThresholdPercent(
                            Math.min(100, Math.max(1, Number(e.target.value) || 80))
                          )
                        }
                        className="w-20 h-9 bg-muted/30"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                )}
                <Toggle
                  label="Statement reminders"
                  description="Remind to review monthly statements"
                  checked={settings.statementReminders}
                  onCheckedChange={settings.setStatementReminders}
                />
                <Toggle
                  label="Product updates & tips"
                  description="Occasional product news and tips"
                  checked={settings.marketingEmails}
                  onCheckedChange={settings.setMarketingEmails}
                />
                <div className="pt-2">
                  <Button className="h-10 rounded-xl px-4 font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm">Save changes</Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {section === 'data' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Data & Privacy</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Export your data or manage account data.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Export data
                </CardTitle>
                <CardDescription>
                  Download a copy of your transactions and budgets for backup or migration.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="gap-2">
                  <FileText className="h-4 w-4" />
                  Export my data
                </Button>
                <Button variant="outline" className="gap-2">
                  <Mail className="h-4 w-4" />
                  Download statements
                </Button>
              </CardContent>
            </Card>
            <Card className="border border-border border-destructive/30">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-destructive">
                  <Trash2 className="h-4 w-4" />
                  Delete account
                </CardTitle>
                <CardDescription>
                  Permanently delete your account and all associated data. This cannot be undone.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive" className="h-10 rounded-xl px-4 font-semibold shadow-sm">Delete account</Button>
              </CardContent>
            </Card>
          </>
        )}

        {section === 'about' && (
          <>
            <div>
              <h2 className="text-lg font-semibold text-foreground">About</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                App version and support.
              </p>
            </div>
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-base">NorthStar</CardTitle>
                <CardDescription>
                  Personal finance and budget tracking.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-medium">1.0.0</span>
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="ghost"
                    className="justify-start font-normal gap-2"
                    onClick={() => {
                      useTutorialStore.getState().restartTour();
                      navigate('/dashboard');
                    }}
                  >
                    <PlayCircle className="h-4 w-4" />
                    Restart tutorial
                  </Button>
                  <Button variant="ghost" className="justify-start font-normal" asChild>
                    <a href="/terms" target="_blank" rel="noopener noreferrer">
                      Terms of Service
                    </a>
                  </Button>
                  <Button variant="ghost" className="justify-start font-normal" asChild>
                    <a href="/privacy" target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </a>
                  </Button>
                  <Button variant="ghost" className="justify-start font-normal" asChild>
                    <a href="mailto:support@northstar.app">
                      Contact support
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </motion.div>
  );
}
