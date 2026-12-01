"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, Clock, Plus, User } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatTashkentTime } from "@/lib/uzbekistan/timezone";
import {
  getBookingDurationMinutes,
  getBookingEndIso,
  getBookingStartIso,
  getTashkentDateStrFromIso,
  getTashkentDayOfWeek,
  getTashkentMinutesFromIso,
  getTodayTashkentDateStr,
  GRID_END_MINUTES,
  GRID_START_MINUTES,
  hhmmToMinutes,
  PX_PER_MINUTE,
  resolveBookingServices,
  SLOT_HEIGHT_PX,
  TIME_SLOTS,
  TOTAL_GRID_HEIGHT_PX,
} from "@/lib/biz/calendar-utils";
import type {
  Barber,
  BarberWorkingHour,
  BookingRecord,
  Service,
} from "@/types/database";
import { cn } from "@/lib/utils";

interface CalendarGridProps {
  selectedDate: string;
  barbers: Barber[];
  workingHoursByBarber: Record<string, BarberWorkingHour[]>;
  bookings: BookingRecord[];
  servicesMap: Record<string, Service>;
  onSelectEmptySlot: (barberId: string, startTimeHHmm: string) => void;
  onSelectBooking: (booking: BookingRecord) => void;
}

function getStatusBlockClasses(status: string): {
  container: string;
  accent: string;
  badge: string;
} {
  switch (status) {
    case "confirmed":
      return {
        container:
          "border-emerald-500/50 bg-emerald-500/15 text-emerald-950 hover:bg-emerald-500/25 hover:border-emerald-500/75 dark:bg-emerald-500/18 dark:text-emerald-50 dark:hover:bg-emerald-500/26 dark:hover:border-emerald-400/75",
        accent: "bg-emerald-500 dark:bg-emerald-400",
        badge: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200",
      };
    case "pending":
      return {
        container:
          "border-amber-500/50 bg-amber-500/15 text-amber-950 hover:bg-amber-500/25 hover:border-amber-500/75 dark:bg-amber-500/18 dark:text-amber-50 dark:hover:bg-amber-500/26 dark:hover:border-amber-400/75",
        accent: "bg-amber-500 dark:bg-amber-400",
        badge: "bg-amber-500/20 text-amber-800 dark:text-amber-200",
      };
    case "completed":
      return {
        container:
          "border-slate-400/50 bg-slate-500/15 text-slate-900 hover:bg-slate-500/25 hover:border-slate-500/60 dark:bg-slate-500/20 dark:text-slate-100 dark:hover:bg-slate-500/30 dark:hover:border-slate-300/60",
        accent: "bg-slate-500 dark:bg-slate-400",
        badge: "bg-slate-500/20 text-slate-800 dark:text-slate-200",
      };
    case "blocked":
      return {
        container:
          "border-zinc-500/50 bg-striped-blocked text-zinc-900 hover:border-zinc-500/80 dark:text-zinc-200 dark:hover:border-zinc-400/70",
        accent: "bg-zinc-500 dark:bg-zinc-400",
        badge: "bg-zinc-500/25 text-zinc-800 dark:text-zinc-200",
      };
    case "no_show":
      return {
        container:
          "border-rose-500/45 bg-rose-500/15 text-rose-950 hover:bg-rose-500/24 hover:border-rose-500/70 dark:text-rose-100 dark:hover:border-rose-400/70",
        accent: "bg-rose-500 dark:bg-rose-400",
        badge: "bg-rose-500/20 text-rose-800 dark:text-rose-200",
      };
    default:
      return {
        container:
          "border-border bg-secondary/70 text-foreground hover:bg-secondary",
        accent: "bg-primary",
        badge: "bg-secondary text-muted-foreground",
      };
  }
}

