"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  Scissors,
  Sparkles,
  User,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatUzPhone } from "@/lib/uzbekistan/phone";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";
import {
  getBookingDurationMinutes,
  getBookingEndIso,
  getBookingStartIso,
  resolveBookingServices,
} from "@/lib/biz/calendar-utils";
import {
  reportPhoneCompleted,
  reportPhoneStrike,
} from "@/lib/reputation/strikes-client";
import type {
  Barber,
  BookingRecord,
  BookingStatus,
  Service,
} from "@/types/database";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BookingDetailDrawerProps {
  booking: BookingRecord | null;
  barber?: Barber;
  servicesMap: Record<string, Service>;
  onClose: () => void;
  onStatusUpdated: (updated: BookingRecord, message: string) => void;
  onError: (message: string) => void;
}

function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "confirmed":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "pending":
      return "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300";
    case "completed":
      return "border-slate-400/40 bg-slate-500/15 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200";
    case "blocked":
      return "border-zinc-500/40 bg-zinc-500/20 text-zinc-800 dark:bg-zinc-500/25 dark:text-zinc-200";
    case "no_show":
      return "border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-300";
    case "cancelled":
      return "border-border bg-secondary text-muted-foreground";
    default:
      return "border-border bg-secondary text-foreground";
  }
}

