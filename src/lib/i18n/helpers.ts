import type { Locale } from "@/lib/i18n/dictionaries";

/**
 * Resolves a localized string from an object with optional `uz`, `ru`, and `en` values.
 * When `en` is active and no English value exists, gracefully falls back to `uz`, then `ru`.
 */
export function getLocalizedValue(
  values: { uz?: string | null; ru?: string | null; en?: string | null },
  locale: Locale
): string {
  const direct = values[locale]?.trim();
  if (direct) return direct;

  if (locale === "en") {
    const uzFallback = values.uz?.trim();
    if (uzFallback) return uzFallback;
    return values.ru?.trim() ?? "";
  }

  return values.uz?.trim() || values.ru?.trim() || values.en?.trim() || "";
}

/**
 * Resolves a bilingual database column pair (e.g. `name_uz` / `name_ru`,
 * `description_uz` / `description_ru`) for the active locale.
 *
 * When `locale === 'en'` and no `${prefix}_en` column exists, gracefully falls back
 * to `${prefix}_uz` (and then `${prefix}_ru`) instead of rendering blank text.
 */
export function getLocalizedField<T extends Record<string, unknown>>(
  record: T,
  fieldPrefix: string,
  locale: Locale
): string {
  const readString = (key: string): string => {
    const value = record[key];
    return typeof value === "string" ? value.trim() : "";
  };

  const direct = readString(`${fieldPrefix}_${locale}`);
  if (direct) return direct;

  const uzFallback = readString(`${fieldPrefix}_uz`);
  if (uzFallback) return uzFallback;

  const ruFallback = readString(`${fieldPrefix}_ru`);
  if (ruFallback) return ruFallback;

  return "";
}
