const UZ_COUNTRY_CODE = "998";
const UZ_LOCAL_DIGITS_LENGTH = 9;

/**
 * Extracts up to 9 local Uzbekistan digits (stripping leading 998 if present).
 */
export function extractUzLocalDigits(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith(UZ_COUNTRY_CODE)) {
    digits = digits.slice(UZ_COUNTRY_CODE.length);
  }
  return digits.slice(0, UZ_LOCAL_DIGITS_LENGTH);
}

/**
 * Formats an Uzbekistan phone number into `+998 XX XXX XX XX`.
 * Suitable for live input masking and display formatting.
 */
export function formatUzPhone(input: string): string {
  const local = extractUzLocalDigits(input);
  if (local.length === 0) {
    return "+998 ";
  }

  const p1 = local.slice(0, 2);
  const p2 = local.slice(2, 5);
  const p3 = local.slice(5, 7);
  const p4 = local.slice(7, 9);

  let formatted = `+${UZ_COUNTRY_CODE}`;
  if (p1) formatted += ` ${p1}`;
  if (p2) formatted += ` ${p2}`;
  if (p3) formatted += ` ${p3}`;
  if (p4) formatted += ` ${p4}`;
  return formatted;
}

/**
 * Normalizes an Uzbekistan phone input into E.164 format (`+998XXXXXXXXX`).
 * Returns an empty string if no local digits are present.
 */
export function normalizeUzPhone(input: string): string {
  const local = extractUzLocalDigits(input);
  if (local.length === 0) return "";
  return `+${UZ_COUNTRY_CODE}${local}`;
}

/**
 * Validates that the phone input contains a complete Uzbekistan mobile/landline number
 * (`+998` followed by exactly 9 digits).
 */
export function isValidUzPhone(input: string): boolean {
  return extractUzLocalDigits(input).length === UZ_LOCAL_DIGITS_LENGTH;
}
