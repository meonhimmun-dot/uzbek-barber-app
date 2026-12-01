"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Banknote,
  Scissors,
  Sparkles,
  Clock,
  Loader2,
  MapPin,
  ArrowRight,
  Link2,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  UserX,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";
import {
  formatUzPhone,
  normalizeInternationalPhone,
} from "@/lib/uzbekistan/phone";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import {
  fetchPhonesReputation,
  reportPhoneCompleted,
  reportPhoneStrike,
} from "@/lib/reputation/strikes-client";
import type {
  Barber,
  BookingRecord,
  Service,
  VerifiedPhoneReputation,
} from "@/types/database";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DashboardMetrics {
  activeBarbers: number;
  totalServices: number;
  todayBookings: number;
  todayRevenueUzs: number;
  upcomingBookings: BookingRecord[];
  barbersMap: Record<string, Barber>;
  servicesMap: Record<string, Service>;
}

export default function BizDashboardPage() {
  const { locale, t } = useI18n();
  const { user, shop, loading: shopLoading } = useOwnerShop();

  const [metrics, setMetrics] = useState<DashboardMetrics>({
    activeBarbers: 0,
    totalServices: 0,
    todayBookings: 0,
    todayRevenueUzs: 0,
    upcomingBookings: [],
    barbersMap: {},
    servicesMap: {},
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [copiedBioLink, setCopiedBioLink] = useState(false);
  const [reputationsMap, setReputationsMap] = useState<
    Record<string, VerifiedPhoneReputation>
  >({});
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (shopLoading) return;
    if (!shop) {
      setLoadingStats(false);
      return;
    }

    let cancelled = false;

    async function fetchStats() {
      setLoadingStats(true);
      try {
        const supabase = createClient();

        const [barbersRes, servicesRes, bookingsRes] = await Promise.all([
          supabase.from("barbers").select("*").eq("barbershop_id", shop!.id),
          supabase.from("services").select("*").eq("barbershop_id", shop!.id),
          supabase
            .from("bookings")
            .select("*")
            .eq("barbershop_id", shop!.id)
            .order("created_at", { ascending: false })
            .limit(100),
        ]);

        if (cancelled) return;

        const barbersList = (barbersRes.data as Barber[] | null) ?? [];
        const servicesList = (servicesRes.data as Service[] | null) ?? [];
        const bookingsList = !bookingsRes.error
          ? ((bookingsRes.data as BookingRecord[] | null) ?? [])
          : [];

        const barbersMap: Record<string, Barber> = {};
        for (const b of barbersList) {
          barbersMap[b.id] = b;
        }

        const servicesMap: Record<string, Service> = {};
        for (const s of servicesList) {
          servicesMap[s.id] = s;
        }

        const activeBarbers = barbersList.filter(
          (b) => b.is_active !== false
        ).length;
        const totalServices = servicesList.length;

        const todayKey = formatTashkentDate(new Date(), "yyyy-MM-dd", "en");
        const nowMs = Date.now();

        let todayBookings = 0;
        let todayRevenueUzs = 0;

        for (const booking of bookingsList) {
          const timestamp =
            booking.starts_at ?? booking.start_time ?? booking.created_at;
          if (!timestamp) continue;

          const bookingDayKey = formatTashkentDate(
            timestamp,
            "yyyy-MM-dd",
            "en"
          );
          if (bookingDayKey === todayKey && booking.status !== "cancelled") {
            todayBookings += 1;
            const servicePrice = booking.service_id
              ? servicesMap[booking.service_id]?.price_uzs ?? 0
              : 0;
            todayRevenueUzs +=
              booking.total_price_uzs ?? booking.price_uzs ?? servicePrice;
          }
        }

        const upcomingBookings = bookingsList
          .filter((b) => {
            if (b.status === "cancelled" || b.status === "blocked") return false;
            const ts = b.starts_at ?? b.start_time;
            if (!ts) return false;
            const ms = new Date(ts).getTime();
            return Number.isFinite(ms) && ms >= nowMs - 24 * 60 * 60 * 1000;
          })
          .sort((a, b) => {
            const ta = new Date(a.starts_at ?? a.start_time ?? 0).getTime();
            const tb = new Date(b.starts_at ?? b.start_time ?? 0).getTime();
            return ta - tb;
          })
          .slice(0, 12);

        const phonesToCheck = upcomingBookings
          .map((b) => b.customer_phone)
          .filter((p): p is string => Boolean(p));

        if (phonesToCheck.length > 0) {
          const reps = await fetchPhonesReputation(phonesToCheck);
          if (!cancelled) setReputationsMap(reps);
        }

        setMetrics({
          activeBarbers,
          totalServices,
          todayBookings,
          todayRevenueUzs,
          upcomingBookings,
          barbersMap,
          servicesMap,
        });
      } catch {
        // Keep zeroed defaults if an error occurs
      } finally {
        if (!cancelled) setLoadingStats(false);
      }
    }

    void fetchStats();
    return () => {
      cancelled = true;
    };
  }, [shop, shopLoading]);

  if (shopLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{t.biz.common.loading}</span>
      </div>
    );
  }

  if (!user) {
    return <BizAuthRequiredCard />;
  }

  if (!shop) {
    return <BizCreateShopFirstCard />;
  }

  const stats = [
    {
      label: t.biz.todayBookings,
      value: loadingStats ? "…" : String(metrics.todayBookings),
      icon: CalendarDays,
      href: "/biz/calendar",
    },
    {
      label: t.biz.todayRevenue,
      value: loadingStats ? "…" : formatUZS(metrics.todayRevenueUzs),
      icon: Banknote,
      href: "/biz/calendar",
    },
    {
      label: t.biz.activeBarbers,
      value: loadingStats ? "…" : String(metrics.activeBarbers),
      icon: Scissors,
      href: "/biz/barbers",
    },
    {
      label: t.biz.totalServices,
      value: loadingStats ? "…" : String(metrics.totalServices),
      icon: Sparkles,
      href: "/biz/services",
    },
  ];

  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://bronim.vercel.app"
  ).replace(/\/+$/, "");
  const directBookingUrl = `${baseUrl}/b/${shop.slug}`;

  async function handleQuickBookingStatus(
    apt: BookingRecord,
    nextStatus: "completed" | "no_show"
  ) {
    if (updatingBookingId) return;
    setUpdatingBookingId(apt.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("bookings")
        .update({ status: nextStatus })
        .eq("id", apt.id);

      if (error) return;

      if (apt.customer_phone) {
        const updatedRep =
          nextStatus === "no_show"
            ? await reportPhoneStrike(apt.customer_phone)
            : await reportPhoneCompleted(apt.customer_phone);

        if (updatedRep) {
          setReputationsMap((prev) => ({
            ...prev,
            [updatedRep.phone]: updatedRep,
          }));
        }
      }

      setMetrics((prev) => ({
        ...prev,
        upcomingBookings: prev.upcomingBookings.map((b) =>
          b.id === apt.id ? { ...b, status: nextStatus } : b
        ),
      }));
    } finally {
      setUpdatingBookingId(null);
    }
  }

  async function handleCopyBioLink() {
    try {
      await navigator.clipboard.writeText(directBookingUrl);
      setCopiedBioLink(true);
      window.setTimeout(() => setCopiedBioLink(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {shop.name || t.biz.welcomeTitle}
            </h1>
            <Badge variant="outline" className="gap-1 text-xs">
              <MapPin className="h-3 w-3 text-primary" />
              {shop.city}
              {shop.district ? `, ${shop.district}` : ""}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.biz.welcomeSubtitle}
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/biz/settings">
            {t.biz.settings}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      {/* Direct Booking Link Card (Instagram Bio / Telegram) */}
      <Card className="border-primary/35 bg-gradient-to-br from-card via-card to-primary/10 shadow-sm">
        <CardContent className="flex flex-col gap-3.5 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                <Link2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground sm:text-base">
                  {t.biz.bioLink.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {t.biz.bioLink.helper}
                </p>
              </div>
            </div>
            {copiedBioLink && (
              <Badge className="shrink-0 gap-1 border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                <Check className="h-3 w-3" />
                {t.biz.bioLink.copied}
              </Badge>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center rounded-xl border border-border bg-background/80 px-3.5 py-2.5">
              <code className="truncate font-mono text-xs font-medium text-primary sm:text-sm">
                {directBookingUrl}
              </code>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopyBioLink()}
                className="flex-1 sm:flex-none"
              >
                {copiedBioLink ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    {t.biz.bioLink.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.biz.bioLink.copyButton}
                  </>
                )}
              </Button>

              <Button asChild size="sm" variant="outline">
                <Link
                  href={`/b/${shop.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.biz.bioLink.openPreview}
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="group block">
              <Card className="h-full bg-card/90 transition-colors group-hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription className="text-xs font-medium">
                    {stat.label}
                  </CardDescription>
                  <Icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight">
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Upcoming Bookings */}
      <Card className="bg-card/90">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{t.biz.upcomingTitle}</CardTitle>
            <CardDescription>{t.biz.upcomingSubtitle}</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/biz/calendar">
              {t.biz.calendar}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingStats ? (
            <div className="flex min-h-[120px] items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>{t.biz.common.loading}</span>
            </div>
          ) : metrics.upcomingBookings.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border/80 bg-secondary/20 py-10 text-center">
              <CalendarDays className="mb-2.5 h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-semibold">
                {t.biz.noUpcomingBookings}
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                {t.biz.noUpcomingBookingsDesc}
              </p>
            </div>
          ) : (
            metrics.upcomingBookings.map((apt) => {
              const startIso = apt.starts_at ?? apt.start_time;
              const barber = apt.barber_id
                ? metrics.barbersMap[apt.barber_id]
                : undefined;
              const service = apt.service_id
                ? metrics.servicesMap[apt.service_id]
                : undefined;
              const priceUzs =
                apt.total_price_uzs ?? apt.price_uzs ?? service?.price_uzs ?? 0;
              const normalizedPhone = apt.customer_phone
                ? normalizeInternationalPhone(apt.customer_phone)
                : "";
              const strikeCount = normalizedPhone
                ? reputationsMap[normalizedPhone]?.strike_count ?? 0
                : 0;
              const hasPassed =
                Boolean(startIso) &&
                new Date(startIso!).getTime() <= Date.now();
              const canMarkOutcome =
                hasPassed &&
                (apt.status === "confirmed" || apt.status === "pending");

              return (
                <div
                  key={apt.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-secondary/35 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                      <Clock className="mb-0.5 h-3 w-3" />
                      <span className="text-xs font-bold">
                        {startIso ? formatTashkentTime(startIso) : "--:--"}
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">
                          {apt.customer_name || "Client"}
                        </p>
                        {strikeCount > 0 && (
                          <span
                            className={
                              strikeCount === 1
                                ? "inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                                : "inline-flex items-center rounded-full border border-rose-500/45 bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-800 dark:text-rose-300"
                            }
                          >
                            {strikeCount === 1
                              ? t.reputation.oneNoShowBadge
                              : `🚨 ${strikeCount} ${t.reputation.multiNoShowSuffix}`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {service
                          ? getLocalizedValue(
                              { uz: service.name_uz, ru: service.name_ru },
                              locale
                            )
                          : "—"}
                        {barber ? ` • ${barber.name}` : ""}
                        {apt.customer_phone
                          ? ` • ${formatUzPhone(apt.customer_phone)}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    {priceUzs > 0 && (
                      <span className="text-sm font-semibold text-primary">
                        {formatUZS(priceUzs)}
                      </span>
                    )}

                    {canMarkOutcome && (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={updatingBookingId === apt.id}
                          onClick={() =>
                            void handleQuickBookingStatus(apt, "completed")
                          }
                          className="h-7 gap-1 px-2 text-xs border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.reputation.markComplete}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={updatingBookingId === apt.id}
                          onClick={() =>
                            void handleQuickBookingStatus(apt, "no_show")
                          }
                          className="h-7 gap-1 px-2 text-xs border-rose-500/40 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          {t.reputation.markNoShow}
                        </Button>
                      </div>
                    )}

                    <Badge
                      variant={
                        apt.status === "confirmed" ? "default" : "outline"
                      }
                    >
                      {apt.status === "confirmed"
                        ? t.biz.statusConfirmed
                        : apt.status === "completed"
                          ? t.biz.statusCompleted
                          : apt.status === "no_show"
                            ? t.biz.statusNoShow
                            : t.biz.statusPending}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
