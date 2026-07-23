import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage, STORAGE_KEYS } from '@/lib/storage';
import type { Settings } from '@/types/models';

interface SettingsState extends Settings {
  hydrated: boolean;
  completeOnboarding: () => void;
  dismissReminderFor: (dayKey: string) => void;
  setHydrated: () => void;
}

/** PRD §6.3 defaults: { notificationTime: '20:00', onboardingDone: false }. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notificationTime: '20:00',
      onboardingDone: false,
      reminderDismissedOn: null,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      completeOnboarding: () => set({ onboardingDone: true }),
      dismissReminderFor: (dayKey) => set({ reminderDismissedOn: dayKey }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: kvStorage,
      partialize: (state) => ({
        notificationTime: state.notificationTime,
        onboardingDone: state.onboardingDone,
        reminderDismissedOn: state.reminderDismissedOn,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
