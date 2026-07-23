/**
 * INR formatting with Indian digit grouping (##,##,###).
 * Implemented manually rather than via Intl so output is identical on every
 * Hermes/OS version — amounts are the core content of this app.
 */

function groupIndian(intDigits: string): string {
  if (intDigits.length <= 3) return intDigits;
  const last3 = intDigits.slice(-3);
  const rest = intDigits.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}`;
}

/** "₹1,234.50" / "₹9,99,999" — decimals shown only when present. */
export function formatINR(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const rounded = Math.round(abs * 100) / 100;
  const hasFraction = !Number.isInteger(rounded);
  const [intPart, decPart] = rounded.toFixed(hasFraction ? 2 : 0).split('.');
  const grouped = groupIndian(intPart);
  return decPart ? `${sign}₹${grouped}.${decPart}` : `${sign}₹${grouped}`;
}

/** Compact INR for tight chart labels: ₹850, ₹12.5k, ₹2.5L. */
export function formatINRCompact(amount: number): string {
  if (amount >= 100_000) return `₹${trimZero(amount / 100_000)}L`;
  if (amount >= 1_000) return `₹${trimZero(amount / 1_000)}k`;
  return `₹${Math.round(amount)}`;
}

function trimZero(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}`;
}

/**
 * Parse the amount typed by the user. Returns null when not a usable positive
 * number (validation messaging is decided by the caller).
 */
export function parseAmountInput(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const value = Number.parseFloat(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}
