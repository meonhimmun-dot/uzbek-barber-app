"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  Image as ImageIcon,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Scissors,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { isShopSubscriptionExpired } from "@/lib/biz/subscription";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatUzPhone } from "@/lib/uzbekistan/phone";
import type {
  Barber,
  BarberWorkingHour,
  Barbershop,
  ReviewRecord,
  Service,
  UzbekistanCity,
} from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingWizard } from "@/components/marketplace/booking-wizard";
import { ShopReviewsSection } from "@/components/marketplace/shop-reviews-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ProfileTab = "services" | "barbers" | "reviews";

interface ShopProfileClientProps {
  slug: string;
}

export function ShopProfileClient({ slug }: ShopProfileClientProps) {
  const { locale, t } = useI18n();

  const [shop, setShop] = useState<Barbershop | null>(null);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [workingHoursByBarber, setWorkingHoursByBarber] = useState<
    Record<string, BarberWorkingHour[]>
  >({});
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<ProfileTab>("services");
  const [preselectedServiceId, setPreselectedServiceId] = useState<
    string | null
  >(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const didAutoScrollRef = useRef(false);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadShopProfile() {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data: shopData } = await supabase
          .from("barbershops")
          .select("*")
          .eq("slug", slug)
          .eq("verification_status", "verified")
          .maybeSingle();

        if (cancelled) return;

        if (!shopData) {
          setShop(null);
          setLoading(false);
          return;
        }

        const loadedShop = shopData as Barbershop;
        setShop(loadedShop);

        const [barbersRes, servicesRes, reviewsRes] = await Promise.all([
          supabase
            .from("barbers")
            .select("*")
            .eq("barbershop_id", loadedShop.id)
            .order("created_at", { ascending: true }),
          supabase
            .from("services")
            .select("*")
            .eq("barbershop_id", loadedShop.id)
            .order("price_uzs", { ascending: true }),
          supabase
            .from("reviews")
            .select("*")
            .eq("barbershop_id", loadedShop.id)
            .order("created_at", { ascending: false }),
        ]);

        if (cancelled) return;

        const activeBarbers = (
          (barbersRes.data as Barber[] | null) ?? []
        ).filter((b) => b.is_active !== false);
        setBarbers(activeBarbers);

        setServices(
          ((servicesRes.data as Service[] | null) ?? []).filter(
            (s) => s.is_active !== false
          )
        );

        setReviews(
          !reviewsRes.error
            ? ((reviewsRes.data as ReviewRecord[] | null) ?? [])
            : []
        );

        if (activeBarbers.length > 0) {
          const { data: hoursRows } = await supabase
            .from("barber_working_hours")
            .select("*")
            .in(
              "barber_id",
              activeBarbers.map((b) => b.id)
            );

          if (!cancelled && hoursRows) {
            const grouped: Record<string, BarberWorkingHour[]> = {};
            for (const row of hoursRows as BarberWorkingHour[]) {
              if (!grouped[row.barber_id]) grouped[row.barber_id] = [];
              grouped[row.barber_id].push(row);
            }
            setWorkingHoursByBarber(grouped);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadShopProfile();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Auto-scroll straight to #booking-section when arriving via ?book=1 (e.g. /b/[slug])
  useEffect(() => {
    if (loading || !shop || didAutoScrollRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("book") === "1") {
      didAutoScrollRef.current = true;
      window.setTimeout(() => {
        document
          .getElementById("booking-section")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }, [loading, shop]);

  const galleryUrls = useMemo(() => {
    if (!shop) return [];
    const list: string[] = [];
    if (shop.cover_image_url) list.push(shop.cover_image_url);
    if (Array.isArray(shop.gallery_urls)) {
      for (const u of shop.gallery_urls) {
        if (u && !list.includes(u)) list.push(u);
      }
    }
    return list;
  }, [shop]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return shop?.rating ?? null;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews, shop?.rating]);

  function scrollToBookingSection() {
    document
      .getElementById("booking-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleQuickSelectService(serviceId: string) {
    setPreselectedServiceId(serviceId);
    scrollToBookingSection();
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10 lg:pb-12">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.shopProfile.backToMarketplace}
        </Link>

        {loading ? (
          <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>{t.biz.common.loading}</span>
          </div>
        ) : !shop ? (
          <Card className="border-border/80 bg-card/90">
            <CardContent className="flex flex-col items-center py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Scissors className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold">{t.shopProfile.notFoundTitle}</h1>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {t.shopProfile.notFoundDesc}
              </p>
              <Button asChild className="mt-5">
                <Link href="/">{t.shopProfile.backToMarketplace}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Shop Header Banner */}
            <div className="rounded-2xl border border-border/80 bg-card/90 p-5 shadow-lg sm:p-7">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {shop.name}
                    </h1>
                    <Badge className="gap-1 px-2.5 py-1">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {avgRating !== null
                        ? `${avgRating.toFixed(1)} (${reviews.length})`
                        : t.home.noReviewsYet}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-primary" />
                      {t.biz.cities[shop.city as UzbekistanCity] ?? shop.city}
                      {shop.district ? `, ${shop.district}` : ""}
                      {shop.address ? ` • ${shop.address}` : ""}
                    </span>

                    {shop.phone && (
                      <a
                        href={`tel:${shop.phone}`}
                        className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
                      >
                        <Phone className="h-4 w-4 text-primary" />
                        {formatUzPhone(shop.phone)}
                      </a>
                    )}
                  </div>

                  {getLocalizedValue(
                    { uz: shop.description_uz, ru: shop.description_ru },
                    locale
                  ) && (
                    <p className="max-w-3xl pt-1 text-sm leading-relaxed text-muted-foreground">
                      {getLocalizedValue(
                        { uz: shop.description_uz, ru: shop.description_ru },
                        locale
                      )}
                    </p>
                  )}
                </div>

                {!isShopSubscriptionExpired(shop) && (
                  <Button
                    type="button"
                    size="lg"
                    className="shrink-0 lg:hidden"
                    onClick={scrollToBookingSection}
                  >
                    <CalendarPlus className="h-4 w-4" />
                    {t.shopProfile.bookNowCta}
                  </Button>
                )}
              </div>

              {/* Photo Gallery Grid */}
              {galleryUrls.length > 0 && (
                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <ImageIcon className="h-3.5 w-3.5 text-primary" />
                    <span>{t.shopProfile.galleryTitle}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {galleryUrls.map((url, index) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className={cn(
                          "group relative overflow-hidden rounded-xl border border-border bg-secondary/40 cursor-pointer",
                          index === 0 && galleryUrls.length >= 3
                            ? "sm:col-span-2 sm:row-span-2 aspect-[16/10] sm:aspect-auto sm:h-full"
                            : "aspect-[4/3]"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`${shop.name} ${index + 1}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Two-Column Content: Tabs on Left + Booking Wizard on Right */}
            <div className="grid w-full max-w-full gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Services / Barbers / Reviews Tabs */}
              <div className="min-w-0 space-y-5 lg:col-span-7">
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-card/80 p-1.5">
                  {(
                    [
                      {
                        id: "services",
                        label: `${t.shopProfile.tabServices} (${services.length})`,
                      },
                      {
                        id: "barbers",
                        label: `${t.shopProfile.tabBarbers} (${barbers.length})`,
                      },
                      {
                        id: "reviews",
                        label: `${t.shopProfile.tabReviews} (${reviews.length})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
                        activeTab === tab.id
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Services */}
                {activeTab === "services" && (
                  <div className="space-y-3">
                    {services.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-border bg-secondary/20 px-6 py-10 text-center text-sm text-muted-foreground">
                        {t.shopProfile.noServices}
                      </div>
                    ) : (
                      services.map((svc) => (
                        <div
                          key={svc.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card/85 p-4 transition-colors hover:border-primary/40 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="font-semibold text-foreground">
                              {getLocalizedValue(
                                { uz: svc.name_uz, ru: svc.name_ru },
                                locale
                              )}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Clock className="h-3.5 w-3.5 text-primary" />
                              {svc.duration_minutes}{" "}
                              {t.biz.servicesPage.minutesShort}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="text-base font-bold text-primary">
                              {formatUZS(svc.price_uzs)}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isShopSubscriptionExpired(shop)}
                              onClick={() => handleQuickSelectService(svc.id)}
                            >
                              <Sparkles className="h-3.5 w-3.5 text-primary" />
                              {t.home.bookNow}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 2: Barbers */}
                {activeTab === "barbers" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {barbers.length === 0 ? (
                      <div className="col-span-full rounded-2xl border border-dashed border-border bg-secondary/20 px-6 py-10 text-center text-sm text-muted-foreground">
                        {t.shopProfile.noBarbers}
                      </div>
                    ) : (
                      barbers.map((barber) => {
                        const bio = getLocalizedValue(
                          { uz: barber.bio_uz, ru: barber.bio_ru },
                          locale
                        );
                        return (
                          <div
                            key={barber.id}
                            className="rounded-xl border border-border/80 bg-card/85 p-4"
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/30">
                                <Scissors className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-semibold text-foreground">
                                  {barber.name}
                                </p>
                                <Badge variant="secondary" className="mt-0.5 text-[11px]">
                                  {t.biz.barbersPage.levels[barber.level ?? "senior"]}
                                </Badge>
                              </div>
                            </div>
                            {bio && (
                              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                                {bio}
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Tab 3: Reviews */}
                {activeTab === "reviews" && (
                  <ShopReviewsSection
                    barbershopId={shop.id}
                    reviews={reviews}
                    onReviewAdded={(newReview) =>
                      setReviews((prev) => [newReview, ...prev])
                    }
                  />
                )}
              </div>

              {/* Right Column: Sticky Interactive Booking Wizard (or Unavailable Card if expired) */}
              <div className="min-w-0 w-full max-w-full lg:sticky lg:top-20 lg:col-span-5">
                {isShopSubscriptionExpired(shop) ? (
                  <Card
                    id="booking-section"
                    className="w-full max-w-full scroll-mt-20 border-amber-500/35 bg-card/95 shadow-xl"
                  >
                    <CardContent className="flex flex-col items-center px-6 py-10 text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30">
                        <Lock className="h-6 w-6" />
                      </div>
                      <h3 className="text-base font-bold text-foreground">
                        {t.shopProfile.bookingUnavailableTitle}
                      </h3>
                      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {t.shopProfile.bookingUnavailableDesc}
                      </p>
                      <Button
                        type="button"
                        disabled
                        variant="outline"
                        className="mt-5 w-full"
                      >
                        {t.shopProfile.bookingUnavailableTitle}
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <BookingWizard
                    shop={shop}
                    barbers={barbers}
                    workingHoursByBarber={workingHoursByBarber}
                    services={services}
                    preselectedServiceId={preselectedServiceId}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />

      {/* Sticky Mobile Bottom CTA */}
      {shop && !isShopSubscriptionExpired(shop) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 shadow-2xl backdrop-blur-md lg:hidden">
          <Button
            type="button"
            size="lg"
            className="w-full font-semibold"
            onClick={scrollToBookingSection}
          >
            <CalendarPlus className="h-4 w-4" />
            {t.shopProfile.bookNowCta}
          </Button>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 rounded-full bg-card/90 p-2 text-foreground hover:bg-secondary cursor-pointer"
            aria-label={t.biz.common.cancel}
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Gallery preview"
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
