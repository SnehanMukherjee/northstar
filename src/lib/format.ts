/** Formatting helpers used across modules. Money is always integer cents. */

/** Format integer cents as currency, e.g. 1250 -> "$12.50". */
export function formatMoney(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(cents / 100);
}

/** Compact money for tight spaces, e.g. 1234567 -> "$12.3K". */
export function formatMoneyCompact(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(cents / 100);
}

/** Parse a user-entered dollar string to integer cents. "12.5" -> 1250. */
export function dollarsToCents(input: string | number): number {
  const n = typeof input === 'number' ? input : parseFloat(input);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function centsToDollars(cents: number): number {
  return cents / 100;
}

/** Clamp a number into a range. */
export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** 1250 grams etc. — generic compact number. */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
