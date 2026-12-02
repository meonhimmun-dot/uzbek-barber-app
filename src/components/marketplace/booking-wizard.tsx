"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  Scissors,
  Send,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { sendTelegramNotification } from "@/lib/notifications/telegram";
import { checkPhoneBookingEligibility } from "@/lib/reputation/strikes-client";
import type { BookingEligibilityResult } from "@/lib/reputation/strikes-server";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  extractUzLocalDigits,
  formatInternationalPhone,
  isValidInternationalPhone,
  normalizeInternationalPhone,
} from "@/lib/uzbekistan/phone";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import {
  getBookingEndIso,
  getBookingStartIso,
  getTashkentDateStrFromIso,
  getTashkentDayBounds,
  getTashkentDayOfWeek,
  getTashkentMinutesFromIso,
  getTodayTashkentDateStr,
  hhmmToMinutes,
  isDoubleBookingError,
  minutesToHHmm,
  shiftDateStr,
  tashkentDateTimeToIso,
} from "@/lib/biz/calendar-utils";
import type {
  Barber,
  BarberWorkingHour,
  Barbershop,
  BookingRecord,
  Service,
} from "@/types/database";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface BookingWizardProps {
  shop: Barbershop;
  barbers: Barber[];
  workingHoursByBarber: Record<string, BarberWorkingHour[]>;
  services: Service[];
  preselectedServiceId?: string | null;
}

interface AvailableSlot {
  timeHHmm: string;
  startMinutes: number;
  availableBarberIds: string[];
}

const BLOCKING_STATUSES = new Set([
  "pending",
  "pending_verification",
  "confirmed",
  "blocked",
]);
const DEFAULT_WORK_START_MIN = 9 * 60; // 09:00
const DEFAULT_WORK_END_MIN = 21 * 60; // 21:00

function isBarberOffOnDay(
  barber: Barber,
  dayOfWeek: number,
  workingHoursByBarber: Record<string, BarberWorkingHour[]>
): boolean {
  if (Array.isArray(barber.days_off) && barber.days_off.includes(dayOfWeek)) {
    return true;
  }
  const dayHours = (workingHoursByBarber[barber.id] ?? []).find(
    (h) => h.day_of_week === dayOfWeek
  );
  return Boolean(dayHours?.is_day_off);
}

function overlapsBarberBreak(
  barber: Barber,
  slotStartMin: number,
  slotEndMin: number
): boolean {
  if (!barber.break_start || !barber.break_end) return false;
  const breakStart = hhmmToMinutes(barber.break_start);
  const breakEnd = hhmmToMinutes(barber.break_end);
  if (breakEnd <= breakStart) return false;
  return slotStartMin < breakEnd && slotEndMin > breakStart;
}

