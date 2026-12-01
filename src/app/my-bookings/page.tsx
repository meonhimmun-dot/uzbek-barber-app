"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Scissors,
  Search,
  Sparkles,
  Store,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { sendTelegramNotification } from "@/lib/notifications/telegram";
import { reportPhoneStrike } from "@/lib/reputation/strikes-client";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  formatInternationalPhone,
  isValidInternationalPhone,
  normalizeInternationalPhone,
} from "@/lib/uzbekistan/phone";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";
import {
  getBookingEndIso,
  getBookingStartIso,
  resolveBookingServices,
} from "@/lib/biz/calendar-utils";
import type {
  Barber,
  Barbershop,
  BookingRecord,
  BookingServiceRecord,
  Service,
} from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type TabFilter = "upcoming" | "past";

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "confirmed":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "pending":
      return "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300";
    case "completed":
      return "border-slate-400/40 bg-slate-500/15 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200";
    case "no_show":
      return "border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-300";
    case "cancelled":
    default:
      return "border-border bg-secondary text-muted-foreground";
  }
}

export default function MyBookingsPage() {
  const { locale, t } = useI18n();
  const { user, profile, loading: authLoading } = useCurrentUser();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [shopsMap, setShopsMap] = useState<Record<string, Barbershop>>({});
  const [barbersMap, setBarbersMap] = useState<Record<string, Barber>>({});
  const [servicesMap, setServicesMap] = useState<Record<string, Service>>({});
  const [loading, setLoading] = useState(false);

  // Guest phone lookup state
  const [phoneInput, setPhoneInput] = useState("+998 ");
  const [searchedPhone, setSearchedPhone] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Tabs & Cancel state
  const [activeTab, setActiveTab] = useState<TabFilter>("upcoming");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const hydrateRelatedData = useCallback(async (rawRows: BookingRecord[]) => {
    const supabase = createClient();
    const list = rawRows.filter((b) => b.status !== "blocked");

    if (list.length === 0) {
      setBookings([]);
      return;
    }

    const bookingIds = list.map((b) => b.id);
    const shopIds = Array.from(
      new Set(list.map((b) => b.barbershop_id).filter(Boolean))
    );
    const barberIds = Array.from(
      new Set(
        list.map((b) => b.barber_id).filter((id): id is string => Boolean(id))
      )
    );

    const [shopsRes, barbersRes, bsRes] = await Promise.all([
      shopIds.length > 0
        ? supabase.from("barbershops").select("*").in("id", shopIds)
        : Promise.resolve({ data: [] }),
      barberIds.length > 0
        ? supabase.from("barbers").select("*").in("id", barberIds)
        : Promise.resolve({ data: [] }),
      supabase
        .from("booking_services")
        .select("*")
        .in("booking_id", bookingIds),
    ]);

    const sMap: Record<string, Barbershop> = {};
    for (const s of (shopsRes.data as Barbershop[] | null) ?? []) {
      sMap[s.id] = s;
    }
    setShopsMap(sMap);

    const bMap: Record<string, Barber> = {};
    for (const b of (barbersRes.data as Barber[] | null) ?? []) {
      bMap[b.id] = b;
    }
    setBarbersMap(bMap);

    const bsRows = (bsRes.data as BookingServiceRecord[] | null) ?? [];
    const bsByBooking: Record<string, BookingServiceRecord[]> = {};
    const serviceIdsSet = new Set<string>();

    for (const row of bsRows) {
      if (!bsByBooking[row.booking_id]) bsByBooking[row.booking_id] = [];
      bsByBooking[row.booking_id].push(row);
      if (row.service_id) serviceIdsSet.add(row.service_id);
    }
    for (const b of list) {
      if (b.service_id) serviceIdsSet.add(b.service_id);
    }

    const svcMap: Record<string, Service> = {};
    if (serviceIdsSet.size > 0) {
      const { data: svcRows } = await supabase
        .from("services")
        .select("*")
        .in("id", Array.from(serviceIdsSet));
      for (const svc of (svcRows as Service[] | null) ?? []) {
        svcMap[svc.id] = svc;
      }
    }
    setServicesMap(svcMap);

    setBookings(
      list.map((b) => ({
        ...b,
        booking_services: bsByBooking[b.id] ?? b.booking_services ?? [],
      }))
    );
  }, []);

  // Automatically load bookings when logged in (and no manual phone override)
  useEffect(() => {
    if (authLoading) return;
    if (searchedPhone) return;

    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadUserBookings() {
      setLoading(true);
      try {
        const supabase = createClient();
        const userPhone =
          profile?.phone ||
          (typeof user?.user_metadata?.phone === "string"
            ? user.user_metadata.phone
            : "");

        const normalizedUserPhone = userPhone
          ? normalizeInternationalPhone(userPhone)
          : "";
        const formattedUserPhone = userPhone
          ? formatInternationalPhone(userPhone)
          : "";

        let query = supabase
          .from("bookings")
          .select("*")
          .order("start_time", { ascending: false })
          .limit(60);

        if (normalizedUserPhone) {
          query = query.or(
            `customer_id.eq.${user!.id},customer_phone.eq.${normalizedUserPhone},customer_phone.eq.${formattedUserPhone}`
          );
        } else {
          query = query.eq("customer_id", user!.id);
        }

        const { data } = await query;
        if (cancelled) return;
        await hydrateRelatedData((data as BookingRecord[] | null) ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadUserBookings();
    return () => {
      cancelled = true;
    };
  }, [user, profile, authLoading, searchedPhone, hydrateRelatedData]);

  async function handlePhoneSearch(e: React.FormEvent) {
    e.preventDefault();
    setPhoneError(null);
    setFeedback(null);

    if (!isValidInternationalPhone(phoneInput)) {
      setPhoneError(t.myBookingsPage.phoneInvalid);
      return;
    }

    const normalized = normalizeInternationalPhone(phoneInput);
    const formatted = formatInternationalPhone(phoneInput);

    setLoading(true);
    setSearchedPhone(formatted);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("bookings")
        .select("*")
        .or(`customer_phone.eq.${normalized},customer_phone.eq.${formatted}`)
        .order("start_time", { ascending: false })
        .limit(60);

      await hydrateRelatedData((data as BookingRecord[] | null) ?? []);
    } finally {
      setLoading(false);
    }
  }

  function handleClearLookup() {
    setSearchedPhone(null);
    setPhoneError(null);
    setFeedback(null);
    if (!user) {
      setBookings([]);
    }
  }

  async function handleCancelBooking(bookingId: string) {
    if (cancellingId) return;
    setFeedback(null);
    setCancellingId(bookingId);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", bookingId);

      if (error) {
        setFeedback({
          type: "error",
          text: `${t.myBookingsPage.cancelError} (${error.message})`,
        });
        return;
      }

      const cancelledBooking = bookings.find((b) => b.id === bookingId);
      if (cancelledBooking) {
        // Late cancellation (< 2 hours before start_time) counts as 1 strike
        const startIso = getBookingStartIso(cancelledBooking);
        if (startIso && cancelledBooking.customer_phone) {
          const msUntilStart = new Date(startIso).getTime() - Date.now();
          if (msUntilStart < 2 * 60 * 60 * 1000) {
            void reportPhoneStrike(cancelledBooking.customer_phone);
          }
        }

        const shop = shopsMap[cancelledBooking.barbershop_id];
        const barber = cancelledBooking.barber_id
          ? barbersMap[cancelledBooking.barber_id]
          : undefined;
        const resolvedServices = resolveBookingServices(
          cancelledBooking,
          servicesMap
        );
        const serviceNames = resolvedServices
          .map((svc) =>
            getLocalizedValue({ uz: svc.name_uz, ru: svc.name_ru }, locale)
          )
          .join(", ");

        void sendTelegramNotification({
          event: "booking_cancelled",
          shopId: cancelledBooking.barbershop_id,
          shopName: shop?.name,
          telegramChatId: shop?.telegram_chat_id,
          customerName: cancelledBooking.customer_name,
          customerPhone: cancelledBooking.customer_phone,
          barberName: barber?.name,
          serviceNames,
          startTimeIso: getBookingStartIso(cancelledBooking),
          endTimeIso: getBookingEndIso(cancelledBooking),
          totalPriceUzs:
            cancelledBooking.total_price_uzs ?? cancelledBooking.price_uzs ?? 0,
        });
      }

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: "cancelled" } : b
        )
      );
      setConfirmCancelId(null);
      setFeedback({
        type: "success",
        text: t.myBookingsPage.cancelledSuccess,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : t.myBookingsPage.cancelError,
      });
    } finally {
      setCancellingId(null);
    }
  }

  const { upcomingBookings, pastBookings } = useMemo(() => {
    const nowMs = Date.now();
    const upcoming: BookingRecord[] = [];
    const past: BookingRecord[] = [];

    for (const b of bookings) {
      const startIso = getBookingStartIso(b);
      const startMs = startIso ? new Date(startIso).getTime() : 0;
      const isActiveStatus = b.status === "confirmed" || b.status === "pending";

      if (isActiveStatus && startMs >= nowMs - 15 * 60_000) {
        upcoming.push(b);
      } else {
        past.push(b);
      }
    }

    upcoming.sort((a, b) => {
      const ta = new Date(getBookingStartIso(a) ?? 0).getTime();
      const tb = new Date(getBookingStartIso(b) ?? 0).getTime();
      return ta - tb;
    });

    past.sort((a, b) => {
      const ta = new Date(getBookingStartIso(a) ?? 0).getTime();
      const tb = new Date(getBookingStartIso(b) ?? 0).getTime();
      return tb - ta;
    });

    return { upcomingBookings: upcoming, pastBookings: past };
  }, [bookings]);

  const displayedList =
    activeTab === "upcoming" ? upcomingBookings : pastBookings;

  const hasContext = Boolean(user || searchedPhone);

  function renderStatusLabel(status: string): string {
    switch (status) {
      case "confirmed":
        return t.biz.statusConfirmed;
      case "completed":
        return t.biz.statusCompleted;
      case "cancelled":
        return t.biz.statusCancelled;
      case "no_show":
        return t.biz.statusNoShow;
      default:
        return t.biz.statusPending;
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.myBookingsPage.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t.myBookingsPage.subtitle}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/">
              {t.myBookingsPage.browseShops}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Phone Number Lookup Card (always available for guests & optional for logged-in users) */}
        <Card className="border-border/80 bg-card/90">
          <CardContent className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Phone className="h-4 w-4 text-primary" />
                  {t.myBookingsPage.phoneLookupTitle}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {t.myBookingsPage.phoneLookupDesc}
                </p>
              </div>
              {!user && (
                <Link
                  href="/login"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {t.myBookingsPage.orSignIn} →
                </Link>
              )}
            </div>

            <form
              onSubmit={handlePhoneSearch}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="flex-1">
                <PhoneInput
                  value={phoneInput}
                  onValueChange={(val) => {
                    setPhoneInput(val);
                    if (phoneError) setPhoneError(null);
                  }}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.myBookingsPage.searching}
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    {t.myBookingsPage.phoneLookupBtn}
                  </>
                )}
              </Button>
            </form>

            {phoneError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {phoneError}
              </p>
            )}

            {searchedPhone && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-xs">
                <span>
                  {t.myBookingsPage.showingForPhone}{" "}
                  <strong className="text-primary">{searchedPhone}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleClearLookup}
                  className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  {t.myBookingsPage.clearLookup}
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={cn(
              "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm",
              feedback.type === "error"
                ? "border-destructive/40 bg-destructive/10 text-destructive"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            )}
          >
            {feedback.type === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="flex-1">{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bookings Results */}
        {authLoading || loading ? (
          <div className="flex min-h-[220px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>{t.biz.common.loading}</span>
          </div>
        ) : !hasContext ? (
          <Card className="border-border/80 bg-card/90">
            <CardContent className="flex flex-col items-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <CalendarDays className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold">
                {t.myBookingsPage.signInPrompt}
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {t.myBookingsPage.signInDesc}
              </p>
              <Button asChild className="mt-5">
                <Link href="/login">{t.nav.login}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : bookings.length === 0 ? (
          <Card className="border-border/80 bg-card/90">
            <CardContent className="flex flex-col items-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Scissors className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold">
                {t.myBookingsPage.emptyTitle}
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {t.myBookingsPage.emptyDesc}
              </p>
              <Button asChild className="mt-5">
                <Link href="/">
                  {t.myBookingsPage.browseShops}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Upcoming / Past Tabs */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card/80 p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("upcoming")}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer",
                  activeTab === "upcoming"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {t.myBookingsPage.upcoming} ({upcomingBookings.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("past")}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer",
                  activeTab === "past"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {t.myBookingsPage.past} ({pastBookings.length})
              </button>
            </div>

            {displayedList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-secondary/20 px-6 py-10 text-center text-sm text-muted-foreground">
                {activeTab === "upcoming"
                  ? t.myBookingsPage.noUpcoming
                  : t.myBookingsPage.noPast}
              </div>
            ) : (
              <div className="space-y-3">
                {displayedList.map((booking) => {
                  const startIso = getBookingStartIso(booking);
                  const endIso = getBookingEndIso(booking);
                  const shop = shopsMap[booking.barbershop_id];
                  const barber = booking.barber_id
                    ? barbersMap[booking.barber_id]
                    : undefined;
                  const resolvedServices = resolveBookingServices(
                    booking,
                    servicesMap
                  );
                  const price =
                    booking.total_price_uzs ??
                    booking.price_uzs ??
                    resolvedServices.reduce((sum, s) => sum + s.price_uzs, 0);

                  const canCancel =
                    activeTab === "upcoming" &&
                    (booking.status === "confirmed" ||
                      booking.status === "pending");

                  const isConfirmingThis = confirmCancelId === booking.id;
                  const isCancellingThis = cancellingId === booking.id;

                  return (
                    <Card
                      key={booking.id}
                      className="border-border/80 bg-card/90 transition-colors hover:border-primary/35"
                    >
                      <CardContent className="space-y-3 p-5">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="space-y-2">
                            {/* Shop Name + Status */}
                            <div className="flex flex-wrap items-center gap-2">
                              <Store className="h-4 w-4 text-primary" />
                              {shop ? (
                                <Link
                                  href={`/barbershops/${shop.slug}`}
                                  className="text-base font-semibold text-foreground hover:text-primary hover:underline"
                                >
                                  {shop.name}
                                </Link>
                              ) : (
                                <span className="text-base font-semibold">
                                  Barbershop
                                </span>
                              )}
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                                  getStatusBadgeClasses(booking.status)
                                )}
                              >
                                {renderStatusLabel(booking.status)}
                              </span>
                            </div>

                            {/* Date, Time, Barber, Address */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                              {startIso && (
                                <span className="inline-flex items-center gap-1.5 font-medium text-foreground/95">
                                  <Clock className="h-3.5 w-3.5 text-primary" />
                                  {formatTashkentDate(
                                    startIso,
                                    "EEE, d MMM yyyy",
                                    locale
                                  )}
                                  {" • "}
                                  {formatTashkentTime(startIso)}
                                  {endIso
                                    ? `–${formatTashkentTime(endIso)}`
                                    : ""}
                                </span>
                              )}
                              {barber && (
                                <span className="inline-flex items-center gap-1">
                                  <Scissors className="h-3.5 w-3.5 text-primary/80" />
                                  {barber.name}
                                </span>
                              )}
                              {shop?.address && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5 text-primary/80" />
                                  {shop.address}
                                </span>
                              )}
                            </div>

                            {/* Services Badges */}
                            {resolvedServices.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {resolvedServices.map((svc, idx) => (
                                  <span
                                    key={`${svc.id}-${idx}`}
                                    className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-secondary/45 px-2 py-0.5 text-[11px] font-medium text-foreground/90"
                                  >
                                    <Sparkles className="h-3 w-3 text-primary" />
                                    {getLocalizedValue(
                                      { uz: svc.name_uz, ru: svc.name_ru },
                                      locale
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Price + Cancel Action */}
                          <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                            {price > 0 && (
                              <span className="text-base font-bold tabular-nums text-primary">
                                {formatUZS(price)}
                              </span>
                            )}

                            {canCancel && !isConfirmingThis && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setConfirmCancelId(booking.id)}
                                className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                {t.myBookingsPage.cancelBooking}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Inline Cancel Confirmation */}
                        {canCancel && isConfirmingThis && (
                          <div className="flex flex-col justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 sm:flex-row sm:items-center">
                            <div className="space-y-1">
                              <p className="text-xs font-medium text-destructive">
                                {t.myBookingsPage.confirmCancelPrompt}
                              </p>
                              {startIso &&
                                new Date(startIso).getTime() - Date.now() <
                                  2 * 60 * 60 * 1000 && (
                                  <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                                    {t.reputation.lateCancelWarning}
                                  </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={isCancellingThis}
                                onClick={() => setConfirmCancelId(null)}
                              >
                                {t.myBookingsPage.confirmCancelNo}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={isCancellingThis}
                                onClick={() => handleCancelBooking(booking.id)}
                              >
                                {isCancellingThis ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    {t.myBookingsPage.cancelling}
                                  </>
                                ) : (
                                  t.myBookingsPage.confirmCancelYes
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
