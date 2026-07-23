import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LIMITS } from '@/constants/limits';
import { track } from '@/lib/analytics';
import { createId } from '@/lib/id';
import { kvStorage, STORAGE_KEYS } from '@/lib/storage';
import type { CategoryId, Expense } from '@/types/models';

export interface AddExpenseInput {
  amount: number;
  category: CategoryId;
  note: string | null;
}

interface ExpensesState {
  /** Newest first. Capped at LIMITS.maxEntriesPerType (PRD §8.1). */
  expenses: Expense[];
  hydrated: boolean;
  addExpense: (input: AddExpenseInput) => void;
  setHydrated: () => void;
}

export const useExpensesStore = create<ExpensesState>()(
  persist(
    (set) => ({
      expenses: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      addExpense: (input) => {
        const now = new Date().toISOString();
        const expense: Expense = {
          id: createId(),
          amount: input.amount,
          category: input.category,
          note: input.note,
          date: now,
          createdAt: now,
        };
        set((state) => ({
          expenses: [expense, ...state.expenses].slice(0, LIMITS.maxEntriesPerType),
        }));
        track({ name: 'expense_add', props: { category: input.category, amount: input.amount } });
      },
    }),
    {
      name: STORAGE_KEYS.expenses,
      storage: kvStorage,
      partialize: (state) => ({ expenses: state.expenses }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
