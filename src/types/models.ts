/** Domain models — mirrors PRD §6.2 exactly. */

export const CATEGORY_IDS = ['food', 'transport', 'study', 'fun', 'clothes', 'other'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Expense {
  /** UUID, auto-generated, unique per entry. */
  id: string;
  /** INR; positive; max ₹9,99,999. */
  amount: number;
  category: CategoryId;
  /** Optional; max 60 chars. */
  note: string | null;
  /** ISO 8601 timestamp of entry; used for grouping by day. */
  date: string;
  /** ISO 8601; auto-set on creation; immutable. */
  createdAt: string;
}

export type LendingType = 'given' | 'taken';

export interface LendingEntry {
  id: string;
  /** Friend's name; required; max 40 chars. */
  personName: string;
  /** INR; positive; required. */
  amount: number;
  /** 'given' (I gave) | 'taken' (I owe). */
  type: LendingType;
  /** Default false; updated via Settle action. */
  settled: boolean;
  /** ISO 8601 date of the transaction. */
  date: string;
  /** ISO 8601; set when settled = true. */
  settledAt: string | null;
  /** Optional context; max 60 chars. */
  note: string | null;
}

export interface Settings {
  /** 24h "HH:mm" — daily reminder slot (PRD §6.3). */
  notificationTime: string;
  onboardingDone: boolean;
  /** Day key ("YYYY-MM-DD") on which the in-app owe banner was dismissed (US-07). */
  reminderDismissedOn: string | null;
}
