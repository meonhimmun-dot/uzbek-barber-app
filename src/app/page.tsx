"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  Clock,
  ArrowRight,
  Sparkles,
  Scissors,
  Loader2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { isShopSubscriptionExpired } from "@/lib/biz/subscription";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatTashkentTime } from "@/lib/uzbekistan/timezone";
import {
  UZBEKISTAN_CITIES,
  type Barbershop,
  type ReviewRecord,
  type Service,
  type UzbekistanCity,
} from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EnrichedShop {
  shop: Barbershop;
  services: Service[];
  startingPriceUzs: number | null;
  avgRating: number | null;
  reviewCount: number;
  coverUrl: string | null;
}

export default function HomePage() {
  const { locale, t } = useI18n();
  const { user, role } = useCurrentUser();
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<UzbekistanCity | "">("");

  const [shops, setShops] = useState<EnrichedShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTashkentTime, setCurrentTashkentTime] = useState(() =>
    formatTashkentTime(new Date())
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTashkentTime(formatTashkentTime(new Date()));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadMarketplace() {
      setLoading(true);
      try {
        const supabase = createClient();

        // Only display verified barbershops on the public marketplace
        const [shopsRes, servicesRes, reviewsRes] = await Promise.all([
          supabase
            .from("barbershops")
            .select("*")
            .eq("verification_status", "verified")
            .order("created_at", { ascending: false }),
          supabase.from("services").select("*"),
          supabase.from("reviews").select("id, barbershop_id, rating"),
        ]);

        if (cancelled) return;

        const shopRows = (shopsRes.data as Barbershop[] | null) ?? [];
        const serviceRows = (servicesRes.data as Service[] | null) ?? [];
        const reviewRows = !reviewsRes.error
          ? ((reviewsRes.data as Pick<ReviewRecord, "id" | "barbershop_id" | "rating">[] | null) ?? [])
          : [];

        const servicesByShop: Record<string, Service[]> = {};
        for (const svc of serviceRows) {
          if (svc.is_active === false) continue;
          if (!servicesByShop[svc.barbershop_id]) {
            servicesByShop[svc.barbershop_id] = [];
          }
          servicesByShop[svc.barbershop_id].push(svc);
        }

        const reviewsByShop: Record<string, number[]> = {};
        for (const rev of reviewRows) {
          if (!reviewsByShop[rev.barbershop_id]) {
            reviewsByShop[rev.barbershop_id] = [];
          }
          reviewsByShop[rev.barbershop_id].push(rev.rating);
        }

        const enriched: EnrichedShop[] = shopRows.map((shop) => {
          const shopServices = servicesByShop[shop.id] ?? [];
          const prices = shopServices
            .map((s) => s.price_uzs)
            .filter((p) => Number.isFinite(p) && p > 0);
          const startingPriceUzs =
            prices.length > 0 ? Math.min(...prices) : null;

          const ratings = reviewsByShop[shop.id] ?? [];
          const reviewCount = ratings.length;
          const avgRating =
            reviewCount > 0
              ? ratings.reduce((acc, r) => acc + r, 0) / reviewCount
              : shop.rating ?? null;

          const gallery = Array.isArray(shop.gallery_urls)
            ? shop.gallery_urls.filter(Boolean)
            : [];
          const coverUrl = shop.cover_image_url || gallery[0] || null;

          return {
            shop,
            services: shopServices,
            startingPriceUzs,
            avgRating,
            reviewCount,
            coverUrl,
          };
        });

        setShops(enriched);
      } catch {
        if (!cancelled) setShops([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadMarketplace();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredShops = useMemo(() => {
    const q = query.trim().toLowerCase();

    return shops.filter(({ shop, services }) => {
      if (selectedCity && shop.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      if (!q) return true;

      const shopMatches =
        shop.name.toLowerCase().includes(q) ||
        (shop.district ?? "").toLowerCase().includes(q) ||
        (shop.address ?? "").toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q);

      if (shopMatches) return true;

      return services.some(
        (svc) =>
          (svc.name_uz ?? "").toLowerCase().includes(q) ||
          (svc.name_ru ?? "").toLowerCase().includes(q)
      );
    });
  }, [shops, query, selectedCity]);

  const hasFilters = Boolean(query.trim() || selectedCity);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="gap-1.5 px-3 py-1">
                <Sparkles className="h-3 w-3" />
                {t.home.badge}
              </Badge>
              <Badge
                variant="outline"
                className="gap-1.5 px-3 py-1 text-muted-foreground"
              >
                <Clock className="h-3 w-3 text-primary" />
                {t.home.tashkentTimeLabel}: {currentTashkentTime}
              </Badge>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
              {t.home.heroTitle}
            </h1>

            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              {t.home.heroSubtitle}
            </p>

            {/* Live Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                document
                  .getElementById("marketplace-grid")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card/90 p-2.5 shadow-lg shadow-black/20 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  className="border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0"
                />
              </div>

              <div className="hidden h-7 w-px bg-border sm:block" />

              <div className="relative flex items-center sm:w-48">
                <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-primary" />
                <select
                  aria-label={t.home.cityPlaceholder}
                  value={selectedCity}
                  onChange={(e) =>
                    setSelectedCity(e.target.value as UzbekistanCity | "")
                  }
                  className="h-10 w-full appearance-none bg-transparent pl-9 pr-3 text-sm font-medium text-foreground outline-none cursor-pointer"
                >
                  <option value="" className="bg-card text-foreground">
                    {t.home.allCities}
                  </option>
                  {UZBEKISTAN_CITIES.map((cityKey) => (
                    <option
                      key={cityKey}
                      value={cityKey}
                      className="bg-card text-foreground"
                    >
                      {t.biz.cities[cityKey]}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" size="lg" className="w-full sm:w-auto">
                {t.home.searchButton}
              </Button>
            </form>

            {/* Popular Cities Quick Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-muted-foreground">
                {t.home.popularCities}:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCity("")}
                className={cn(
                  "rounded-full border px-3 py-1 transition-colors cursor-pointer",
                  selectedCity === ""
                    ? "border-primary bg-primary/15 font-semibold text-primary"
                    : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                )}
              >
                {t.home.allCities}
              </button>
              {UZBEKISTAN_CITIES.map((cityKey) => (
                <button
                  key={cityKey}
                  type="button"
                  onClick={() =>
                    setSelectedCity((prev) => (prev === cityKey ? "" : cityKey))
                  }
                  className={cn(
                    "rounded-full border px-3 py-1 transition-colors cursor-pointer",
                    selectedCity === cityKey
                      ? "border-primary bg-primary/15 font-semibold text-primary"
                      : "border-border bg-secondary/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  )}
                >
                  {t.biz.cities[cityKey]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Barbershops Grid */}
      <section
        id="marketplace-grid"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? t.home.loadingShops
                : `${filteredShops.length} ${t.home.shopsFound}`}
            </p>
          </div>

          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setSelectedCity("");
              }}
            >
              <X className="h-3.5 w-3.5" />
              {t.home.clearFilters}
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>{t.home.loadingShops}</span>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Scissors className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold">{t.home.noShopsTitle}</h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {t.home.noShopsDesc}
            </p>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setQuery("");
                  setSelectedCity("");
                }}
              >
                {t.home.clearFilters}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredShops.map(
              ({
                shop,
                services,
                startingPriceUzs,
                avgRating,
                reviewCount,
                coverUrl,
              }) => {
                const localizedCity =
                  t.biz.cities[shop.city as UzbekistanCity] ?? shop.city;
                const description = getLocalizedValue(
                  { uz: shop.description_uz, ru: shop.description_ru },
                  locale
                );

                return (
                  <Card
                    key={shop.id}
                    className="group flex flex-col justify-between overflow-hidden border-border/80 bg-card/90 transition-all hover:border-primary/45 hover:shadow-xl hover:shadow-primary/5"
                  >
                    <div>
                      {/* Cover Photo */}
                      <Link
                        href={`/barbershops/${shop.slug}`}
                        className="relative block aspect-[16/10] w-full overflow-hidden bg-secondary/50"
                      >
                        {coverUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={coverUrl}
                            alt={shop.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-secondary via-card to-primary/15 text-primary/70">
                            <Scissors className="h-9 w-9" />
                          </div>
                        )}

                        {/* Rating Badge Overlay */}
                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                          {avgRating ? (
                            <>
                              <span>{avgRating.toFixed(1)}</span>
                              <span className="text-white/70">
                                ({reviewCount})
                              </span>
                            </>
                          ) : (
                            <span>{t.home.noReviewsYet}</span>
                          )}
                        </div>
                      </Link>

                      <CardHeader className="pb-2">
                        <Link href={`/barbershops/${shop.slug}`}>
                          <CardTitle className="text-lg transition-colors group-hover:text-primary">
                            {shop.name}
                          </CardTitle>
                        </Link>
                        <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/80" />
                          <span>
                            {localizedCity}
                            {shop.district ? `, ${shop.district}` : ""}
                            {shop.address ? ` • ${shop.address}` : ""}
                          </span>
                        </p>
                      </CardHeader>

                      <CardContent className="space-y-3 pb-4">
                        {description && (
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {description}
                          </p>
                        )}

                        {services.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {services.slice(0, 3).map((svc) => (
                              <span
                                key={svc.id}
                                className="rounded-md border border-border/70 bg-secondary/50 px-2 py-0.5 text-[11px] text-foreground/85"
                              >
                                {getLocalizedValue(
                                  { uz: svc.name_uz, ru: svc.name_ru },
                                  locale
                                )}
                              </span>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </div>

                    <CardFooter className="flex items-center justify-between border-t border-border/60 pt-4">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                          {t.home.fromPrice}
                        </span>
                        <span className="text-base font-bold text-primary">
                          {startingPriceUzs !== null
                            ? formatUZS(startingPriceUzs)
                            : "—"}
                        </span>
                      </div>

                      {isShopSubscriptionExpired(shop) ? (
                        <Button size="sm" variant="outline" disabled>
                          {t.shopProfile.bookingUnavailableTitle}
                        </Button>
                      ) : (
                        <Button asChild size="sm">
                          <Link href={`/barbershops/${shop.slug}`}>
                            {t.home.bookNow}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                );
              }
            )}
          </div>
        )}
      </section>

      {/* Owner CTA (hidden for logged-in customers) */}
      {!(user && role === "customer") && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-primary/25 bg-gradient-to-br from-card via-card to-primary/10 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl space-y-2">
              <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
                {t.home.ownerCtaTitle}
              </h3>
              <p className="text-sm text-muted-foreground sm:text-base">
                {t.home.ownerCtaSubtitle}
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href={user && role === "owner" ? "/biz" : "/register?role=owner"}>
                {t.home.ownerCtaButton}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      )}
      {/* Footer */}
      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Scissors className="h-3.5 w-3.5 text-primary" />
            <span>{t.brand.name}</span>
          </div>
          <p>© {new Date().getFullYear()} {t.brand.name}. {t.brand.tagline}.</p>
        </div>
      </footer>
    </div>
  );
}
