import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useLendingStore } from '@/features/lending/store';
import { syncDailyReminder } from '@/lib/notifications';
import { useSettingsStore } from '@/store/settings';

/**
 * Keeps the scheduled 8 PM reminder in step with lending data (PRD §6.4):
 * re-evaluates on launch, on every data change, and on app foreground.
 */
export function useNotificationSync(enabled: boolean): void {
  const lendings = useLendingStore((s) => s.lendings);
  const notificationTime = useSettingsStore((s) => s.notificationTime);

  useEffect(() => {
    if (!enabled) return;
    void syncDailyReminder(lendings, notificationTime);
  }, [enabled, lendings, notificationTime]);

  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void syncDailyReminder(useLendingStore.getState().lendings, notificationTime);
      }
    });
    return () => subscription.remove();
  }, [enabled, notificationTime]);
}
