"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCw,
  Scissors,
  Store,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import {
  getDefaultStartTimeForDate,
  getTashkentDayBounds,
  getTodayTashkentDateStr,
  shiftDateStr,
  tashkentDateTimeToIso,
} from "@/lib/biz/calendar-utils";
import type {
  Barber,
  BarberWorkingHour,
  BookingRecord,
  BookingServiceRecord,
  Service,
} from "@/types/database";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
import { CalendarGrid } from "@/components/biz/calendar-grid";
import { QuickBookingModal } from "@/components/biz/quick-booking-modal";
import { BookingDetailDrawer } from "@/components/biz/booking-detail-drawer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

export default function BizCalendarPage() {
  const { locale, t } = useI18n();
  const { user, shop, shops, selectShop, loading: shopLoading } = useOwnerShop();

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayTashkentDateStr()
  );

  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [workingHoursByBarber, setWorkingHoursByBarber] = useState<
    Record<string, BarberWorkingHour[]>
  >({});
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Quick Booking Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalBarberId, setModalBarberId] = useState("");
  const [modalStartTime, setModalStartTime] = useState("10:00");

  // Booking Detail Drawer state
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null
  );

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((type: "success" | "error", text: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const barbersMap = useMemo(() => {
    const map: Record<string, Barber> = {};
    for (const b of barbers) {
      map[b.id] = b;
    }
    return map;
  }, [barbers]);

  const servicesMap = useMemo(() => {
    const map: Record<string, Service> = {};
    for (const s of services) {
      map[s.id] = s;
    }
    return map;
  }, [services]);

  // Load shop barbers, working hours, and services when shop changes
  useEffect(() => {
    if (shopLoading) return;
    if (!shop) {
      setBarbers([]);
      setWorkingHoursByBarber({});
      setServices([]);
      setBookings([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadShopResources() {
      const supabase = createClient();
      const [barbersRes, servicesRes] = await Promise.all([
        supabase
          .from("barbers")
          .select("*")
          .eq("barbershop_id", shop!.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("services")
          .select("*")
          .eq("barbershop_id", shop!.id)
          .order("created_at", { ascending: true }),
      ]);

      if (cancelled) return;

      const allBarbers = (barbersRes.data as Barber[] | null) ?? [];
      const activeBarbers = allBarbers.filter((b) => b.is_active !== false);
      setBarbers(activeBarbers);
      setServices((servicesRes.data as Service[] | null) ?? []);

      if (activeBarbers.length > 0) {
        const barberIds = activeBarbers.map((b) => b.id);
        const { data: hourRows } = await supabase
          .from("barber_working_hours")
          .select("*")
          .in("barber_id", barberIds);

        if (!cancelled && hourRows) {
          const grouped: Record<string, BarberWorkingHour[]> = {};
          for (const row of hourRows as BarberWorkingHour[]) {
            if (!grouped[row.barber_id]) grouped[row.barber_id] = [];
            grouped[row.barber_id].push(row);
          }
          setWorkingHoursByBarber(grouped);
        }
      } else {
        setWorkingHoursByBarber({});
      }
    }

    void loadShopResources();
    return () => {
      cancelled = true;
    };
  }, [shop, shopLoading]);

  // Load bookings for selected shop & selected Asia/Tashkent day
  const loadDayBookings = useCallback(
    async (silent = false) => {
      if (!shop) {
        setBookings([]);
        setLoading(false);
        return;
      }

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const supabase = createClient();
        const { startIso, endIso } = getTashkentDayBounds(selectedDate);

        // Try fetching bookings with nested booking_services first
        let rows: BookingRecord[] = [];
        const nestedRes = await supabase
          .from("bookings")
          .select("*, booking_services(*)")
          .eq("barbershop_id", shop.id)
          .lt("start_time", endIso)
          .gt("end_time", startIso)
          .order("start_time", { ascending: true });

        if (!nestedRes.error && nestedRes.data) {
          rows = nestedRes.data as BookingRecord[];
        } else {
          // Fallback to flat bookings query + separate booking_services fetch
          const flatRes = await supabase
            .from("bookings")
            .select("*")
            .eq("barbershop_id", shop.id)
            .lt("start_time", endIso)
            .gt("end_time", startIso)
            .order("start_time", { ascending: true });

          if (flatRes.error) {
            pushToast("error", t.biz.calendarPage.loadError);
            setBookings([]);
            return;
          }

          rows = (flatRes.data as BookingRecord[] | null) ?? [];

          if (rows.length > 0) {
            const ids = rows.map((r) => r.id);
            const { data: bsData } = await supabase
              .from("booking_services")
              .select("*")
              .in("booking_id", ids);

            if (bsData && bsData.length > 0) {
              const bsByBooking: Record<string, BookingServiceRecord[]> = {};
              for (const item of bsData as BookingServiceRecord[]) {
                if (!bsByBooking[item.booking_id]) {
                  bsByBooking[item.booking_id] = [];
                }
                bsByBooking[item.booking_id].push(item);
              }
              rows = rows.map((r) => ({
                ...r,
                booking_services: bsByBooking[r.id] ?? [],
              }));
            }
          }
        }

        setBookings(rows);
      } catch {
        pushToast("error", t.biz.calendarPage.loadError);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [shop, selectedDate, pushToast, t.biz.calendarPage.loadError]
  );

  useEffect(() => {
    if (!shopLoading) {
      void loadDayBookings(false);
    }
  }, [shopLoading, loadDayBookings]);

  function handleOpenEmptySlot(barberId: string, startTimeHHmm: string) {
    setModalBarberId(barberId);
    setModalStartTime(startTimeHHmm);
    setModalOpen(true);
  }

  function handleOpenNewBooking() {
    setModalBarberId(barbers[0]?.id ?? "");
    setModalStartTime(getDefaultStartTimeForDate(selectedDate));
    setModalOpen(true);
  }

  function handleStatusUpdated(updated: BookingRecord, message: string) {
    setBookings((prev) =>
      prev.map((b) => (b.id === updated.id ? { ...b, status: updated.status } : b))
    );
    setSelectedBooking((prev) =>
      prev && prev.id === updated.id ? { ...prev, status: updated.status } : prev
    );
    pushToast("success", message);
  }

  if (shopLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{t.biz.common.loading}</span>
      </div>
    );
  }

  if (!user) return <BizAuthRequiredCard />;
  if (!shop) return <BizCreateShopFirstCard />;

  const todayStr = getTodayTashkentDateStr();
  const isToday = selectedDate === todayStr;
  const formattedDayHeader = formatTashkentDate(
    tashkentDateTimeToIso(selectedDate, "12:00"),
    "EEE, d MMM yyyy",
    locale
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/90 p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Title + Shop Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              {t.biz.calendarPage.title}
            </h1>
            <p className="text-xs text-muted-foreground">
              {t.biz.calendarPage.subtitle}
            </p>
          </div>

          {shops.length > 1 && (
            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-2.5 py-1.5">
              <Store className="h-3.5 w-3.5 text-primary" />
              <select
                aria-label={t.biz.calendarPage.selectShop}
                value={shop.id}
                onChange={(e) => selectShop(e.target.value)}
                className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer"
              >
                {shops.map((s) => (
                  <option
                    key={s.id}
                    value={s.id}
                    className="bg-card text-foreground"
                  >
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Center / Right: Date Navigation & + New Booking */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
          {/* Prev / Today / Date Picker / Next */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-background/70 p-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              aria-label={t.biz.calendarPage.prevDay}
              onClick={() => setSelectedDate((d) => shiftDateStr(d, -1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant={isToday ? "secondary" : "ghost"}
              size="sm"
              className={cn(
                "h-8 px-2.5 text-xs font-semibold",
                isToday && "text-primary"
              )}
              onClick={() => setSelectedDate(todayStr)}
            >
              {t.biz.calendarPage.today}
            </Button>

            <label className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary">
              <CalendarDays className="h-3.5 w-3.5 text-primary" />
              <span className="capitalize">{formattedDayHeader}</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                aria-label={t.biz.calendarPage.title}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              aria-label={t.biz.calendarPage.nextDay}
              onClick={() => setSelectedDate((d) => shiftDateStr(d, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9"
              disabled={refreshing}
              onClick={() => void loadDayBookings(true)}
              aria-label="Refresh"
            >
              <RefreshCw
                className={cn("h-4 w-4", refreshing && "animate-spin")}
              />
            </Button>

            <Button
              type="button"
              size="sm"
              className="h-9 px-3.5 font-semibold"
              disabled={barbers.length === 0}
              onClick={handleOpenNewBooking}
            >
              <Plus className="h-4 w-4" />
              {t.biz.calendarPage.newBooking.replace(/^\+\s*/, "")}
            </Button>
          </div>
        </div>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          {t.biz.statusConfirmed}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
          {t.biz.statusPending}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
          {t.biz.statusCompleted}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-zinc-500/70 bg-striped-blocked" />
          {t.biz.statusBlocked}
        </span>
      </div>

      {/* Calendar Body */}
      {loading ? (
        <div className="flex min-h-[420px] items-center justify-center gap-2 rounded-2xl border border-border bg-card/80 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span>{t.biz.common.loading}</span>
        </div>
      ) : barbers.length === 0 ? (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Scissors className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold">
            {t.biz.calendarPage.noBarbersTitle}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {t.biz.calendarPage.noBarbersDesc}
          </p>
          <Button asChild className="mt-5" size="sm">
            <Link href="/biz/barbers">{t.biz.calendarPage.goToBarbers}</Link>
          </Button>
        </div>
      ) : (
        <CalendarGrid
          selectedDate={selectedDate}
          barbers={barbers}
          workingHoursByBarber={workingHoursByBarber}
          bookings={bookings}
          servicesMap={servicesMap}
          onSelectEmptySlot={handleOpenEmptySlot}
          onSelectBooking={setSelectedBooking}
        />
      )}

      {/* Quick Booking & Walk-in Modal */}
      <QuickBookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        shopId={shop.id}
        selectedDate={selectedDate}
        initialBarberId={modalBarberId}
        initialStartTime={modalStartTime}
        barbers={barbers}
        services={services}
        onSuccess={(message) => {
          pushToast("success", message);
          void loadDayBookings(true);
        }}
        onConflictError={(message) => {
          pushToast("error", message);
        }}
      />

      {/* Booking Detail Drawer */}
      <BookingDetailDrawer
        booking={selectedBooking}
        barber={
          selectedBooking?.barber_id
            ? barbersMap[selectedBooking.barber_id]
            : undefined
        }
        servicesMap={servicesMap}
        onClose={() => setSelectedBooking(null)}
        onStatusUpdated={handleStatusUpdated}
        onError={(message) => pushToast("error", message)}
      />

      {/* Floating Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-20 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 md:bottom-6"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md",
                toast.type === "error"
                  ? "border-destructive/60 bg-destructive/95 text-destructive-foreground"
                  : "border-emerald-500/50 bg-card/95 text-emerald-200"
              )}
            >
              {toast.type === "error" ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <span className="flex-1 leading-snug">{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-0.5 opacity-80 transition-opacity hover:opacity-100 cursor-pointer"
                aria-label={t.biz.common.cancel}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