export function CalendarGrid({
  selectedDate,
  barbers,
  workingHoursByBarber,
  bookings,
  servicesMap,
  onSelectEmptySlot,
  onSelectBooking,
}: CalendarGridProps) {
  const { locale, t } = useI18n();
  const [nowMinutes, setNowMinutes] = useState<number | null>(null);

  const isToday = selectedDate === getTodayTashkentDateStr();
  const dayOfWeek = useMemo(
    () => getTashkentDayOfWeek(selectedDate),
    [selectedDate]
  );

  // Live current-time indicator in Asia/Tashkent
  useEffect(() => {
    if (!isToday) {
      setNowMinutes(null);
      return;
    }

    const updateNow = () => {
      setNowMinutes(getTashkentMinutesFromIso(new Date().toISOString()));
    };

    updateNow();
    const timer = window.setInterval(updateNow, 60_000);
    return () => window.clearInterval(timer);
  }, [isToday]);

  // Group active (non-cancelled) bookings by barber_id
  const bookingsByBarber = useMemo(() => {
    const map: Record<string, BookingRecord[]> = {};
    for (const barber of barbers) {
      map[barber.id] = [];
    }
    for (const booking of bookings) {
      if (booking.status === "cancelled") continue;
      if (!booking.barber_id || !map[booking.barber_id]) continue;
      map[booking.barber_id].push(booking);
    }
    return map;
  }, [barbers, bookings]);

  const showNowLine =
    isToday &&
    nowMinutes !== null &&
    nowMinutes >= GRID_START_MINUTES &&
    nowMinutes <= GRID_END_MINUTES;

  const nowLineTopPx = showNowLine
    ? (nowMinutes! - GRID_START_MINUTES) * PX_PER_MINUTE
    : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
      <div className="relative max-h-[calc(100vh-230px)] min-h-[520px] overflow-auto">
        <div
          className="flex min-w-max flex-col"
          style={{
            minWidth: `${76 + barbers.length * 196}px`,
          }}
        >
          {/* Sticky Barber Header Row */}
          <div className="sticky top-0 z-30 flex border-b border-border bg-card/95 backdrop-blur-md">
            {/* Top-left corner cell (sticky both top & left) */}
            <div className="sticky left-0 z-40 flex w-[76px] shrink-0 flex-col items-center justify-center border-r border-border bg-card px-2 py-3">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                UTC+5
              </span>
            </div>

            {/* Barber column headers */}
            <div className="flex flex-1">
              {barbers.map((barber) => {
                const dayHours = (workingHoursByBarber[barber.id] ?? []).find(
                  (h) => h.day_of_week === dayOfWeek
                );
                const isDayOff = dayHours?.is_day_off ?? false;
                const count = (bookingsByBarber[barber.id] ?? []).filter(
                  (b) => b.status !== "blocked"
                ).length;
                const initials = barber.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join("");

                return (
                  <div
                    key={barber.id}
                    className="flex min-w-[196px] flex-1 items-center gap-2.5 border-r border-border/80 px-3 py-3 last:border-r-0"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/15 text-xs font-bold text-primary">
                      {initials || <User className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {barber.name}
                        </p>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        {isDayOff ? (
                          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {t.biz.calendarPage.dayOff}
                          </span>
                        ) : (
                          <span>
                            {count} {t.biz.calendarPage.appointmentsCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grid Body */}
          <div className="relative flex">
            {/* Sticky Left Time Axis Column */}
            <div
              className="sticky left-0 z-20 w-[76px] shrink-0 border-r border-border bg-card/95 backdrop-blur-xs"
              style={{ height: `${TOTAL_GRID_HEIGHT_PX}px` }}
            >
              {TIME_SLOTS.map((slot) => (
                <div
                  key={slot.label}
                  className={cn(
                    "relative flex items-start justify-end pr-2.5 pt-1 text-right",
                    slot.isHour
                      ? "border-t border-border/80"
                      : "border-t border-border/30"
                  )}
                  style={{ height: `${SLOT_HEIGHT_PX}px` }}
                >
                  <span
                    className={cn(
                      "tabular-nums leading-none",
                      slot.isHour
                        ? "text-xs font-semibold text-foreground/90"
                        : "text-[10px] font-medium text-muted-foreground/70"
                    )}
                  >
                    {slot.label}
                  </span>
                </div>
              ))}

              {/* Bottom 23:00 closing label */}
              <span className="pointer-events-none absolute right-2.5 bottom-1 text-[10px] font-semibold tabular-nums text-muted-foreground/70">
                23:00
              </span>
            </div>

            {/* Barber Columns */}
            <div className="relative flex flex-1">
              {barbers.map((barber) => {
                const dayHours = (workingHoursByBarber[barber.id] ?? []).find(
                  (h) => h.day_of_week === dayOfWeek
                );
                const isDayOff = dayHours?.is_day_off ?? false;
                const workStartMin = dayHours
                  ? hhmmToMinutes(dayHours.start_time)
                  : GRID_START_MINUTES;
                const workEndMin = dayHours
                  ? hhmmToMinutes(dayHours.end_time)
                  : GRID_END_MINUTES;

                const barberBookings = bookingsByBarber[barber.id] ?? [];

                return (
                  <div
                    key={barber.id}
                    className="relative min-w-[196px] flex-1 border-r border-border/80 last:border-r-0"
                    style={{ height: `${TOTAL_GRID_HEIGHT_PX}px` }}
                  >
                    {/* Clickable 30-min Slot Cells */}
                    {TIME_SLOTS.map((slot) => {
                      const isOffHours =
                        isDayOff ||
                        (dayHours != null &&
                          (slot.minutes < workStartMin ||
                            slot.minutes >= workEndMin));

                      return (
                        <button
                          key={slot.label}
                          type="button"
                          onClick={() =>
                            onSelectEmptySlot(barber.id, slot.label)
                          }
                          title={`${barber.name} • ${slot.label} — ${t.biz.calendarPage.clickToBook}`}
                          className={cn(
                            "group relative block w-full text-left transition-colors cursor-pointer focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60",
                            slot.isHour
                              ? "border-t border-border/80"
                              : "border-t border-dashed border-border/40",
                            isOffHours
                              ? "bg-background/55 hover:bg-primary/10"
                              : "bg-transparent hover:bg-primary/10"
                          )}
                          style={{ height: `${SLOT_HEIGHT_PX}px` }}
                        >
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-card/95 px-2 py-0.5 text-[11px] font-medium text-primary shadow-xs">
                              <Plus className="h-3 w-3" />
                              {slot.label}
                            </span>
                          </span>
                        </button>
                      );
                    })}

                    {/* Positioned Booking Blocks */}
                    {barberBookings.map((booking) => {
                      const startIso = getBookingStartIso(booking);
                      if (!startIso) return null;

                      const endIso = getBookingEndIso(booking);
                      const startDateStr = getTashkentDateStrFromIso(startIso);
                      let startMinutes =
                        startDateStr < selectedDate
                          ? GRID_START_MINUTES
                          : getTashkentMinutesFromIso(startIso);

                      const durationMin = getBookingDurationMinutes(
                        booking,
                        30
                      );
                      let endMinutes = endIso
                        ? getTashkentDateStrFromIso(endIso) > selectedDate
                          ? GRID_END_MINUTES
                          : getTashkentMinutesFromIso(endIso)
                        : startMinutes + durationMin;

                      // Clamp to visible 08:00 - 23:00 grid window
                      startMinutes = Math.max(GRID_START_MINUTES, startMinutes);
                      endMinutes = Math.min(GRID_END_MINUTES, endMinutes);
                      if (endMinutes <= startMinutes) {
                        endMinutes = Math.min(
                          GRID_END_MINUTES,
                          startMinutes + 30
                        );
                      }

                      const topPx =
                        (startMinutes - GRID_START_MINUTES) * PX_PER_MINUTE + 1;
                      const heightPx = Math.max(
                        (endMinutes - startMinutes) * PX_PER_MINUTE - 2,
                        28
                      );
                      const isCompact = heightPx < 54;
                      const isBlocked = booking.status === "blocked";
                      const styles = getStatusBlockClasses(booking.status);

                      const resolvedServices = resolveBookingServices(
                        booking,
                        servicesMap
                      );
                      const serviceSummary = resolvedServices
                        .map((s) =>
                          getLocalizedValue(
                            { uz: s.name_uz, ru: s.name_ru },
                            locale
                          )
                        )
                        .join(", ");

                      const priceUzs =
                        booking.total_price_uzs ??
                        booking.price_uzs ??
                        resolvedServices.reduce(
                          (sum, s) => sum + s.price_uzs,
                          0
                        );

                      const startLabel = formatTashkentTime(startIso);
                      const endLabel = endIso
                        ? formatTashkentTime(endIso)
                        : "";

                      return (
                        <button
                          key={booking.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectBooking(booking);
                          }}
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                          }}
                          className={cn(
                            "absolute inset-x-1.5 z-10 flex flex-col overflow-hidden rounded-lg border pl-2.5 pr-2 py-1.5 text-left shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                            styles.container
                          )}
                        >
                          {/* Left status accent bar */}
                          <span
                            className={cn(
                              "absolute inset-y-0 left-0 w-1",
                              styles.accent
                            )}
                          />

                          <div className="flex items-center justify-between gap-1.5">
                            <span className="flex min-w-0 items-center gap-1 truncate text-xs font-semibold leading-tight">
                              {isBlocked && (
                                <Ban className="h-3 w-3 shrink-0 opacity-80" />
                              )}
                              <span className="truncate">
                                {booking.customer_name?.trim() ||
                                  (isBlocked
                                    ? t.biz.calendarPage.blockedSlot
                                    : t.biz.calendarPage.walkInClient)}
                              </span>
                            </span>
                            <span className="shrink-0 text-[10px] font-semibold tabular-nums opacity-85">
                              {startLabel}
                              {!isCompact && endLabel ? `–${endLabel}` : ""}
                            </span>
                          </div>

                          {!isCompact && !isBlocked && (
                            <div className="mt-1 flex items-center justify-between gap-1.5 text-[11px] opacity-85">
                              <span className="truncate">
                                {serviceSummary || "—"}
                              </span>
                              {priceUzs > 0 && (
                                <span className="shrink-0 font-semibold tabular-nums">
                                  {formatUZS(priceUzs)}
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              {/* Current Time Indicator Line */}
              {showNowLine && (
                <div
                  className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                  style={{ top: `${nowLineTopPx}px` }}
                >
                  <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-primary shadow-sm ring-2 ring-background" />
                  <div className="h-[2px] flex-1 bg-primary/85 shadow-xs" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
