import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BudgetCycle = 'weekly' | 'biweekly' | 'monthly';
export type DateFormat = 'MM/dd/yyyy' | 'dd/MM/yyyy' | 'yyyy-MM-dd';
export type NumberFormat = '1,234.56' | '1.234,56' | '1 234,56';
export type StartOfWeek = 'sunday' | 'monday';

export interface AppSettings {
  // Financial defaults
  currency: string;
  fiscalYearStartMonth: number; // 1–12
  budgetCycle: BudgetCycle;
  dateFormat: DateFormat;
  numberFormat: NumberFormat;
  // Preferences
  startOfWeek: StartOfWeek;
  defaultDashboardView: 'overview' | 'compact';
  // Notifications
  emailWeeklyDigest: boolean;
  budgetThresholdAlerts: boolean;
  budgetThresholdPercent: number;
  statementReminders: boolean;
  marketingEmails: boolean;
  // Account (synced from auth; local overrides for display)
  timezone: string;
  language: string;
}

const defaultSettings: AppSettings = {
  currency: 'USD',
  fiscalYearStartMonth: 1,
  budgetCycle: 'monthly',
  dateFormat: 'MM/dd/yyyy',
  numberFormat: '1,234.56',
  startOfWeek: 'sunday',
  defaultDashboardView: 'overview',
  emailWeeklyDigest: true,
  budgetThresholdAlerts: true,
  budgetThresholdPercent: 80,
  statementReminders: true,
  marketingEmails: false,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC',
  language: typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en',
};

interface SettingsState extends AppSettings {
  setCurrency: (v: string) => void;
  setFiscalYearStartMonth: (v: number) => void;
  setBudgetCycle: (v: BudgetCycle) => void;
  setDateFormat: (v: DateFormat) => void;
  setNumberFormat: (v: NumberFormat) => void;
  setStartOfWeek: (v: StartOfWeek) => void;
  setDefaultDashboardView: (v: 'overview' | 'compact') => void;
  setEmailWeeklyDigest: (v: boolean) => void;
  setBudgetThresholdAlerts: (v: boolean) => void;
  setBudgetThresholdPercent: (v: number) => void;
  setStatementReminders: (v: boolean) => void;
  setMarketingEmails: (v: boolean) => void;
  setTimezone: (v: string) => void;
  setLanguage: (v: string) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setCurrency: (currency) => set({ currency }),
      setFiscalYearStartMonth: (fiscalYearStartMonth) => set({ fiscalYearStartMonth }),
      setBudgetCycle: (budgetCycle) => set({ budgetCycle }),
      setDateFormat: (dateFormat) => set({ dateFormat }),
      setNumberFormat: (numberFormat) => set({ numberFormat }),
      setStartOfWeek: (startOfWeek) => set({ startOfWeek }),
      setDefaultDashboardView: (defaultDashboardView) => set({ defaultDashboardView }),
      setEmailWeeklyDigest: (emailWeeklyDigest) => set({ emailWeeklyDigest }),
      setBudgetThresholdAlerts: (budgetThresholdAlerts) => set({ budgetThresholdAlerts }),
      setBudgetThresholdPercent: (budgetThresholdPercent) => set({ budgetThresholdPercent }),
      setStatementReminders: (statementReminders) => set({ statementReminders }),
      setMarketingEmails: (marketingEmails) => set({ marketingEmails }),
      setTimezone: (timezone) => set({ timezone }),
      setLanguage: (language) => set({ language }),
      resetToDefaults: () => set(defaultSettings),
    }),
    { name: 'northstar-settings' }
  )
);
