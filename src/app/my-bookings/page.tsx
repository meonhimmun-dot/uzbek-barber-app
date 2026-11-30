"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Scissors,
  Store,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";
import {
  getBookingEndIso,
  getBookingStartIso,
} from "@/lib/biz/calendar-utils";
import type { Barber, Barbershop, BookingRecord } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function MyBookingsPage() {
  const { locale, t } = useI18n();
  const { user, loading: authLoading } = useCurrentUser();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [shopsMap, setShopsMap] = useState<Record<string, Barbershop>>({});
  const [barbersMap, setBarbersMap] = useState<Record<string, Barber>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadBookings() {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data: bookingRows } = await supabase
          .from("bookings")
          .select("*")
          .eq("customer_id", user!.id)
          .order("start_time", { ascending: false })
          .limit(50);

        if (cancelled) return;
        const list = (bookingRows as BookingRecord[] | null) ?? [];
        setBookings(list);

        const shopIds = Array.from(
          new Set(list.map((b) => b.barbershop_id).filter(Boolean))
        );
        const barberIds = Array.from(
          new Set(
            list.map((b) => b.barber_id).filter((id): id is string => Boolean(id))
          )
        );

        const [shopsRes, barbersRes] = await Promise.all([
          shopIds.length > 0
            ? supabase.from("barbershops").select("*").in("id", shopIds)
            : Promise.resolve({ data: [] }),
          barberIds.length > 0
            ? supabase.from("barbers").select("*").in("id", barberIds)
            : Promise.resolve({ data: [] }),
        ]);

        if (cancelled) return;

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
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadBookings();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.myBookingsPage.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.myBookingsPage.subtitle}
          </p>
        </div>

        {authLoading || loading ? (
          <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>{t.biz.common.loading}</span>
          </div>
        ) : !user ? (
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
          <div className="space-y-3">
            {bookings.map((booking) => {
              const startIso = getBookingStartIso(booking);
              const endIso = getBookingEndIso(booking);
              const shop = shopsMap[booking.barbershop_id];
              const barber = booking.barber_id
                ? barbersMap[booking.barber_id]
                : undefined;
              const price = booking.total_price_uzs ?? booking.price_uzs ?? 0;

              return (
                <Card
                  key={booking.id}
                  className="border-border/80 bg-card/90 transition-colors hover:border-primary/40"
                >
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Store className="h-4 w-4 text-primary" />
                        {shop ? (
                          <Link
                            href={`/barbershops/${shop.slug}`}
                            className="font-semibold text-foreground hover:text-primary hover:underline"
                          >
                            {shop.name}
                          </Link>
                        ) : (
                          <span className="font-semibold">Barbershop</span>
                        )}
                        <Badge
                          variant={
                            booking.status === "confirmed"
                              ? "default"
                              : "outline"
                          }
                        >
                          {booking.status === "confirmed"
                            ? t.biz.statusConfirmed
                            : booking.status === "completed"
                              ? t.biz.statusCompleted
                              : booking.status === "cancelled"
                                ? t.biz.statusCancelled
                                : booking.status === "no_show"
                                  ? t.biz.statusNoShow
                                  : t.biz.statusPending}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {startIso && (
                          <span className="inline-flex items-center gap-1.5 text-foreground/90">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {formatTashkentDate(startIso, "EEE, d MMM yyyy", locale)}
                            {" • "}
                            {formatTashkentTime(startIso)}
                            {endIso ? `–${formatTashkentTime(endIso)}` : ""}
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
                    </div>

                    {price > 0 && (
                      <div className="text-base font-bold text-primary">
                        {formatUZS(price)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
