"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatTashkentDateTime } from "@/lib/uzbekistan/timezone";
import { formatUzPhone } from "@/lib/uzbekistan/phone";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import type { Barber, BookingRecord, Service } from "@/types/database";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function BizCalendarPage() {
  const { locale, t } = useI18n();
  const { user, shop, loading: shopLoading } = useOwnerShop();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [barbersMap, setBarbersMap] = useState<Record<string, Barber>>({});
  const [servicesMap, setServicesMap] = useState<Record<string, Service>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (shopLoading) return;
    if (!shop) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const supabase = createClient();
        const [bookingsRes, barbersRes, servicesRes] = await Promise.all([
          supabase
            .from("bookings")
            .select("*")
            .eq("barbershop_id", shop!.id)
            .order("created_at", { ascending: false })
            .limit(50),
          supabase.from("barbers").select("*").eq("barbershop_id", shop!.id),
          supabase.from("services").select("*").eq("barbershop_id", shop!.id),
        ]);

        if (cancelled) return;

        const bMap: Record<string, Barber> = {};
        for (const b of (barbersRes.data as Barber[] | null) ?? []) {
          bMap[b.id] = b;
        }
        setBarbersMap(bMap);

        const sMap: Record<string, Service> = {};
        for (const s of (servicesRes.data as Service[] | null) ?? []) {
          sMap[s.id] = s;
        }
        setServicesMap(sMap);

        if (!bookingsRes.error && bookingsRes.data) {
          setBookings(bookingsRes.data as BookingRecord[]);
        } else {
          setBookings([]);
        }
      } catch {
        if (!cancelled) setBookings([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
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

  if (!user) return <BizAuthRequiredCard />;
  if (!shop) return <BizCreateShopFirstCard />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t.biz.calendarPage.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.biz.calendarPage.subtitle}
        </p>
      </div>

      <Card className="border-border/80 bg-card/90">
        <CardHeader>
          <CardTitle className="text-lg">{t.biz.calendarPage.allBookings}</CardTitle>
          <CardDescription>{t.biz.upcomingSubtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex min-h-[160px] items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>{t.biz.common.loading}</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <CalendarDays className="h-5 w-5" />
              </div>
              <p className="font-semibold">{t.biz.calendarPage.emptyTitle}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {t.biz.calendarPage.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => {
                const startIso = booking.starts_at ?? booking.start_time;
                const barber = booking.barber_id
                  ? barbersMap[booking.barber_id]
                  : undefined;
                const service = booking.service_id
                  ? servicesMap[booking.service_id]
                  : undefined;
                const price = booking.total_price_uzs ?? booking.price_uzs ?? service?.price_uzs ?? 0;

                return (
                  <div
                    key={booking.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-secondary/35 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          {booking.customer_name || "Client"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {startIso ? formatTashkentDateTime(startIso, locale) : "—"}
                          {service
                            ? ` • ${getLocalizedValue(
                                { uz: service.name_uz, ru: service.name_ru },
                                locale
                              )}`
                            : ""}
                          {barber ? ` • ${barber.name}` : ""}
                          {booking.customer_phone
                            ? ` • ${formatUzPhone(booking.customer_phone)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      {price > 0 && (
                        <span className="text-sm font-semibold text-primary">
                          {formatUZS(price)}
                        </span>
                      )}
                      <Badge
                        variant={
                          booking.status === "confirmed" ? "default" : "outline"
                        }
                      >
                        {booking.status === "confirmed"
                          ? t.biz.statusConfirmed
                          : booking.status === "completed"
                            ? t.biz.statusCompleted
                            : booking.status === "cancelled"
                              ? t.biz.statusCancelled
                              : t.biz.statusPending}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
