import { useAuthStore } from '@/features/auth/store';
import { useExpensesStore } from '@/features/expenses/store';
import { useLendingStore } from '@/features/lending/store';
import { useSettingsStore } from '@/store/settings';

/** True once every persisted store has finished rehydrating from disk. */
export function useAppHydrated(): boolean {
  const expensesReady = useExpensesStore((s) => s.hydrated);
  const lendingReady = useLendingStore((s) => s.hydrated);
  const settingsReady = useSettingsStore((s) => s.hydrated);
  const authReady = useAuthStore((s) => s.hydrated);
  return expensesReady && lendingReady && settingsReady && authReady;
}