export function BookingDetailDrawer({
  booking,
  barber,
  servicesMap,
  onClose,
  onStatusUpdated,
  onError,
}: BookingDetailDrawerProps) {
  const { locale, t } = useI18n();
  const [updatingTo, setUpdatingTo] = useState<BookingStatus | null>(null);

  useEffect(() => {
    if (!booking) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !updatingTo) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [booking, updatingTo, onClose]);

  if (!booking) return null;

  const isBlocked = booking.status === "blocked";
  const startIso = getBookingStartIso(booking);
  const endIso = getBookingEndIso(booking);
  const durationMinutes = getBookingDurationMinutes(booking, 30);
  const resolvedServices = resolveBookingServices(booking, servicesMap);
  const totalPriceUzs =
    booking.total_price_uzs ??
    booking.price_uzs ??
    resolvedServices.reduce((sum, s) => sum + s.price_uzs, 0);

  const statusLabel = (() => {
    switch (booking.status) {
      case "confirmed":
        return t.biz.statusConfirmed;
      case "pending":
        return t.biz.statusPending;
      case "completed":
        return t.biz.statusCompleted;
      case "cancelled":
        return t.biz.statusCancelled;
      case "no_show":
        return t.biz.statusNoShow;
      case "blocked":
        return t.biz.statusBlocked;
      default:
        return booking.status;
    }
  })();

  async function handleStatusChange(nextStatus: BookingStatus) {
    if (!booking || updatingTo) return;
    setUpdatingTo(nextStatus);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("bookings")
        .update({ status: nextStatus })
        .eq("id", booking.id);

      if (error) {
        onError(error.message || t.biz.calendarPage.updateError);
        return;
      }

      if (booking.customer_phone) {
        if (nextStatus === "no_show" && booking.status !== "no_show") {
          void reportPhoneStrike(booking.customer_phone);
        } else if (
          nextStatus === "completed" &&
          booking.status !== "completed"
        ) {
          void reportPhoneCompleted(booking.customer_phone);
        }
      }

      onStatusUpdated(
        { ...booking, status: nextStatus },
        t.biz.calendarPage.statusUpdated
      );
      if (nextStatus === "cancelled") {
        onClose();
      }
    } catch (err) {
      onError(
        err instanceof Error ? err.message : t.biz.calendarPage.updateError
      );
    } finally {
      setUpdatingTo(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !updatingTo) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">
                {isBlocked
                  ? t.biz.calendarPage.blockDrawerTitle
                  : t.biz.calendarPage.drawerTitle}
              </h2>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  getStatusBadgeStyle(booking.status)
                )}
              >
                {statusLabel}
              </span>
            </div>
            {startIso && (
              <p className="mt-1 text-xs text-muted-foreground">
                {formatTashkentDate(startIso, "EEEE, d MMMM yyyy", locale)}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={Boolean(updatingTo)}
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            aria-label={t.biz.common.cancel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Customer / Block Info */}
          <div className="rounded-xl border border-border/80 bg-secondary/30 p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {isBlocked
                ? t.biz.calendarPage.blockReasonLabel
                : t.biz.calendarPage.customerSection}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                {isBlocked ? (
                  <Ban className="h-5 w-5" />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-foreground">
                  {booking.customer_name?.trim() ||
                    (isBlocked
                      ? t.biz.calendarPage.blockedSlot
                      : t.biz.calendarPage.walkInClient)}
                </p>
                {!isBlocked && booking.customer_phone && (
                  <a
                    href={`tel:${booking.customer_phone}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {formatUzPhone(booking.customer_phone)}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Schedule & Barber */}
          <div className="rounded-xl border border-border/80 bg-secondary/30 p-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t.biz.calendarPage.appointmentSection}
            </p>

            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-primary" />
              <span className="font-semibold tabular-nums text-foreground">
                {startIso ? formatTashkentTime(startIso) : "--:--"}
                {endIso ? ` – ${formatTashkentTime(endIso)}` : ""}
              </span>
              <span className="text-xs text-muted-foreground">
                ({durationMinutes} {t.biz.servicesPage.minutesShort})
              </span>
            </div>

            {startIso && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  {formatTashkentDate(startIso, "d MMM yyyy", locale)} •
                  Asia/Tashkent
                </span>
              </div>
            )}

            {barber && (
              <div className="flex items-center gap-3 text-sm">
                <Scissors className="h-4 w-4 shrink-0 text-primary" />
                <span className="font-medium text-foreground">
                  {barber.name}
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.biz.barbersPage.levels[barber.level ?? "senior"]}
                </span>
              </div>
            )}
          </div>

          {/* Services & Price (non-blocked) */}
          {!isBlocked && (
            <div className="rounded-xl border border-border/80 bg-secondary/30 p-4">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t.biz.calendarPage.servicesSection}
              </p>

              {resolvedServices.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t.biz.calendarPage.noServicesListed}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {resolvedServices.map((svc, idx) => (
                    <div
                      key={`${svc.id}-${idx}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="truncate font-medium text-foreground">
                          {getLocalizedValue(
                            { uz: svc.name_uz, ru: svc.name_ru },
                            locale
                          )}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          ({svc.duration_minutes}{" "}
                          {t.biz.servicesPage.minutesShort})
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-foreground">
                        {formatUZS(svc.price_uzs)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm font-medium text-muted-foreground">
                  {t.biz.calendarPage.totalLabel}
                </span>
                <span className="text-lg font-bold tabular-nums text-primary">
                  {formatUZS(totalPriceUzs)}
                </span>
              </div>
            </div>
          )}

          {/* Status Actions */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t.biz.calendarPage.actionsTitle}
            </p>

            {isBlocked ? (
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                disabled={Boolean(updatingTo)}
                onClick={() => handleStatusChange("cancelled")}
              >
                {updatingTo === "cancelled" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {t.biz.calendarPage.actionUnblock}
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    Boolean(updatingTo) || booking.status === "confirmed"
                  }
                  onClick={() => handleStatusChange("confirmed")}
                  className={cn(
                    "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200",
                    booking.status === "confirmed" && "opacity-50"
                  )}
                >
                  {updatingTo === "confirmed" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {t.biz.calendarPage.actionConfirm}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    Boolean(updatingTo) || booking.status === "completed"
                  }
                  onClick={() => handleStatusChange("completed")}
                  className={cn(
                    "border-slate-400/40 bg-slate-500/15 text-slate-200 hover:bg-slate-500/25 hover:text-white",
                    booking.status === "completed" && "opacity-50"
                  )}
                >
                  {updatingTo === "completed" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {t.biz.calendarPage.actionComplete}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    Boolean(updatingTo) || booking.status === "no_show"
                  }
                  onClick={() => handleStatusChange("no_show")}
                  className={cn(
                    "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200",
                    booking.status === "no_show" && "opacity-50"
                  )}
                >
                  {updatingTo === "no_show" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserX className="h-4 w-4" />
                  )}
                  {t.biz.calendarPage.actionNoShow}
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={
                    Boolean(updatingTo) || booking.status === "cancelled"
                  }
                  onClick={() => handleStatusChange("cancelled")}
                >
                  {updatingTo === "cancelled" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {t.biz.calendarPage.actionCancel}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
