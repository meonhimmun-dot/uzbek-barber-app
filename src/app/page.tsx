"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  Clock,
  ArrowRight,
  Sparkles,
  Scissors,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import {
  formatTashkentDateTime,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";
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

const CITIES = {
  uz: ["Toshkent", "Samarqand", "Buxoro", "Namangan", "Andijon"],
  ru: ["Ташкент", "Самарканд", "Бухара", "Наманган", "Андижан"],
  en: ["Tashkent", "Samarkand", "Bukhara", "Namangan", "Andijan"],
};

interface FeaturedShop {
  id: string;
  name: string;
  district: { uz: string; ru: string };
  rating: number;
  reviews: number;
  startingPrice: number;
  nextSlotIso: string;
  specialty: { uz: string; ru: string };
}

const FEATURED_SHOPS: FeaturedShop[] = [
  {
    id: "chorsu-blade",
    name: "Qoraqosh Barber Club",
    district: {
      uz: "Toshkent, Amir Temur shoh ko'chasi",
      ru: "Ташкент, проспект Амира Темура",
    },
    rating: 4.9,
    reviews: 214,
    startingPrice: 120000,
    nextSlotIso: "2026-11-29T10:30:00+05:00",
    specialty: {
      uz: "Skin Fade & Qirollik soqol olish",
      ru: "Skin Fade и королевское бритьё",
    },
  },
  {
    id: "tashkent-gold",
    name: "Oltin Qaychi Lounge",
    district: {
      uz: "Toshkent, Mirzo Ulug'bek tumani",
      ru: "Ташкент, Мирзо-Улугбекский район",
    },
    rating: 4.8,
    reviews: 168,
    startingPrice: 150000,
    nextSlotIso: "2026-11-29T12:00:00+05:00",
    specialty: {
      uz: "Klassik soch olish & VIP parvarish",
      ru: "Классическая стрижка и VIP-уход",
    },
  },
  {
    id: "registan-craft",
    name: "Registon Men's Craft",
    district: {
      uz: "Samarqand, Universitet xiyoboni",
      ru: "Самарканд, Университетский бульвар",
    },
    rating: 4.9,
    reviews: 97,
    startingPrice: 85000,
    nextSlotIso: "2026-11-29T14:15:00+05:00",
    specialty: {
      uz: "Soch + Soqol kompleksi",
      ru: "Комплекс стрижка + борода",
    },
  },
];

export default function HomePage() {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const currentTashkentTime = formatTashkentTime(new Date());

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
              <Badge variant="outline" className="gap-1.5 px-3 py-1 text-muted-foreground">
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

            {/* Search Bar */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card/90 p-2.5 shadow-lg shadow-black/20 sm:flex-row sm:items-center">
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

              <div className="relative sm:w-44">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
                <Input
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  placeholder={t.home.cityPlaceholder}
                  className="border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0"
                />
              </div>

              <Button size="lg" className="w-full sm:w-auto">
                {t.home.searchButton}
              </Button>
            </div>

            {/* Popular Cities */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-muted-foreground">{t.home.popularCities}:</span>
              {CITIES[locale].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground cursor-pointer"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Barbershops */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t.home.featuredSubtitle}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURED_SHOPS.map((shop) => (
            <Card
              key={shop.id}
              className="group flex flex-col justify-between border-border/80 bg-card/90 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
            >
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary ring-1 ring-border">
                    <Scissors className="h-5 w-5" />
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                    <span>{shop.rating.toFixed(1)}</span>
                    <span className="text-muted-foreground">({shop.reviews})</span>
                  </div>
                </div>

                <div>
                  <CardTitle className="text-lg">{shop.name}</CardTitle>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                    <span>{getLocalizedValue(shop.district, locale)}</span>
                  </p>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm text-foreground/90">
                  {getLocalizedValue(shop.specialty, locale)}
                </p>

                <div className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/40 px-3 py-2 text-xs">
                  <span className="text-muted-foreground">{t.home.nextSlot}</span>
                  <span className="font-medium text-foreground">
                    {formatTashkentDateTime(shop.nextSlotIso, locale)}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="flex items-center justify-between border-t border-border/60 pt-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                    {t.home.fromPrice}
                  </span>
                  <span className="text-base font-bold text-primary">
                    {formatUZS(shop.startingPrice)}
                  </span>
                </div>

                <Button asChild size="sm">
                  <Link href="/register">
                    {t.home.bookNow}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Owner CTA */}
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
            <Link href="/biz">
              {t.home.ownerCtaButton}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
