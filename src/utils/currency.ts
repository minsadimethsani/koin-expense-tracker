import { LineItem } from '../types/expense';

/**
 * Formats integer cents to a 2-decimal string without currency symbol (e.g. 2850 -> "28.50").
 */
export function formatCents(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}${dollars}.${rem.toString().padStart(2, '0')}`;
}

/**
 * Formats integer cents as a USD currency string (e.g. 2850 -> "$28.50").
 */
export function formatCurrency(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  if (safe < 0) {
    return `-$${formatCents(Math.abs(safe))}`;
  }
  return `$${formatCents(safe)}`;
}

/**
 * Parses a user-entered decimal string into integer cents.
 * Returns null if the input is empty, non-numeric, or negative.
 */
export function parseCurrencyToCents(input: string): number | null {
  const trimmed = input.trim().replace(/[$,\s]/g, '');
  if (!trimmed) {
    return null;
  }
  if (!/^\d*(\.\d{0,2})?$/.test(trimmed) || trimmed === '.') {
    return null;
  }
  const [wholePart = '0', fracPart = ''] = trimmed.split('.');
  const whole = parseInt(wholePart || '0', 10);
  const frac = parseInt(fracPart.padEnd(2, '0'), 10);
  if (Number.isNaN(whole) || Number.isNaN(frac)) {
    return null;
  }
  const cents = whole * 100 + frac;
  return cents >= 0 ? cents : null;
}

/**
 * Sanitizes live keyboard input for a currency field (digits + at most one dot + max 2 decimals).
 */
export function sanitizePriceInput(text: string): string {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const dotIndex = cleaned.indexOf('.');
  if (dotIndex === -1) {
    return cleaned;
  }
  const integerPart = cleaned.slice(0, dotIndex);
  const decimalPart = cleaned.slice(dotIndex + 1).replace(/\./g, '').slice(0, 2);
  return `${integerPart}.${decimalPart}`;
}

/**
 * Sums line items using integer-cent addition.
 */
export function sumItemsCents(items: Pick<LineItem, 'priceCents'>[]): number {
  return items.reduce((acc, item) => acc + Math.round(item.priceCents || 0), 0);
}
