import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TourSectionId =
  | 'dashboard'
  | 'inbox'
  | 'analyst'
  | 'transactions'
  | 'budgets'
  | 'reports'
  | 'automation'
  | 'documents'
  | 'settings';

interface TutorialState {
  seenSections: Record<TourSectionId, boolean>;
  dashboardStep: number; // 0, 1, 2 for the 3 popups; 3 = completed
  markSectionSeen: (section: TourSectionId) => void;
  advanceDashboardStep: () => void;
  hasSeenSection: (section: TourSectionId) => boolean;
  restartTour: () => void;
}

const defaultSeen: Record<TourSectionId, boolean> = {
  dashboard: false,
  inbox: false,
  analyst: false,
  transactions: false,
  budgets: false,
  reports: false,
  automation: false,
  documents: false,
  settings: false,
};

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set, get) => ({
      seenSections: defaultSeen,
      dashboardStep: 0,
      markSectionSeen: (section) =>
        set((s) => ({
          seenSections: { ...s.seenSections, [section]: true },
        })),
      advanceDashboardStep: () =>
        set((s) => {
          if (s.dashboardStep >= 2) {
            return {
              dashboardStep: 3,
              seenSections: { ...s.seenSections, dashboard: true },
            };
          }
          return { dashboardStep: s.dashboardStep + 1 };
        }),
      hasSeenSection: (section) => {
        if (section === 'dashboard') {
          return get().seenSections.dashboard || get().dashboardStep >= 3;
        }
        return get().seenSections[section] ?? false;
      },
      restartTour: () =>
        set({ seenSections: defaultSeen, dashboardStep: 0 }),
    }),
    {
      name: 'northstar-tour-v3',
      partialize: (s) => ({
        seenSections: s.seenSections,
        dashboardStep: s.dashboardStep,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...(typeof persisted === 'object' && persisted !== null
          ? {
              seenSections: { ...defaultSeen, ...(persisted as { seenSections?: object }).seenSections },
              dashboardStep: typeof (persisted as { dashboardStep?: number }).dashboardStep === 'number'
                ? (persisted as { dashboardStep: number }).dashboardStep
                : 0,
            }
          : {}),
      }),
    }
  )
);
