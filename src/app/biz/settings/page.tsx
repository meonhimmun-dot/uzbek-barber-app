"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  Globe,
  Phone,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { slugifyShopName, useOwnerShop } from "@/lib/biz/use-owner-shop";
import {
  formatUzPhone,
  isValidUzPhone,
  normalizeUzPhone,
} from "@/lib/uzbekistan/phone";
import {
  UZBEKISTAN_CITIES,
  type Barbershop,
  type UzbekistanCity,
} from "@/types/database";
import { BizAuthRequiredCard } from "@/components/biz/shop-guard-card";
import {
  ShopCoverManager,
  ShopGalleryManager,
} from "@/components/biz/shop-gallery-manager";
import { UzPhoneInput } from "@/components/uz-phone-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function BizSettingsPage() {
  const { t } = useI18n();
  const { user, shop, setShop, loading, error: loadError } = useOwnerShop();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [city, setCity] = useState<UzbekistanCity>("Tashkent");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [descriptionUz, setDescriptionUz] = useState("");
  const [descriptionRu, setDescriptionRu] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (shop) {
      setName(shop.name ?? "");
      setSlug(shop.slug ?? "");
      setSlugTouched(true);
      const validCity = UZBEKISTAN_CITIES.includes(shop.city as UzbekistanCity)
        ? (shop.city as UzbekistanCity)
        : "Tashkent";
      setCity(validCity);
      setDistrict(shop.district ?? "");
      setAddress(shop.address ?? "");
      setPhone(shop.phone ? formatUzPhone(shop.phone) : "+998 ");
      setDescriptionUz(shop.description_uz ?? "");
      setDescriptionRu(shop.description_ru ?? "");
    }
  }, [shop]);

  function handleNameChange(nextName: string) {
    setName(nextName);
    if (!slugTouched) {
      setSlug(slugifyShopName(nextName));
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugTouched(true);
    setSlug(
      nextSlug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/-+/g, "-")
    );
  }

  function handleRegenerateSlug() {
    setSlug(slugifyShopName(name));
    setSlugTouched(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;

    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    const cleanedSlug = slugifyShopName(slug || trimmedName);

    if (!trimmedName) {
      setError(t.biz.settingsPage.nameRequired);
      return;
    }

    if (!cleanedSlug) {
      setError(t.biz.settingsPage.slugRequired);
      return;
    }

    const hasPhoneDigits = phone.replace(/\D/g, "").length > 3;
    if (hasPhoneDigits && !isValidUzPhone(phone)) {
      setError(t.auth.phoneInvalid);
      return;
    }

    const normalizedPhone = hasPhoneDigits ? normalizeUzPhone(phone) : null;

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        owner_id: user.id,
        name: trimmedName,
        slug: cleanedSlug,
        city,
        district: district.trim() || null,
        address: address.trim() || null,
        phone: normalizedPhone,
        description_uz: descriptionUz.trim() || null,
        description_ru: descriptionRu.trim() || null,
      };

      if (shop) {
        const { data, error: updateError } = await supabase
          .from("barbershops")
          .update(payload)
          .eq("id", shop.id)
          .eq("owner_id", user.id)
          .select("*")
          .single();

        if (updateError) {
          setError(updateError.message || t.biz.common.genericError);
          return;
        }

        setShop(data as Barbershop);
        setSlug((data as Barbershop).slug);
        setSuccess(t.biz.settingsPage.savedMessage);
      } else {
        const { data, error: insertError } = await supabase
          .from("barbershops")
          .insert(payload)
          .select("*")
          .single();

        if (insertError) {
          setError(insertError.message || t.biz.common.genericError);
          return;
        }

        setShop(data as Barbershop);
        setSlug((data as Barbershop).slug);
        setSlugTouched(true);
        setSuccess(t.biz.settingsPage.createdMessage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.biz.settingsPage.title}
            </h1>
            {!shop && (
              <Badge>{t.biz.settingsPage.onboardingBadge}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.biz.settingsPage.subtitle}
          </p>
        </div>
      </div>

      {/* Shop Cover Image Card */}
      <ShopCoverManager
        shop={shop}
        userId={user.id}
        onShopUpdated={(updatedShop) => setShop(updatedShop)}
      />

      <Card className="border-border/80 bg-card/90">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">
                {shop ? t.biz.settingsPage.editTitle : t.biz.settingsPage.createTitle}
              </CardTitle>
              <CardDescription>
                {shop ? `${t.biz.settingsPage.slugPrefix}${shop.slug}` : t.biz.settingsPage.subtitle}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {(error || loadError) && (
              <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error || loadError}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-3.5 text-sm text-primary">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Name & Slug */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shop-name">{t.biz.settingsPage.nameLabel} *</Label>
                <Input
                  id="shop-name"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder={t.biz.settingsPage.namePlaceholder}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="shop-slug">{t.biz.settingsPage.slugLabel} *</Label>
                  <button
                    type="button"
                    onClick={handleRegenerateSlug}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {t.biz.settingsPage.regenerateSlug}
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 text-xs text-muted-foreground">
                    {t.biz.settingsPage.slugPrefix}
                  </span>
                  <Input
                    id="shop-slug"
                    required
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className="pl-[90px] font-mono text-xs"
                    placeholder="qoraqosh-barber"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t.biz.settingsPage.slugHint}
                </p>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4 rounded-xl border border-border/70 bg-secondary/20 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span>
                  {t.biz.settingsPage.cityLabel} &amp; {t.biz.settingsPage.addressLabel}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="shop-city">{t.biz.settingsPage.cityLabel} *</Label>
                  <select
                    id="shop-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value as UzbekistanCity)}
                    className="flex h-10 w-full rounded-lg border border-input bg-secondary/50 px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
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

                <div className="space-y-2">
                  <Label htmlFor="shop-district">
                    {t.biz.settingsPage.districtLabel}
                  </Label>
                  <Input
                    id="shop-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder={t.biz.settingsPage.districtPlaceholder}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="shop-address">
                    {t.biz.settingsPage.addressLabel}
                  </Label>
                  <Input
                    id="shop-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.biz.settingsPage.addressPlaceholder}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shop-phone" className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {t.biz.settingsPage.phoneLabel}
                  </Label>
                  <UzPhoneInput
                    id="shop-phone"
                    value={phone}
                    onValueChange={setPhone}
                  />
                </div>
              </div>
            </div>

            {/* Bilingual Descriptions */}
            <div className="space-y-4 rounded-xl border border-border/70 bg-secondary/20 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>UZ / RU</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc-uz">
                  {t.biz.settingsPage.descriptionUzLabel}
                </Label>
                <Textarea
                  id="desc-uz"
                  rows={3}
                  value={descriptionUz}
                  onChange={(e) => setDescriptionUz(e.target.value)}
                  placeholder={t.biz.settingsPage.descriptionUzPlaceholder}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc-ru">
                  {t.biz.settingsPage.descriptionRuLabel}
                </Label>
                <Textarea
                  id="desc-ru"
                  rows={3}
                  value={descriptionRu}
                  onChange={(e) => setDescriptionRu(e.target.value)}
                  placeholder={t.biz.settingsPage.descriptionRuPlaceholder}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" size="lg" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.biz.common.saving}
                  </>
                ) : shop ? (
                  t.biz.settingsPage.saveButton
                ) : (
                  t.biz.settingsPage.createButton
                )}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>

      <ShopGalleryManager
        shop={shop}
        userId={user.id}
        onShopUpdated={(updatedShop) => setShop(updatedShop)}
      />
    </div>
  );
}
