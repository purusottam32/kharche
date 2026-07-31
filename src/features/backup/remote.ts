import { doc, getDoc, serverTimestamp, setDoc } from '@react-native-firebase/firestore';

import { getDb } from '@/lib/firebase';
import type { Expense, LendingEntry } from '@/types/models';

/** Collection holding one backup document per user. */
const BACKUP_COLLECTION = 'users';

/**
 * Firestore layout — one document per user:
 *
 *   users/{uid}
 *     expenses: { data: Expense[],      updatedAt }
 *     lendings: { data: LendingEntry[], updatedAt }
 *     settings: { data: { notificationTime }, updatedAt }
 *     lastBackedUpAt, schemaVersion
 *
 * One document rather than one per entry: the app already caps entries at
 * LIMITS.maxEntriesPerType (1,000 each), which lands far under Firestore's 1 MiB
 * document ceiling, and it turns a full backup into a single billable write
 * instead of two thousand.
 */

export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupSnapshot {
  expenses: Expense[];
  lendings: LendingEntry[];
  /**
   * Only the reminder time syncs. `onboardingDone` and `reminderDismissedOn` are
   * per-device UI state — restoring them would re-suppress today's banner on a
   * new phone, or worse, un-complete onboarding.
   */
  notificationTime: string | null;
}

/** Cloud data is only as good as the app version that wrote it — drop malformed rows. */
function isExpense(value: unknown): value is Expense {
  const entry = value as Expense | undefined;
  return Boolean(entry && typeof entry.id === 'string' && typeof entry.amount === 'number');
}

function isLending(value: unknown): value is LendingEntry {
  const entry = value as LendingEntry | undefined;
  return Boolean(
    entry &&
      typeof entry.id === 'string' &&
      typeof entry.amount === 'number' &&
      typeof entry.personName === 'string',
  );
}

function backupRef(uid: string) {
  return doc(getDb(), BACKUP_COLLECTION, uid);
}

/** Returns null when this account has never been backed up. */
export async function fetchBackup(uid: string): Promise<BackupSnapshot | null> {
  const snapshot = await getDoc(backupRef(uid));
  if (!snapshot.exists()) return null;

  const data = snapshot.data() ?? {};
  const expenses = (data.expenses?.data ?? []) as unknown[];
  const lendings = (data.lendings?.data ?? []) as unknown[];
  const notificationTime = data.settings?.data?.notificationTime;

  return {
    expenses: expenses.filter(isExpense),
    lendings: lendings.filter(isLending),
    notificationTime: typeof notificationTime === 'string' ? notificationTime : null,
  };
}

export async function pushBackup(uid: string, snapshot: BackupSnapshot): Promise<void> {
  const updatedAt = serverTimestamp();
  await setDoc(
    backupRef(uid),
    {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      lastBackedUpAt: updatedAt,
      expenses: { data: snapshot.expenses, updatedAt },
      lendings: { data: snapshot.lendings, updatedAt },
      settings: { data: { notificationTime: snapshot.notificationTime }, updatedAt },
    },
    { merge: true },
  );
}
