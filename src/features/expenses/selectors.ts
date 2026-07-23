import { dayKey, isToday, lastNDays } from '@/lib/dates';
import type { Expense } from '@/types/models';

/** Pure derivations over the expenses list — one definition shared by all screens. */

export function sumExpenses(expenses: readonly Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

/** Store keeps entries newest-first, so the result is already sorted for US-02. */
export function filterToday(expenses: readonly Expense[]): Expense[] {
  return expenses.filter((expense) => isToday(expense.date));
}

/** This calendar week (last 7 days incl. today) vs the 7 days before — for the trend badge. */
export function weekTotals(expenses: readonly Expense[]): { thisWeek: number; prevWeek: number } {
  const days = lastNDays(14);
  const prevKeys = new Set(days.slice(0, 7).map((d) => d.key));
  const thisKeys = new Set(days.slice(7).map((d) => d.key));
  let thisWeek = 0;
  let prevWeek = 0;
  for (const expense of expenses) {
    const key = dayKey(new Date(expense.date));
    if (thisKeys.has(key)) thisWeek += expense.amount;
    else if (prevKeys.has(key)) prevWeek += expense.amount;
  }
  return { thisWeek, prevWeek };
}
