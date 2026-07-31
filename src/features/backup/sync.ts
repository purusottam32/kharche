import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useExpensesStore } from '@/features/expenses/store';
import { useLendingStore } from '@/features/lending/store';
import { useSubscriptionStore } from '@/features/subscription/store';
import { useFirebaseUid } from '@/hooks/use-firebase-uid';
import { debounce } from '@/lib/debounce';
import { useSettingsStore } from '@/store/settings';

import { mergeExpenses, mergeLendings } from './merge';
import { type BackupSnapshot, fetchBackup, pushBackup } from './remote';
import { useBackupStore } from './store';

/** Long enough that a burst of edits costs one write, short enough to feel live. */
const PUSH_DEBOUNCE_MS = 4_000;

function currentSnapshot(): BackupSnapshot {
  return {
    expenses: useExpensesStore.getState().expenses,
    lendings: useLendingStore.getState().lendings,
    notificationTime: useSettingsStore.getState().notificationTime,
  };
}

/**
 * Cloud backup engine. Mounted once from the root layout.
 *
 * Everything hangs off one gate: `enabled` is true only when the user has a real
 * Firebase session AND an active subscription. While it is false this hook makes
 * no network calls at all — that single condition is what keeps Kharche free,
 * offline and un-gated for everyone who has not paid, and is why merely signing
 * in never uploads anything.
 *
 * Direction of travel: cloud→device once per account per install (a union merge,
 * see merge.ts), then device→cloud from then on.
 */
export function useBackupSync(hydrated: boolean): void {
  const isSubscribed = useSubscriptionStore((s) => s.isSubscribed);
  const backupHydrated = useBackupStore((s) => s.hydrated);
  const restoredForUid = useBackupStore((s) => s.restoredForUid);
  const uid = useFirebaseUid();

  const enabled = hydrated && backupHydrated && isSubscribed && Boolean(uid);
  const restored = Boolean(uid) && restoredForUid === uid;

  // One upload at a time. Edits that land mid-flight set `dirty` and are picked
  // up by the loop below instead of racing the write already in progress.
  const inFlight = useRef(false);
  const dirty = useRef(false);

  const pushNow = useCallback(async (targetUid: string) => {
    if (inFlight.current) {
      dirty.current = true;
      return;
    }
    inFlight.current = true;
    const backup = useBackupStore.getState();
    try {
      do {
        dirty.current = false;
        backup.setStatus('syncing');
        try {
          await pushBackup(targetUid, currentSnapshot());
          backup.markSynced(new Date().toISOString());
        } catch {
          // Fail soft: the next edit or the next foreground retries.
          backup.setStatus('error');
          break;
        }
      } while (dirty.current);
    } finally {
      inFlight.current = false;
    }
  }, []);

  // Cloud → device, once per account per install.
  useEffect(() => {
    if (!enabled || !uid || restored) return;
    let cancelled = false;

    void (async () => {
      const backup = useBackupStore.getState();
      backup.setStatus('syncing');

      let remote: BackupSnapshot | null;
      try {
        remote = await fetchBackup(uid);
      } catch {
        // Leave restoredForUid unset so the pull is retried — marking it here
        // would strand a new phone with an empty app and no way back.
        if (!cancelled) backup.setStatus('error');
        return;
      }
      if (cancelled) return;

      if (remote) {
        const expenses = useExpensesStore.getState().expenses;
        const lendings = useLendingStore.getState().lendings;
        useExpensesStore.setState({ expenses: mergeExpenses(expenses, remote.expenses) });
        useLendingStore.setState({ lendings: mergeLendings(lendings, remote.lendings) });
        if (remote.notificationTime) {
          useSettingsStore.setState({ notificationTime: remote.notificationTime });
        }
      }

      // Send the merged result straight back up, so the cloud copy matches.
      try {
        await pushBackup(uid, currentSnapshot());
        if (!cancelled) backup.markSynced(new Date().toISOString());
      } catch {
        if (!cancelled) backup.setStatus('error');
      }

      // Marked last: this flips `restored`, which re-runs this effect and
      // cancels this one. Anything after it would never execute.
      if (!cancelled) backup.markRestored(uid);
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, uid, restored]);

  // Device → cloud, debounced, for as long as the gate stays open.
  useEffect(() => {
    if (!enabled || !uid || !restored) return;
    const schedule = debounce(() => void pushNow(uid), PUSH_DEBOUNCE_MS);

    // Compare the slice we care about: a bare subscribe also fires for `hydrated`
    // and other bookkeeping fields, which are not worth a write.
    const unsubscribes = [
      useExpensesStore.subscribe((s, prev) => {
        if (s.expenses !== prev.expenses) schedule();
      }),
      useLendingStore.subscribe((s, prev) => {
        if (s.lendings !== prev.lendings) schedule();
      }),
      useSettingsStore.subscribe((s, prev) => {
        if (s.notificationTime !== prev.notificationTime) schedule();
      }),
    ];
    return () => {
      // Cancel first: a queued push must not land after the gate has closed
      // (signed out, or the subscription lapsed).
      schedule.cancel();
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [enabled, uid, restored, pushNow]);

  // A failed upload retries when the user comes back to the app.
  useEffect(() => {
    if (!enabled || !uid || !restored) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && useBackupStore.getState().status === 'error') {
        void pushNow(uid);
      }
    });
    return () => subscription.remove();
  }, [enabled, uid, restored, pushNow]);
}
