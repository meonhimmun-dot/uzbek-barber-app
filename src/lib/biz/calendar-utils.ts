import { formatInTimeZone } from "date-fns-tz";
import {
  fromTashkentTime,
  TASHKENT_TIMEZONE,
} from "@/lib/uzbekistan/timezone";
import type { BookingRecord, Service } from "@/types/database";

export const GRID_START_HOUR = 8;
export const GRID_END_HOUR = 23;
export const SLOT_INTERVAL_MINUTES = 30;
export const SLOT_HEIGHT_PX = 56;

export const GRID_START_MINUTES = GRID_START_HOUR * 60; // 480 (08:00)
export const GRID_END_MINUTES = GRID_END_HOUR * 60; // 1380 (23:00)
export const TOTAL_GRID_MINUTES = GRID_END_MINUTES - GRID_START_MINUTES; // 900
export const PX_PER_MINUTE = SLOT_HEIGHT_PX / SLOT_INTERVAL_MINUTES;
export const TOTAL_GRID_HEIGHT_PX =
  (TOTAL_GRID_MINUTES / SLOT_INTERVAL_MINUTES) * SLOT_HEIGHT_PX; // 1680

export interface TimeSlotItem {
  label: string;
  minutes: number;
  isHour: boolean;
}

export const TIME_SLOTS: TimeSlotItem[] = Array.from(
  { length: TOTAL_GRID_MINUTES / SLOT_INTERVAL_MINUTES },
  (_, index) => {
    const minutes = GRID_START_MINUTES + index * SLOT_INTERVAL_MINUTES;
    return {
      label: minutesToHHmm(minutes),
      minutes,
      isHour: minutes % 60 === 0,
    };
  }
);

export const END_TIME_SLOTS: TimeSlotItem[] = Array.from(
  { length: TOTAL_GRID_MINUTES / SLOT_INTERVAL_MINUTES },
  (_, index) => {
    const minutes =
      GRID_START_MINUTES + (index + 1) * SLOT_INTERVAL_MINUTES;
    return {
      label: minutesToHHmm(minutes),
      minutes,
      isHour: minutes % 60 === 0,
    };
  }
);

export function minutesToHHmm(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, Math.round(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function hhmmToMinutes(timeStr: string | null | undefined): number {
  if (!timeStr) return 0;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getTodayTashkentDateStr(): string {
  return formatInTimeZone(new Date(), TASHKENT_TIMEZONE, "yyyy-MM-dd");
}

export function shiftDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTashkentDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

export function getTashkentDayBounds(dateStr: string): {
  startIso: string;
  endIso: string;
} {
  const nextDateStr = shiftDateStr(dateStr, 1);
  return {
    startIso: fromTashkentTime(`${dateStr}T00:00:00`).toISOString(),
    endIso: fromTashkentTime(`${nextDateStr}T00:00:00`).toISOString(),
  };
}

export function tashkentDateTimeToIso(
  dateStr: string,
  timeHHmm: string
): string {
  const normalized = timeHHmm.length === 5 ? `${timeHHmm}:00` : timeHHmm;
  return fromTashkentTime(`${dateStr}T${normalized}`).toISOString();
}

export function getTashkentMinutesFromIso(iso: string): number {
  const hhmm = formatInTimeZone(iso, TASHKENT_TIMEZONE, "HH:mm");
  return hhmmToMinutes(hhmm);
}

export function getTashkentDateStrFromIso(iso: string): string {
  return formatInTimeZone(iso, TASHKENT_TIMEZONE, "yyyy-MM-dd");
}

export function getDefaultStartTimeForDate(dateStr: string): string {
  const today = getTodayTashkentDateStr();
  if (dateStr !== today) {
    return "10:00";
  }
  const nowMinutes = getTashkentMinutesFromIso(new Date().toISOString());
  const roundedUp = Math.ceil(nowMinutes / 30) * 30;
  const clamped = Math.max(
    GRID_START_MINUTES,
    Math.min(GRID_END_MINUTES - 30, roundedUp)
  );
  return minutesToHHmm(clamped);
}

export function getBookingStartIso(booking: BookingRecord): string | null {
  return booking.start_time ?? booking.starts_at ?? null;
}

export function getBookingEndIso(booking: BookingRecord): string | null {
  return booking.end_time ?? booking.ends_at ?? null;
}

export function getBookingDurationMinutes(
  booking: BookingRecord,
  fallbackMinutes = 30
): number {
  const startIso = getBookingStartIso(booking);
  const endIso = getBookingEndIso(booking);
  if (!startIso || !endIso) return fallbackMinutes;
  const diff = Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000
  );
  return Number.isFinite(diff) && diff > 0 ? diff : fallbackMinutes;
}

export interface ResolvedBookingService {
  id: string;
  name_uz: string;
  name_ru: string;
  duration_minutes: number;
  price_uzs: number;
}

export function resolveBookingServices(
  booking: BookingRecord,
  servicesMap: Record<string, Service>
): ResolvedBookingService[] {
  const items: ResolvedBookingService[] = [];

  if (booking.booking_services && booking.booking_services.length > 0) {
    for (const bs of booking.booking_services) {
      const svc = bs.service ?? servicesMap[bs.service_id];
      if (svc) {
        items.push({
          id: svc.id,
          name_uz: svc.name_uz,
          name_ru: svc.name_ru,
          duration_minutes: bs.duration_minutes ?? svc.duration_minutes ?? 30,
          price_uzs: bs.price_uzs ?? svc.price_uzs ?? 0,
        });
      }
    }
  } else if (booking.service_id && servicesMap[booking.service_id]) {
    const svc = servicesMap[booking.service_id];
    items.push({
      id: svc.id,
      name_uz: svc.name_uz,
      name_ru: svc.name_ru,
      duration_minutes: svc.duration_minutes,
      price_uzs: svc.price_uzs,
    });
  }

  return items;
}

export interface SupabaseLikeError {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
}

export function isDoubleBookingError(
  error: SupabaseLikeError | null | undefined
): boolean {
  if (!error) return false;
  if (error.code === "23P01") return true;
  const haystack = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`.toLowerCase();
  return (
    haystack.includes("no_double_booking") ||
    haystack.includes("exclusion constraint") ||
    haystack.includes("23p01")
  );
}
