import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { observeReminderTaps } from '@/lib/notifications';

/** Tapping the owe reminder opens the Lending tab directly (US-07). */
export function useNotificationRouting(): void {
  const router = useRouter();

  useEffect(
    () => observeReminderTaps(() => router.push('/lending')),
    [router],
  );
}
