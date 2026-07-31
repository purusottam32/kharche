import { LIMITS } from '@/constants/limits';
import type { Expense, LendingEntry } from '@/types/models';

/**
 * Merge rules for the one-time cloud→device restore.
 *
 * Union by id rather than replacing local data outright: someone can use
 * Kharche free and offline for months, then subscribe, and a wholesale replace
 * would silently delete everything they logged before that moment. Every entry
 * already carries a UUID, so a union is both cheap and lossless.
 *
 * Ongoing sync stays device→cloud last-write-wins (see sync.ts) — this merge
 * only runs once per account per install.
 */

function byDateDesc(a: { date: string }, b: { date: string }): number {
  return b.date.localeCompare(a.date);
}

/** Expenses are immutable once created, so either copy of a shared id will do. */
export function mergeExpenses(local: Expense[], remote: Expense[]): Expense[] {
  const merged = new Map<string, Expense>();
  for (const entry of remote) merged.set(entry.id, entry);
  for (const entry of local) merged.set(entry.id, entry);
  return [...merged.values()].sort(byDateDesc).slice(0, LIMITS.maxEntriesPerType);
}

/** Settling is the only mutation a lending entry gets, so a settled copy wins. */
export function mergeLendings(local: LendingEntry[], remote: LendingEntry[]): LendingEntry[] {
  const merged = new Map<string, LendingEntry>();
  for (const entry of [...remote, ...local]) {
    const existing = merged.get(entry.id);
    if (!existing || (entry.settled && !existing.settled)) merged.set(entry.id, entry);
  }
  return [...merged.values()].sort(byDateDesc).slice(0, LIMITS.maxEntriesPerType);
}
