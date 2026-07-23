import { LIMITS } from '@/constants/limits';
import { STRINGS } from '@/constants/strings';
import { parseAmountInput } from '@/lib/format';

export type AmountValidation =
  | { ok: true; amount: number }
  | { ok: false; error: string };

/** Shared amount rules for expense and lending entry (PRD §6.2: positive, ≤ ₹9,99,999). */
export function validateAmount(raw: string): AmountValidation {
  const amount = parseAmountInput(raw);
  if (amount === null) return { ok: false, error: STRINGS.validation.invalidAmount };
  if (amount > LIMITS.maxAmount) return { ok: false, error: STRINGS.validation.amountTooLarge };
  return { ok: true, amount };
}

/** Trim + cap an optional note; empty becomes null (PRD §6.2). */
export function normalizeNote(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, LIMITS.noteMaxLength) : null;
}
