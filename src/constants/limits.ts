/** Input and storage limits from PRD §6.2 and §8.1. */
export const LIMITS = {
  /** Max expense/lending amount in INR (PRD: max ₹9,99,999). */
  maxAmount: 999_999,
  /** Optional note max length. */
  noteMaxLength: 60,
  /** Friend's name max length. */
  nameMaxLength: 40,
  /** Cap stored entries per type to bound MMKV/AsyncStorage size (PRD §8.1). */
  maxEntriesPerType: 1_000,
} as const;