export function BookingWizard({
  shop,
  barbers,
  workingHoursByBarber,
  services,
  preselectedServiceId,
}: BookingWizardProps) {
  const { locale, t } = useI18n();
  const { user, profile, displayName } = useCurrentUser();
  const wizardRef = useRef<HTMLDivElement | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const scrollToWizardTop = useCallback(() => {
    window.requestAnimationFrame(() => {
      wizardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  const goToStep = useCallback(
    (nextStep: 1 | 2 | 3 | 4) => {
      setStep(nextStep);
      scrollToWizardTop();
    },
    [scrollToWizardTop]
  );
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedBarberId, setSelectedBarberId] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayTashkentDateStr()
  );
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+998 ");

  const [dayBookings, setDayBookings] = useState<BookingRecord[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [eligibility, setEligibility] =
    useState<BookingEligibilityResult | null>(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [confirmedInfo, setConfirmedInfo] = useState<{
    barberName: string;
    dateStr: string;
    startHHmm: string;
    endHHmm: string;
    totalUzs: number;
  } | null>(null);
  const [pendingVerification, setPendingVerification] = useState<{
    bookingId: string;
    token: string;
    barberName: string;
    dateStr: string;
    startHHmm: string;
    endHHmm: string;
    totalUzs: number;
  } | null>(null);

  // Sync preselected service from Services tab click
  useEffect(() => {
    if (preselectedServiceId) {
      setSelectedServiceIds((prev) =>
        prev.includes(preselectedServiceId)
          ? prev
          : [...prev, preselectedServiceId]
      );
      setConfirmedInfo(null);
      setStep(1);
    }
  }, [preselectedServiceId]);

  // Auto-fill customer name & phone if logged in
  useEffect(() => {
    if (displayName && !customerName) {
      setCustomerName(displayName);
    }
    const rawPhone =
      profile?.phone ||
      (typeof user?.user_metadata?.phone === "string"
        ? user.user_metadata.phone
        : "");
    if (rawPhone && extractUzLocalDigits(customerPhone).length === 0) {
      setCustomerPhone(formatInternationalPhone(rawPhone));
    }
  }, [displayName, profile, user, customerName, customerPhone]);

  const activeServices = useMemo(
    () => services.filter((s) => s.is_active !== false),
    [services]
  );

  const selectedServices = useMemo(() => {
    const idSet = new Set(selectedServiceIds);
    return activeServices.filter((s) => idSet.has(s.id));
  }, [activeServices, selectedServiceIds]);

  const totalDurationMinutes = useMemo(() => {
    const sum = selectedServices.reduce(
      (acc, s) => acc + (s.duration_minutes || 30),
      0
    );
    return sum > 0 ? sum : 30;
  }, [selectedServices]);

  const totalPriceUzs = useMemo(
    () => selectedServices.reduce((acc, s) => acc + (s.price_uzs || 0), 0),
    [selectedServices]
  );

  const todayStr = getTodayTashkentDateStr();

  const quickDates = useMemo(() => {
    return Array.from({ length: 14 }, (_, idx) => shiftDateStr(todayStr, idx));
  }, [todayStr]);

  const fetchDayBookings = useCallback(async () => {
    setLoadingSlots(true);
    try {
      const supabase = createClient();
      const { startIso, endIso } = getTashkentDayBounds(selectedDate);
      const { data } = await supabase
        .from("bookings")
        .select("id, barber_id, start_time, end_time, status")
        .eq("barbershop_id", shop.id)
        .lt("start_time", endIso)
        .gt("end_time", startIso);

      setDayBookings((data as BookingRecord[] | null) ?? []);
    } catch {
      setDayBookings([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [shop.id, selectedDate]);

  // Load bookings whenever entering Step 3 or changing date
  useEffect(() => {
    if (step === 3 || step === 4) {
      void fetchDayBookings();
    }
  }, [step, fetchDayBookings]);

  // Poll booking status while waiting for Telegram verification
  useEffect(() => {
    if (!pendingVerification) return;
    let cancelled = false;

    const timer = window.setInterval(async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("bookings")
          .select("status")
          .eq("id", pendingVerification.bookingId)
          .maybeSingle();

        if (!cancelled && data?.status === "confirmed") {
          setConfirmedInfo({
            barberName: pendingVerification.barberName,
            dateStr: pendingVerification.dateStr,
            startHHmm: pendingVerification.startHHmm,
            endHHmm: pendingVerification.endHHmm,
            totalUzs: pendingVerification.totalUzs,
          });
          setPendingVerification(null);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 3000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [pendingVerification]);

  // Check 3-strike reputation eligibility on Step 4 whenever a valid phone is entered
  useEffect(() => {
    if (step !== 4 || !isValidInternationalPhone(customerPhone)) {
      setEligibility(null);
      return;
    }

    let cancelled = false;
    setCheckingEligibility(true);
    void checkPhoneBookingEligibility(customerPhone).then((res) => {
      if (!cancelled) {
        setEligibility(res);
        setCheckingEligibility(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [step, customerPhone]);

  const selectedDayOfWeek = useMemo(
    () => getTashkentDayOfWeek(selectedDate),
    [selectedDate]
  );

  const selectedSpecificBarber = useMemo(
    () =>
      selectedBarberId === "any"
        ? null
        : barbers.find((b) => b.id === selectedBarberId) ?? null,
    [barbers, selectedBarberId]
  );

  const selectedBarberIsOffOnDate = useMemo(() => {
    if (!selectedSpecificBarber) return false;
    return isBarberOffOnDay(
      selectedSpecificBarber,
      selectedDayOfWeek,
      workingHoursByBarber
    );
  }, [selectedSpecificBarber, selectedDayOfWeek, workingHoursByBarber]);

  // Compute available 30-min slots in Asia/Tashkent
  const availableSlots = useMemo<AvailableSlot[]>(() => {
    if (barbers.length === 0) return [];
    if (selectedBarberIsOffOnDate) return [];

    const candidateBarbers =
      selectedBarberId === "any"
        ? barbers
        : barbers.filter((b) => b.id === selectedBarberId);

    if (candidateBarbers.length === 0) return [];

    const dayOfWeek = selectedDayOfWeek;
    const isToday = selectedDate === getTodayTashkentDateStr();
    const nowMinutes = isToday
      ? getTashkentMinutesFromIso(new Date().toISOString())
      : -1;

    // Build busy intervals per barber
    const busyByBarber: Record<string, Array<{ start: number; end: number }>> =
      {};
    for (const b of candidateBarbers) {
      busyByBarber[b.id] = [];
    }

    for (const booking of dayBookings) {
      if (!BLOCKING_STATUSES.has(booking.status)) continue;
      if (!booking.barber_id || !busyByBarber[booking.barber_id]) continue;

      const startIso = getBookingStartIso(booking);
      const endIso = getBookingEndIso(booking);
      if (!startIso) continue;

      const bStart =
        getTashkentDateStrFromIso(startIso) < selectedDate
          ? 0
          : getTashkentMinutesFromIso(startIso);
      const bEnd = endIso
        ? getTashkentDateStrFromIso(endIso) > selectedDate
          ? 24 * 60
          : getTashkentMinutesFromIso(endIso)
        : bStart + 30;

      busyByBarber[booking.barber_id].push({ start: bStart, end: bEnd });
    }

    // Collect available barbers per 30-min slot
    const slotsMap = new Map<number, string[]>();

    for (const barber of candidateBarbers) {
      if (isBarberOffOnDay(barber, dayOfWeek, workingHoursByBarber)) continue;

      const hoursList = workingHoursByBarber[barber.id] ?? [];
      const dayHours = hoursList.find((h) => h.day_of_week === dayOfWeek);

      const workStart = dayHours
        ? hhmmToMinutes(dayHours.start_time)
        : DEFAULT_WORK_START_MIN;
      const workEnd = dayHours
        ? hhmmToMinutes(dayHours.end_time)
        : DEFAULT_WORK_END_MIN;

      if (workEnd <= workStart) continue;

      const busyIntervals = busyByBarber[barber.id] ?? [];

      for (
        let slotStart = workStart;
        slotStart + totalDurationMinutes <= workEnd;
        slotStart += 30
      ) {
        // Skip past times on today (give 15-min buffer)
        if (isToday && slotStart <= nowMinutes + 15) continue;

        const slotEnd = slotStart + totalDurationMinutes;

        // Exclude slots overlapping the barber's daily break
        if (overlapsBarberBreak(barber, slotStart, slotEnd)) continue;

        const hasOverlap = busyIntervals.some(
          (interval) => slotStart < interval.end && slotEnd > interval.start
        );

        if (!hasOverlap) {
          const list = slotsMap.get(slotStart) ?? [];
          list.push(barber.id);
          slotsMap.set(slotStart, list);
        }
      }
    }

    return Array.from(slotsMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([startMinutes, availableBarberIds]) => ({
        timeHHmm: minutesToHHmm(startMinutes),
        startMinutes,
        availableBarberIds,
      }));
  }, [
    barbers,
    selectedBarberId,
    selectedBarberIsOffOnDate,
    selectedDayOfWeek,
    selectedDate,
    dayBookings,
    workingHoursByBarber,
    totalDurationMinutes,
  ]);

  function toggleService(serviceId: string) {
    setError(null);
    setSelectedSlot(null);
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  }

  function handleNextFromStep1() {
    if (selectedServices.length === 0) {
      setError(t.shopProfile.selectServiceFirst);
      return;
    }
    setError(null);
    goToStep(2);
  }

  function handleNextFromStep2() {
    setError(null);
    setSelectedSlot(null);
    goToStep(3);
  }

  function handleNextFromStep3() {
    if (!selectedSlot) {
      setError(t.shopProfile.selectSlotFirst);
      return;
    }
    setError(null);
    goToStep(4);
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedSlot) {
      setError(t.shopProfile.selectSlotFirst);
      return;
    }
    if (!customerName.trim() || !isValidInternationalPhone(customerPhone)) {
      setError(t.shopProfile.nameAndPhoneRequired);
      return;
    }

    const assignedBarberId =
      selectedBarberId === "any"
        ? selectedSlot.availableBarberIds[0]
        : selectedBarberId;

    if (!assignedBarberId) {
      setError(t.shopProfile.selectSlotFirst);
      return;
    }

    const normalizedPhone = normalizeInternationalPhone(customerPhone);
    const startIso = tashkentDateTimeToIso(selectedDate, selectedSlot.timeHHmm);
    const endIso = new Date(
      new Date(startIso).getTime() + totalDurationMinutes * 60_000
    ).toISOString();

    setSubmitting(true);
    try {
      // Enforce 3-strike reputation rules before inserting booking
      const latestEligibility = await checkPhoneBookingEligibility(normalizedPhone);
      if (latestEligibility) {
        setEligibility(latestEligibility);
        if (!latestEligibility.allowed) {
          if (latestEligibility.reason === "blocked") {
            const untilLabel = latestEligibility.reputation.blocked_until
              ? formatTashkentDate(
                  latestEligibility.reputation.blocked_until,
                  "d MMM yyyy",
                  locale
                )
              : "";
            setError(
              `${t.reputation.blockedDescPrefix}${untilLabel ? ` ${untilLabel}` : ""}`
            );
          } else {
            setError(t.reputation.maxOneActiveError);
          }
          return;
        }
      }

      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      let resolvedCustomerId: string | null = null;
      if (authUser) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", authUser.id)
          .maybeSingle();

        const fallbackRole =
          authUser.user_metadata?.role === "owner" ? "owner" : "customer";

        const profilePayload: {
          id: string;
          full_name: string;
          phone: string;
          role?: string;
        } = {
          id: authUser.id,
          full_name: customerName.trim(),
          phone: normalizedPhone,
          ...(existingProfile ? {} : { role: fallbackRole }),
        };

        const { error: profileUpsertError } = await supabase
          .from("profiles")
          .upsert(profilePayload, { onConflict: "id" });

        resolvedCustomerId =
          !profileUpsertError || existingProfile ? authUser.id : null;
      }

      const isPhoneVerified = Boolean(latestEligibility?.isVerified);
      const verificationToken = isPhoneVerified
        ? null
        : (typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
            : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
      const bookingStatus = isPhoneVerified
        ? "confirmed"
        : "pending_verification";

      const { data: createdBooking, error: insertError } = await supabase
        .from("bookings")
        .insert({
          barbershop_id: shop.id,
          barber_id: assignedBarberId,
          customer_id: resolvedCustomerId,
          customer_name: customerName.trim(),
          customer_phone: normalizedPhone,
          start_time: startIso,
          end_time: endIso,
          total_price_uzs: totalPriceUzs,
          status: bookingStatus,
          ...(verificationToken
            ? { verification_token: verificationToken }
            : {}),
        })
        .select("*")
        .single();

      if (insertError) {
        if (isDoubleBookingError(insertError)) {
          setError(t.shopProfile.doubleBookingError);
          setSelectedSlot(null);
          setStep(3);
          void fetchDayBookings();
        } else {
          setError(insertError.message || t.biz.common.genericError);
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

        const { error: bsErr } = await supabase
          .from("booking_services")
          .insert(fullRows);

        if (bsErr) {
          const msg = `${bsErr.message ?? ""} ${bsErr.details ?? ""}`.toLowerCase();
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
              await supabase.from("booking_services").insert(
                selectedServices.map((svc) => ({
                  booking_id: createdBooking.id as string,
                  service_id: svc.id,
                }))
              );
            }
          }
        }
      }

      const assignedBarber = barbers.find((b) => b.id === assignedBarberId);
      const serviceSummary = selectedServices
        .map((svc) =>
          getLocalizedValue({ uz: svc.name_uz, ru: svc.name_ru }, locale)
        )
        .join(", ");

      const endHHmm = minutesToHHmm(
        selectedSlot.startMinutes + totalDurationMinutes
      );

      if (!isPhoneVerified && verificationToken && createdBooking?.id) {
        setPendingVerification({
          bookingId: createdBooking.id as string,
          token: verificationToken,
          barberName: assignedBarber?.name ?? t.shopProfile.anyBarber,
          dateStr: selectedDate,
          startHHmm: selectedSlot.timeHHmm,
          endHHmm,
          totalUzs: totalPriceUzs,
        });
        scrollToWizardTop();
        return;
      }

      void sendTelegramNotification({
        event: "booking_created",
        bookingId: createdBooking?.id as string | undefined,
        strikeCount: latestEligibility?.reputation.strike_count ?? 0,
        shopId: shop.id,
        shopName: shop.name,
        telegramChatId: shop.telegram_chat_id,
        customerName: customerName.trim(),
        customerPhone: normalizedPhone,
        barberName: assignedBarber?.name ?? t.shopProfile.anyBarber,
        serviceNames: serviceSummary,
        startTimeIso: startIso,
        endTimeIso: endIso,
        totalPriceUzs,
      });

      setConfirmedInfo({
        barberName: assignedBarber?.name ?? t.shopProfile.anyBarber,
        dateStr: selectedDate,
        startHHmm: selectedSlot.timeHHmm,
        endHHmm,
        totalUzs: totalPriceUzs,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.biz.common.genericError
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetWizard() {
    setConfirmedInfo(null);
    setPendingVerification(null);
    setSelectedServiceIds([]);
    setSelectedSlot(null);
    setError(null);
    setStep(1);
  }

  if (pendingVerification) {
    const botUsername = (
      process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() || "bronim_bot"
    ).replace(/^@/, "");
    const telegramVerifyUrl = `https://t.me/${botUsername}?start=verify_${pendingVerification.token}`;

    return (
      <div
        ref={wizardRef}
        id="booking-section"
        className="w-full max-w-full scroll-mt-20"
      >
        <Card className="w-full max-w-full overflow-hidden border-sky-500/40 bg-card/95 shadow-xl">
          <CardContent className="flex flex-col items-center p-4 py-8 text-center sm:p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
              <Send className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold text-foreground">
              {t.shopProfile.verifyTelegramTitle}
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t.shopProfile.verifyTelegramDesc}
            </p>

            <Button asChild size="lg" className="mt-5 w-full font-semibold">
              <a
                href={telegramVerifyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Send className="h-4 w-4" />
                {t.shopProfile.openTelegramVerifyBtn}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>

            <div className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>{t.shopProfile.waitingForVerification}</span>
            </div>

            <div className="mt-5 w-full space-y-2 rounded-xl border border-border bg-secondary/35 p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t.biz.calendarPage.barberLabel}
                </span>
                <span className="font-semibold">
                  {pendingVerification.barberName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t.shopProfile.chooseDate}
                </span>
                <span className="font-semibold">
                  {formatTashkentDate(
                    tashkentDateTimeToIso(pendingVerification.dateStr, "12:00"),
                    "EEE, d MMM yyyy",
                    locale
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Asia/Tashkent</span>
                <span className="font-semibold tabular-nums">
                  {pendingVerification.startHHmm} –{" "}
                  {pendingVerification.endHHmm}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-muted-foreground">
                  {t.biz.calendarPage.totalPrice}
                </span>
                <span className="font-bold text-primary">
                  {formatUZS(pendingVerification.totalUzs)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (confirmedInfo) {
    return (
      <div
        ref={wizardRef}
        id="booking-section"
        className="w-full max-w-full scroll-mt-20"
      >
        <Card className="w-full max-w-full overflow-hidden border-emerald-500/40 bg-card/95 shadow-xl">
          <CardContent className="flex flex-col items-center p-4 py-8 text-center sm:p-6">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="text-xl font-bold text-foreground">
            {t.shopProfile.bookingConfirmedTitle}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {t.shopProfile.bookingConfirmedDesc}
          </p>

          <div className="mt-5 w-full space-y-2 rounded-xl border border-border bg-secondary/35 p-4 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t.biz.calendarPage.barberLabel}</span>
              <span className="font-semibold">{confirmedInfo.barberName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t.shopProfile.chooseDate}</span>
              <span className="font-semibold">
                {formatTashkentDate(
                  tashkentDateTimeToIso(confirmedInfo.dateStr, "12:00"),
                  "EEE, d MMM yyyy",
                  locale
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Asia/Tashkent</span>
              <span className="font-semibold tabular-nums">
                {confirmedInfo.startHHmm} – {confirmedInfo.endHHmm}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="text-muted-foreground">{t.biz.calendarPage.totalPrice}</span>
              <span className="font-bold text-primary">
                {formatUZS(confirmedInfo.totalUzs)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
            {user && (
              <Button asChild className="flex-1">
                <Link href="/my-bookings">{t.shopProfile.viewMyBookings}</Link>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={resetWizard}
            >
              {t.shopProfile.bookAnother}
            </Button>
          </div>
        </CardContent>
      </Card>
      </div>
    );
  }

  const assignedBarberPreview =
    selectedBarberId === "any"
      ? barbers.find((b) => b.id === selectedSlot?.availableBarberIds[0])
      : barbers.find((b) => b.id === selectedBarberId);

  return (
    <div
      ref={wizardRef}
      id="booking-section"
      className="w-full max-w-full scroll-mt-20"
    >
      <Card className="w-full max-w-full overflow-hidden border-border/90 bg-card/95 shadow-xl shadow-black/25">
        <CardHeader className="border-b border-border/70 p-4 pb-4 sm:p-6 sm:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{t.shopProfile.wizardTitle}</CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              {step === 1
                ? t.shopProfile.step1Title
                : step === 2
                  ? t.shopProfile.step2Title
                  : step === 3
                    ? t.shopProfile.step3Title
                    : t.shopProfile.step4Title}
            </CardDescription>
          </div>
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary">
            {step} / 4
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className={cn(
                "h-1.5 rounded-full transition-colors",
                num <= step ? "bg-primary" : "bg-secondary"
              )}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5 p-4 pt-5 sm:p-6 sm:pt-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Select Services */}
        {step === 1 && (
          <div className="space-y-4">
            {activeServices.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t.shopProfile.noServices}
              </p>
            ) : (
              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {activeServices.map((svc) => {
                  const selected = selectedServiceIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                        selected
                          ? "border-primary bg-primary/15 ring-1 ring-primary/40"
                          : "border-border/80 bg-secondary/30 hover:border-border hover:bg-secondary/50"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground">
                          {getLocalizedValue(
                            { uz: svc.name_uz, ru: svc.name_ru },
                            locale
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {svc.duration_minutes} {t.biz.servicesPage.minutesShort}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-primary">
                          {formatUZS(svc.price_uzs)}
                        </span>
                        <span
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-md border",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background"
                          )}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedServices.length > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">
                  {selectedServices.length} • {totalDurationMinutes}{" "}
                  {t.biz.servicesPage.minutesShort}
                </span>
                <span className="text-sm font-bold text-primary">
                  {formatUZS(totalPriceUzs)}
                </span>
              </div>
            )}

            <Button
              type="button"
              className="w-full"
              disabled={activeServices.length === 0 || barbers.length === 0}
              onClick={handleNextFromStep1}
            >
              {t.shopProfile.nextStep}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* STEP 2: Choose Barber & Date */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <Label>{t.biz.calendarPage.barberLabel}</Label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setSelectedBarberId("any")}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                    selectedBarberId === "any"
                      ? "border-primary bg-primary/15 ring-1 ring-primary/40"
                      : "border-border/80 bg-secondary/30 hover:bg-secondary/50"
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Users className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {t.shopProfile.anyBarber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.shopProfile.anyBarberDesc}
                    </p>
                  </div>
                </button>

                {barbers.map((barber) => {
                  const barberDaysOff = Array.isArray(barber.days_off)
                    ? barber.days_off
                    : [];
                  const offDaysLabel = barberDaysOff
                    .map((d) => t.biz.barbersPage.shortDays[d])
                    .filter(Boolean)
                    .join(", ");
                  const breakLabel =
                    barber.break_start && barber.break_end
                      ? `${barber.break_start.slice(0, 5)}–${barber.break_end.slice(0, 5)}`
                      : "";

                  return (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => setSelectedBarberId(barber.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                        selectedBarberId === barber.id
                          ? "border-primary bg-primary/15 ring-1 ring-primary/40"
                          : "border-border/80 bg-secondary/30 hover:bg-secondary/50"
                      )}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary ring-1 ring-border">
                        <Scissors className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{barber.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.biz.barbersPage.levels[barber.level ?? "senior"]}
                          {offDaysLabel
                            ? ` • ${t.biz.barbersPage.offBadgePrefix} ${offDaysLabel}`
                            : ""}
                          {breakLabel
                            ? ` • ${t.biz.barbersPage.breakBadgePrefix} ${breakLabel}`
                            : ""}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="wizard-date">{t.shopProfile.chooseDate}</Label>
                <input
                  id="wizard-date"
                  type="date"
                  min={todayStr}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="rounded-md border border-border bg-secondary/50 px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1.5">
                {quickDates.map((dStr) => {
                  const active = dStr === selectedDate;
                  const iso = tashkentDateTimeToIso(dStr, "12:00");
                  return (
                    <button
                      key={dStr}
                      type="button"
                      onClick={() => setSelectedDate(dStr)}
                      className={cn(
                        "flex min-w-[68px] shrink-0 flex-col items-center rounded-xl border px-2.5 py-2 text-center transition-all cursor-pointer",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-secondary/35 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      )}
                    >
                      <span className="text-[10px] font-medium uppercase">
                        {formatTashkentDate(iso, "EEE", locale)}
                      </span>
                      <span className="mt-0.5 text-sm font-bold">
                        {formatTashkentDate(iso, "d", locale)}
                      </span>
                      <span className="text-[10px] opacity-80">
                        {formatTashkentDate(iso, "MMM", locale)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(1)}
              >
                <ChevronLeft className="h-4 w-4" />
                {t.shopProfile.prevStep}
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={handleNextFromStep2}
              >
                {t.shopProfile.nextStep}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Available 30-Minute Time Slots */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <CalendarDays className="h-3.5 w-3.5 text-primary" />
                {formatTashkentDate(
                  tashkentDateTimeToIso(selectedDate, "12:00"),
                  "EEE, d MMM yyyy",
                  locale
                )}
              </span>
              <span>
                {totalDurationMinutes} {t.biz.servicesPage.minutesShort}
              </span>
            </div>

            {selectedBarberIsOffOnDate ? (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-6 text-center text-xs leading-relaxed text-amber-200">
                <AlertCircle className="mx-auto mb-2 h-5 w-5 text-amber-300" />
                {t.shopProfile.barberOffOnDate}
              </div>
            ) : loadingSlots ? (
              <div className="flex min-h-[140px] items-center justify-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>{t.shopProfile.loadingSlots}</span>
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-secondary/20 px-4 py-8 text-center text-xs text-muted-foreground">
                <Clock className="mx-auto mb-2 h-5 w-5 text-muted-foreground/70" />
                {t.shopProfile.noSlotsForDate}
              </div>
            ) : (
              <div className="grid max-h-[260px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {availableSlots.map((slot) => {
                  const active = selectedSlot?.timeHHmm === slot.timeHHmm;
                  return (
                    <button
                      key={slot.timeHHmm}
                      type="button"
                      onClick={() => {
                        setSelectedSlot(slot);
                        setError(null);
                      }}
                      className={cn(
                        "h-10 rounded-lg border text-xs font-semibold tabular-nums transition-all cursor-pointer",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-secondary/40 text-foreground hover:border-primary/50 hover:bg-primary/10"
                      )}
                    >
                      {slot.timeHHmm}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(2)}
              >
                <ChevronLeft className="h-4 w-4" />
                {t.shopProfile.prevStep}
              </Button>
              <Button
                type="button"
                className="flex-1"
                disabled={!selectedSlot}
                onClick={handleNextFromStep3}
              >
                {t.shopProfile.nextStep}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: Customer Info & Confirm */}
        {step === 4 && (
          <form onSubmit={handleConfirmBooking} className="space-y-4">
            <div className="space-y-2 rounded-xl border border-border/80 bg-secondary/30 p-3.5 text-xs">
              <p className="font-semibold uppercase tracking-wider text-muted-foreground">
                {t.shopProfile.summaryTitle}
              </p>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <User className="h-3.5 w-3.5 text-primary" />
                  {t.biz.calendarPage.barberLabel}
                </span>
                <span className="font-semibold text-foreground">
                  {assignedBarberPreview?.name ?? t.shopProfile.anyBarber}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {formatTashkentDate(
                    tashkentDateTimeToIso(selectedDate, "12:00"),
                    "d MMM yyyy",
                    locale
                  )}
                </span>
                <span className="font-semibold tabular-nums text-foreground">
                  {selectedSlot?.timeHHmm} –{" "}
                  {selectedSlot
                    ? minutesToHHmm(
                        selectedSlot.startMinutes + totalDurationMinutes
                      )
                    : ""}
                </span>
              </div>
              <div className="space-y-1 border-t border-border/70 pt-2">
                {selectedServices.map((svc) => (
                  <div key={svc.id} className="flex justify-between">
                    <span className="inline-flex items-center gap-1 text-foreground/90">
                      <Sparkles className="h-3 w-3 text-primary" />
                      {getLocalizedValue(
                        { uz: svc.name_uz, ru: svc.name_ru },
                        locale
                      )}
                    </span>
                    <span className="font-medium">
                      {formatUZS(svc.price_uzs)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border/70 pt-2 text-sm">
                <span className="font-medium text-muted-foreground">
                  {t.biz.calendarPage.totalPrice}
                </span>
                <span className="font-bold text-primary">
                  {formatUZS(totalPriceUzs)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="wiz-name">{t.shopProfile.customerName} *</Label>
                <Input
                  id="wiz-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.shopProfile.customerNamePlaceholder}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="wiz-phone">
                  {t.shopProfile.customerPhone} *
                </Label>
                <PhoneInput
                  id="wiz-phone"
                  required
                  value={customerPhone}
                  onValueChange={setCustomerPhone}
                />
              </div>
            </div>

            {eligibility && !eligibility.allowed && eligibility.reason === "blocked" && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">{t.reputation.blockedTitle}</p>
                  <p className="mt-0.5 leading-relaxed">
                    {t.reputation.blockedDescPrefix}{" "}
                    {eligibility.reputation.blocked_until
                      ? formatTashkentDate(
                          eligibility.reputation.blocked_until,
                          "d MMM yyyy",
                          locale
                        )
                      : ""}
                  </p>
                </div>
              </div>
            )}

            {eligibility && eligibility.reputation.strike_count === 2 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/45 bg-amber-500/12 p-3 text-xs text-amber-900 dark:text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                <p className="leading-relaxed">
                  {eligibility.reason === "max_one_active"
                    ? t.reputation.maxOneActiveError
                    : t.reputation.twoStrikeWarning}
                </p>
              </div>
            )}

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

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => goToStep(3)}
              >
                <ChevronLeft className="h-4 w-4" />
                {t.shopProfile.prevStep}
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={
                  submitting ||
                  checkingEligibility ||
                  Boolean(eligibility && !eligibility.allowed)
                }
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.shopProfile.confirming}
                  </>
                ) : (
                  t.shopProfile.confirmBooking
                )}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
    </div>
  );
}
