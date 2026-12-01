"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Ban,
  CalendarPlus,
  Check,
  Clock,
  Loader2,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  isValidInternationalPhone,
  normalizeInternationalPhone,
} from "@/lib/uzbekistan/phone";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import {
  END_TIME_SLOTS,
  getTashkentDayOfWeek,
  GRID_END_MINUTES,
  hhmmToMinutes,
  isDoubleBookingError,
  minutesToHHmm,
  tashkentDateTimeToIso,
  TIME_SLOTS,
} from "@/lib/biz/calendar-utils";
import type { Barber, Service } from "@/types/database";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type ModalTab = "customer" | "block";

const BLOCK_DURATION_PRESETS = [30, 60, 90, 120] as const;

interface QuickBookingModalProps {
  open: boolean;
  onClose: () => void;
  shopId: string;
  selectedDate: string;
  initialBarberId: string;
  initialStartTime: string;
  barbers: Barber[];
  services: Service[];
  onSuccess: (message: string) => void;
  onConflictError: (message: string) => void;
}

export function QuickBookingModal({
  open,
  onClose,
  shopId,
  selectedDate,
  initialBarberId,
  initialStartTime,
  barbers,
  services,
  onSuccess,
  onConflictError,
}: QuickBookingModalProps) {
  const { locale, t } = useI18n();

  const [activeTab, setActiveTab] = useState<ModalTab>("customer");
  const [barberId, setBarberId] = useState(initialBarberId);
  const [startTime, setStartTime] = useState(initialStartTime);

  // Customer booking state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+998 ");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [initialStatus, setInitialStatus] = useState<"confirmed" | "pending">(
    "confirmed"
  );

  // Block time state
  const [blockEndTime, setBlockEndTime] = useState("10:30");
  const [blockReason, setBlockReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Reset modal form whenever opened
  useEffect(() => {
    if (!open) return;
    setActiveTab("customer");
    setBarberId(initialBarberId || barbers[0]?.id || "");
    const safeStart = initialStartTime || "10:00";
    setStartTime(safeStart);
    setCustomerName("");
    setCustomerPhone("+998 ");
    setSelectedServiceIds([]);
    setInitialStatus("confirmed");
    const defaultEndMin = Math.min(
      GRID_END_MINUTES,
      hhmmToMinutes(safeStart) + 60
    );
    setBlockEndTime(minutesToHHmm(defaultEndMin));
    setBlockReason("");
    setFormError(null);
  }, [open, initialBarberId, initialStartTime, barbers]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  const activeServices = useMemo(
    () => services.filter((s) => s.is_active !== false),
    [services]
  );

  const selectedServices = useMemo(() => {
    const idSet = new Set(selectedServiceIds);
    return activeServices.filter((s) => idSet.has(s.id));
  }, [activeServices, selectedServiceIds]);

  const totalDurationMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + (s.duration_minutes || 30), 0),
    [selectedServices]
  );

  const totalPriceUzs = useMemo(
    () => selectedServices.reduce((sum, s) => sum + (s.price_uzs || 0), 0),
    [selectedServices]
  );

  const calculatedEndTimeHHmm = useMemo(() => {
    const startMin = hhmmToMinutes(startTime);
    const dur = totalDurationMinutes > 0 ? totalDurationMinutes : 30;
    return minutesToHHmm(Math.min(24 * 60, startMin + dur));
  }, [startTime, totalDurationMinutes]);

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === barberId) ?? null,
    [barbers, barberId]
  );

  const selectedDayOfWeek = useMemo(
    () => getTashkentDayOfWeek(selectedDate),
    [selectedDate]
  );

  const isSelectedBarberOff = useMemo(() => {
    if (!selectedBarber || !Array.isArray(selectedBarber.days_off)) return false;
    return selectedBarber.days_off.includes(selectedDayOfWeek);
  }, [selectedBarber, selectedDayOfWeek]);

  const barberBreakRange = useMemo(() => {
    if (!selectedBarber?.break_start || !selectedBarber?.break_end) return null;
    const start = hhmmToMinutes(selectedBarber.break_start);
    const end = hhmmToMinutes(selectedBarber.break_end);
    return end > start ? { start, end } : null;
  }, [selectedBarber]);

  const isSelectedSlotInBreak = useMemo(() => {
    if (!barberBreakRange || activeTab !== "customer") return false;
    const slotStart = hhmmToMinutes(startTime);
    const dur = totalDurationMinutes > 0 ? totalDurationMinutes : 30;
    const slotEnd = slotStart + dur;
    return slotStart < barberBreakRange.end && slotEnd > barberBreakRange.start;
  }, [barberBreakRange, activeTab, startTime, totalDurationMinutes]);

  const validBlockEndSlots = useMemo(() => {
    const startMin = hhmmToMinutes(startTime);
    return END_TIME_SLOTS.filter((slot) => slot.minutes > startMin);
  }, [startTime]);

  // Keep blockEndTime strictly after startTime
  useEffect(() => {
    const startMin = hhmmToMinutes(startTime);
    const endMin = hhmmToMinutes(blockEndTime);
    if (endMin <= startMin) {
      const nextEnd = Math.min(GRID_END_MINUTES, startMin + 30);
      setBlockEndTime(minutesToHHmm(nextEnd));
    }
  }, [startTime, blockEndTime]);

  if (!open) return null;

  const formattedDate = formatTashkentDate(
    tashkentDateTimeToIso(selectedDate, "12:00"),
    "EEE, d MMM yyyy",
    locale
  );

  function toggleService(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  }

  function applyBlockDuration(minutes: number) {
    const startMin = hhmmToMinutes(startTime);
    const nextEnd = Math.min(GRID_END_MINUTES, startMin + minutes);
    setBlockEndTime(minutesToHHmm(nextEnd));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!barberId) {
      setFormError(t.biz.calendarPage.barberRequired);
      return;
    }

    const startIso = tashkentDateTimeToIso(selectedDate, startTime);
    const startMs = new Date(startIso).getTime();

    if (activeTab === "customer") {
      if (!customerName.trim()) {
        setFormError(t.biz.calendarPage.customerNameRequired);
        return;
      }
      if (!isValidInternationalPhone(customerPhone)) {
        setFormError(t.biz.calendarPage.phoneInvalid);
        return;
      }
      if (selectedServices.length === 0) {
        setFormError(t.biz.calendarPage.servicesRequired);
        return;
      }

      const endIso = new Date(
        startMs + totalDurationMinutes * 60_000
      ).toISOString();

      setSubmitting(true);
      try {
        const supabase = createClient();
        const { data: createdBooking, error: insertError } = await supabase
          .from("bookings")
          .insert({
            barbershop_id: shopId,
            barber_id: barberId,
            customer_name: customerName.trim(),
            customer_phone: normalizeInternationalPhone(customerPhone),
            start_time: startIso,
            end_time: endIso,
            total_price_uzs: totalPriceUzs,
            status: initialStatus,
          })
          .select("*")
          .single();

        if (insertError) {
          if (isDoubleBookingError(insertError)) {
            setFormError(t.biz.calendarPage.overlapError);
            onConflictError(t.biz.calendarPage.overlapError);
          } else {
            setFormError(insertError.message || t.biz.common.genericError);
          }
          return;
        }

        if (createdBooking?.id && selectedServices.length > 0) {
          const fullRows = selectedServices.map((svc) => ({
            booking_id: createdBooking.id as string,
            service_id: svc.id,
            price_uzs: svc.price_uzs,
            duration_minutes: svc.duration_minutes,
          }));

          const { error: bsError } = await supabase
            .from("booking_services")
            .insert(fullRows);

          // Graceful fallback if booking_services has a narrower column set
          if (bsError) {
            const msg = `${bsError.message ?? ""} ${bsError.details ?? ""}`.toLowerCase();
            if (msg.includes("duration_minutes") || msg.includes("column")) {
              const priceRows = selectedServices.map((svc) => ({
                booking_id: createdBooking.id as string,
                service_id: svc.id,
                price_uzs: svc.price_uzs,
              }));
              const { error: retryErr } = await supabase
                .from("booking_services")
                .insert(priceRows);
              if (retryErr) {
                const minimalRows = selectedServices.map((svc) => ({
                  booking_id: createdBooking.id as string,
                  service_id: svc.id,
                }));
                await supabase.from("booking_services").insert(minimalRows);
              }
            }
          }
        }

        onSuccess(t.biz.calendarPage.bookingCreated);
        onClose();
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : t.biz.common.genericError
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Block Time tab
    const startMin = hhmmToMinutes(startTime);
    const endMin = hhmmToMinutes(blockEndTime);
    if (endMin <= startMin) {
      setFormError(t.biz.calendarPage.endTimeInvalid);
      return;
    }

    const endIso = tashkentDateTimeToIso(selectedDate, blockEndTime);

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: blockError } = await supabase.from("bookings").insert({
        barbershop_id: shopId,
        barber_id: barberId,
        customer_name: blockReason.trim() || t.biz.calendarPage.blockedSlot,
        customer_phone: null,
        start_time: startIso,
        end_time: endIso,
        total_price_uzs: 0,
        status: "blocked",
      });

      if (blockError) {
        if (isDoubleBookingError(blockError)) {
          setFormError(t.biz.calendarPage.overlapError);
          onConflictError(t.biz.calendarPage.overlapError);
        } else {
          setFormError(blockError.message || t.biz.common.genericError);
        }
        return;
      }

      onSuccess(t.biz.calendarPage.timeBlocked);
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : t.biz.common.genericError
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/25">
              <CalendarPlus className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold leading-tight">
                {t.biz.calendarPage.modalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formattedDate} • Asia/Tashkent
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            aria-label={t.biz.common.cancel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="border-b border-border bg-secondary/30 px-5 py-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-background/80 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab("customer");
                setFormError(null);
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
                activeTab === "customer"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <UserPlus className="h-4 w-4" />
              {t.biz.calendarPage.tabCustomer}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("block");
                setFormError(null);
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
                activeTab === "block"
                  ? "bg-zinc-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Ban className="h-4 w-4" />
              {t.biz.calendarPage.tabBlock}
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {formError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {activeTab === "customer" &&
              (isSelectedBarberOff || isSelectedSlotInBreak) && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    {isSelectedBarberOff
                      ? t.biz.calendarPage.barberOffWarning
                      : t.biz.calendarPage.barberBreakWarning}
                  </span>
                </div>
              )}

            {/* Shared Barber & Start Time Row */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="modal-barber">
                  {t.biz.calendarPage.barberLabel} *
                </Label>
                <select
                  id="modal-barber"
                  value={barberId}
                  onChange={(e) => setBarberId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/40"
                >
                  {barbers.map((barber) => (
                    <option
                      key={barber.id}
                      value={barber.id}
                      className="bg-card text-foreground"
                    >
                      {barber.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="modal-start-time">
                  {t.biz.calendarPage.startTimeLabel} *
                </Label>
                <select
                  id="modal-start-time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm tabular-nums text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/40"
                >
                  {TIME_SLOTS.map((slot) => {
                    const isBreakSlot =
                      activeTab === "customer" &&
                      barberBreakRange !== null &&
                      slot.minutes < barberBreakRange.end &&
                      slot.minutes + 30 > barberBreakRange.start;
                    return (
                      <option
                        key={slot.label}
                        value={slot.label}
                        disabled={isBreakSlot}
                        className="bg-card text-foreground"
                      >
                        {slot.label}
                        {isBreakSlot
                          ? ` (${t.biz.barbersPage.breakBadgePrefix.replace(/:$/, "")})`
                          : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {activeTab === "customer" ? (
              <>
                {/* Customer Name & Phone */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="booking-customer-name">
                      {t.biz.calendarPage.customerNameLabel} *
                    </Label>
                    <Input
                      id="booking-customer-name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.biz.calendarPage.customerNamePlaceholder}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="booking-customer-phone">
                      {t.biz.calendarPage.customerPhoneLabel} *
                    </Label>
                    <PhoneInput
                      id="booking-customer-phone"
                      required
                      value={customerPhone}
                      onValueChange={setCustomerPhone}
                    />
                  </div>
                </div>

                {/* Multi-select Services */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label>{t.biz.calendarPage.servicesLabel} *</Label>
                    <span className="text-xs text-muted-foreground">
                      {t.biz.calendarPage.selectServicesHint}
                    </span>
                  </div>

                  {activeServices.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-secondary/20 p-4 text-center text-xs text-muted-foreground">
                      {t.biz.calendarPage.noServicesHint}
                    </div>
                  ) : (
                    <div className="grid max-h-52 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {activeServices.map((svc) => {
                        const selected = selectedServiceIds.includes(svc.id);
                        const svcName = getLocalizedValue(
                          { uz: svc.name_uz, ru: svc.name_ru },
                          locale
                        );

                        return (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => toggleService(svc.id)}
                            className={cn(
                              "flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer",
                              selected
                                ? "border-primary bg-primary/15 ring-1 ring-primary/40"
                                : "border-border/80 bg-secondary/30 hover:border-border hover:bg-secondary/50"
                            )}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-foreground">
                                {svcName}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {svc.duration_minutes}{" "}
                                  {t.biz.servicesPage.minutesShort}
                                </span>
                                <span className="font-semibold text-primary">
                                  {formatUZS(svc.price_uzs)}
                                </span>
                              </div>
                            </div>
                            <span
                              className={cn(
                                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                selected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background"
                              )}
                            >
                              {selected && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Initial Status Selector */}
                <div className="space-y-2">
                  <Label>{t.biz.calendarPage.initialStatusLabel}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setInitialStatus("confirmed")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                        initialStatus === "confirmed"
                          ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-200"
                          : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      {t.biz.statusConfirmed}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInitialStatus("pending")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                        initialStatus === "pending"
                          ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                          : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      {t.biz.statusPending}
                    </button>
                  </div>
                </div>

                {/* Auto-calculated Summary */}
                <div className="rounded-xl border border-primary/25 bg-primary/8 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      {startTime} – {calculatedEndTimeHHmm}
                    </span>
                    <span>
                      {t.biz.calendarPage.totalDuration}:{" "}
                      <strong className="text-foreground">
                        {totalDurationMinutes} {t.biz.servicesPage.minutesShort}
                      </strong>
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-primary/15 pt-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t.biz.calendarPage.totalPrice}
                    </span>
                    <span className="text-base font-bold text-primary">
                      {formatUZS(totalPriceUzs)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Block Time Duration & End Time */}
                <div className="space-y-3">
                  <Label>{t.biz.calendarPage.durationLabel}</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {BLOCK_DURATION_PRESETS.map((mins) => {
                      const active =
                        hhmmToMinutes(blockEndTime) - hhmmToMinutes(startTime) ===
                        mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => applyBlockDuration(mins)}
                          className={cn(
                            "h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer",
                            active
                              ? "border-primary bg-primary/15 text-primary"
                              : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {mins} {t.biz.servicesPage.minutesShort}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="block-end-time">
                      {t.biz.calendarPage.endTimeLabel} *
                    </Label>
                    <select
                      id="block-end-time"
                      value={blockEndTime}
                      onChange={(e) => setBlockEndTime(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-input bg-secondary/40 px-3 py-2 text-sm tabular-nums text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/40"
                    >
                      {validBlockEndSlots.map((slot) => (
                        <option
                          key={slot.label}
                          value={slot.label}
                          className="bg-card text-foreground"
                        >
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Block Reason & Quick Chips */}
                <div className="space-y-2">
                  <Label htmlFor="block-reason">
                    {t.biz.calendarPage.blockReasonLabel}
                  </Label>
                  <Input
                    id="block-reason"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder={t.biz.calendarPage.blockReasonPlaceholder}
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(
                      [
                        t.biz.calendarPage.quickReasons.lunch,
                        t.biz.calendarPage.quickReasons.errand,
                        t.biz.calendarPage.quickReasons.break,
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setBlockReason(preset)}
                        className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="space-y-3 border-t border-border bg-card px-5 py-4">
            {activeTab === "customer" && (
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {t.legal.bookingConsentPrefix}{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  {t.legal.privacyLinkLabel}
                </Link>
                .
              </p>
            )}
            <div className="flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={onClose}
              >
                {t.biz.common.cancel}
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                variant={activeTab === "block" ? "secondary" : "default"}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.biz.calendarPage.creating}
                  </>
                ) : activeTab === "block" ? (
                  <>
                    <Ban className="h-4 w-4" />
                    {t.biz.calendarPage.blockTimeBtn}
                  </>
                ) : (
                  t.biz.calendarPage.createBookingBtn
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
