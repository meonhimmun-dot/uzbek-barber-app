/**
 * Formats an integer amount in Uzbek Som (UZS) with spaces as thousand separators
 * and no decimals.
 *
 * Examples:
 * - formatUZS(150000) -> "150 000 UZS"
 * - formatUZS(75000)  -> "75 000 UZS"
 * - formatUZS(0)      -> "0 UZS"
 */
export function formatUZS(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${digits} UZS`;
}
