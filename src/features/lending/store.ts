import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LIMITS } from '@/constants/limits';
import { track } from '@/lib/analytics';
import { createId } from '@/lib/id';
import { kvStorage, STORAGE_KEYS } from '@/lib/storage';
import type { LendingEntry, LendingType } from '@/types/models';

export interface AddLendingInput {
  personName: string;
  amount: number;
  type: LendingType;
  note: string | null;
}

interface LendingState {
  /** Newest first. Capped at LIMITS.maxEntriesPerType (PRD §8.1). */
  lendings: LendingEntry[];
  hydrated: boolean;
  addLending: (input: AddLendingInput) => void;
  settleLending: (id: string) => void;
  setHydrated: () => void;
}

export const useLendingStore = create<LendingState>()(
  persist(
    (set, get) => ({
      lendings: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      addLending: (input) => {
        const now = new Date().toISOString();
        const entry: LendingEntry = {
          id: createId(),
          personName: input.personName,
          amount: input.amount,
          type: input.type,
          settled: false,
          date: now,
          settledAt: null,
          note: input.note,
        };
        set((state) => ({
          lendings: [entry, ...state.lendings].slice(0, LIMITS.maxEntriesPerType),
        }));
        track({ name: 'lending_add', props: { type: input.type, amount: input.amount } });
      },
      settleLending: (id) => {
        const target = get().lendings.find((entry) => entry.id === id);
        if (!target || target.settled) return;
        const settledAt = new Date().toISOString();
        set((state) => ({
          lendings: state.lendings.map((entry) =>
            entry.id === id ? { ...entry, settled: true, settledAt } : entry,
          ),
        }));
        track({ name: 'settle', props: { type: target.type } });
      },
    }),
    {
      name: STORAGE_KEYS.lendings,
      storage: kvStorage,
      partialize: (state) => ({ lendings: state.lendings }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

/** Derived helpers — pure functions so screens and the notification layer share one definition. */

export function unsettledOfType(lendings: LendingEntry[], type: LendingType): LendingEntry[] {
  return lendings.filter((entry) => !entry.settled && entry.type === type);
}

export function settledEntries(lendings: LendingEntry[]): LendingEntry[] {
  return lendings.filter((entry) => entry.settled);
}

export function sumAmounts(entries: LendingEntry[]): number {
  return entries.reduce((total, entry) => total + entry.amount, 0);
}

/** Distinct friends you still owe — used for the reminder copy (US-07). */
export function distinctPeople(entries: LendingEntry[]): number {
  return new Set(entries.map((entry) => entry.personName.trim().toLowerCase())).size;
}
