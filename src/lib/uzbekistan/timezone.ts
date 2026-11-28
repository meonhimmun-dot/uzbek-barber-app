import { formatInTimeZone, fromZonedTime, toZonedTime } from "date-fns-tz";
import { enUS } from "date-fns/locale/en-US";
import { ru } from "date-fns/locale/ru";
import { uz } from "date-fns/locale/uz";
import type { Locale as DateFnsLocale } from "date-fns";

export const TASHKENT_TIMEZONE = "Asia/Tashkent";
export const TASHKENT_UTC_OFFSET = "UTC+5";

export type SupportedLocale = "uz" | "ru" | "en";

const DATE_FNS_LOCALES: Record<SupportedLocale, DateFnsLocale> = {
  uz,
  ru,
  en: enUS,
};

/**
 * Returns the current time represented in Asia/Tashkent timezone.
 */
export function nowInTashkent(): Date {
  return toZonedTime(new Date(), TASHKENT_TIMEZONE);
}

/**
 * Converts a UTC/system Date or ISO string to a Date representing wall-clock time in Asia/Tashkent.
 */
export function toTashkentTime(date: Date | string | number): Date {
  return toZonedTime(date, TASHKENT_TIMEZONE);
}

/**
 * Converts a wall-clock Date/string intended as Asia/Tashkent time into a UTC Date.
 */
export function fromTashkentTime(date: Date | string | number): Date {
  return fromZonedTime(date, TASHKENT_TIMEZONE);
}

/**
 * Formats any timestamp strictly in Asia/Tashkent (UTC+5), regardless of the user's device timezone.
 */
export function formatTashkentDate(
  date: Date | string | number,
  pattern = "d MMM yyyy, HH:mm",
  locale: SupportedLocale = "uz"
): string {
  return formatInTimeZone(date, TASHKENT_TIMEZONE, pattern, {
    locale: DATE_FNS_LOCALES[locale],
  });
}

/**
 * Formats a booking time slot as 24-hour HH:mm in Asia/Tashkent.
 */
export function formatTashkentTime(date: Date | string | number): string {
  return formatInTimeZone(date, TASHKENT_TIMEZONE, "HH:mm");
}

/**
 * Formats a short localized date + time in Asia/Tashkent.
 */
export function formatTashkentDateTime(
  date: Date | string | number,
  locale: SupportedLocale = "uz"
): string {
  return formatTashkentDate(date, "d MMMM, HH:mm", locale);
}
