"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Store,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  Globe,
  Phone,
  ShieldCheck,
  Link2,
  Upload,
  FileCheck2,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { slugifyShopName, useOwnerShop } from "@/lib/biz/use-owner-shop";
import { sendTelegramNotification } from "@/lib/notifications/telegram";
import {
  formatInternationalPhone,
  isValidInternationalPhone,
  normalizeInternationalPhone,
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
import { PhoneInput } from "@/components/phone-input";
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

const BUCKET_NAME = "shop-photos";

function sanitizeFilename(name: string): string {
  const lastDot = name.lastIndexOf(".");
  const rawExt =
    lastDot > 0
      ? name
          .slice(lastDot + 1)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
      : "";
  const ext = rawExt || "jpg";
  const rawStem = lastDot > 0 ? name.slice(0, lastDot) : name;
  const cleanStem = rawStem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${cleanStem || "proof"}.${ext}`;
}

export default function BizSettingsPage() {
  const { t } = useI18n();
  const { role, loading: roleLoading } = useCurrentUser();
  const { user, shop, setShop, loading, error: loadError } = useOwnerShop();
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [city, setCity] = useState<UzbekistanCity>("Tashkent");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [socialOrMapLink, setSocialOrMapLink] = useState("");
  const [verificationProofUrl, setVerificationProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [telegramChatId, setTelegramChatId] = useState("");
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
      setPhone(shop.phone ? formatInternationalPhone(shop.phone) : "+998 ");
      setSocialOrMapLink(shop.social_or_map_link ?? "");
      setVerificationProofUrl(
        shop.verification_proof_url ?? shop.cover_image_url ?? ""
      );
      setTelegramChatId(shop.telegram_chat_id ?? "");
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

  async function handleProofUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setError(null);
    setUploadingProof(true);
    try {
      const supabase = createClient();
      const safeName = sanitizeFilename(file.name);
      const folder = shop ? shop.id : `verification-${user.id}`;
      const path = `${folder}/proof-${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadErr) {
        setError(
          `${t.biz.settingsPage.uploadError} (Storage upload: ${uploadErr.message})`
        );
        return;
      }

      const { data: pub } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(path);

      if (pub?.publicUrl) {
        setVerificationProofUrl(pub.publicUrl);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.biz.settingsPage.uploadError
      );
    } finally {
      setUploadingProof(false);
      if (proofInputRef.current) {
        proofInputRef.current.value = "";
      }
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || role !== "owner") return;

    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    const cleanedSlug = slugifyShopName(slug || trimmedName);
    const trimmedAddress = address.trim();
    const trimmedSocialLink = socialOrMapLink.trim();
    const trimmedProofUrl = verificationProofUrl.trim();

    if (!trimmedName) {
      setError(t.biz.settingsPage.nameRequired);
      return;
    }

    if (!cleanedSlug) {
      setError(t.biz.settingsPage.slugRequired);
      return;
    }

    if (!trimmedAddress) {
      setError(t.biz.settingsPage.addressRequired);
      return;
    }

    if (!isValidInternationalPhone(phone)) {
      setError(t.biz.settingsPage.phoneRequired);
      return;
    }

    if (!trimmedSocialLink) {
      setError(t.biz.settingsPage.socialLinkRequired);
      return;
    }

    if (!shop && !trimmedProofUrl) {
      setError(t.biz.settingsPage.proofPhotoRequired);
      return;
    }

    const normalizedPhone = normalizeInternationalPhone(phone);

    setSaving(true);
    try {
      const supabase = createClient();
      const basePayload = {
        owner_id: user.id,
        name: trimmedName,
        slug: cleanedSlug,
        city,
        district: district.trim() || null,
        address: trimmedAddress,
        phone: normalizedPhone,
        social_or_map_link: trimmedSocialLink,
        verification_proof_url: trimmedProofUrl || null,
        telegram_chat_id: telegramChatId.trim() || null,
        description_uz: descriptionUz.trim() || null,
        description_ru: descriptionRu.trim() || null,
      };

      if (shop) {
        const { data, error: updateError } = await supabase
          .from("barbershops")
          .update(basePayload)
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
          .insert({
            ...basePayload,
            verification_status: "pending",
            subscription_status: "trial",
          })
          .select("*")
          .single();

        if (insertError) {
          setError(insertError.message || t.biz.common.genericError);
          return;
        }

        const createdShop = data as Barbershop;
        setShop(createdShop);
        setSlug(createdShop.slug);
        setSlugTouched(true);
        setSuccess(t.biz.settingsPage.createdMessage);

        void sendTelegramNotification({
          event: "new_shop",
          shopId: createdShop.id,
          shopName: createdShop.name,
          city: createdShop.city,
          phone: createdShop.phone,
          socialOrMapLink: createdShop.social_or_map_link,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setSaving(false);
    }
  }

  if (loading || roleLoading) {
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

  // Strictly prevent customers from seeing the Create Barbershop form
  if (role !== "owner") {
    return null;
  }

  const verificationBadge =
    shop?.verification_status === "verified" ? (
      <Badge className="border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
        {t.biz.settingsPage.verifiedBadge}
      </Badge>
    ) : shop?.verification_status === "rejected" ? (
      <Badge className="border-destructive/40 bg-destructive/15 text-destructive">
        {t.biz.settingsPage.rejectedBadge}
      </Badge>
    ) : shop ? (
      <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-300">
        {t.biz.settingsPage.pendingBadge}
      </Badge>
    ) : (
      <Badge>{t.biz.settingsPage.onboardingBadge}</Badge>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.biz.settingsPage.title}
            </h1>
            {verificationBadge}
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
                {shop
                  ? `${t.biz.settingsPage.slugPrefix}${shop.slug}`
                  : t.biz.settingsPage.subtitle}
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
                    className="pl-[82px] font-mono text-xs"
                    placeholder="qoraqosh-barber"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t.biz.settingsPage.slugHint}
                </p>
              </div>
            </div>

            {/* Location & Phone */}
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
                    {t.biz.settingsPage.addressLabel} *
                  </Label>
                  <Input
                    id="shop-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.biz.settingsPage.addressPlaceholder}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shop-phone" className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {t.biz.settingsPage.phoneLabel} *
                  </Label>
                  <PhoneInput
                    id="shop-phone"
                    required
                    value={phone}
                    onValueChange={setPhone}
                  />
                </div>
              </div>
            </div>

            {/* Business Verification Section */}
            <div className="space-y-4 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {t.biz.settingsPage.verificationSectionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t.biz.settingsPage.verificationSectionDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="social-map-link"
                  className="flex items-center gap-1.5"
                >
                  <Link2 className="h-3.5 w-3.5 text-primary" />
                  {t.biz.settingsPage.socialLinkLabel} *
                </Label>
                <Input
                  id="social-map-link"
                  required
                  value={socialOrMapLink}
                  onChange={(e) => setSocialOrMapLink(e.target.value)}
                  placeholder={t.biz.settingsPage.socialLinkPlaceholder}
                />
                <p className="text-[11px] text-muted-foreground">
                  {t.biz.settingsPage.socialLinkHint}
                </p>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5 text-primary" />
                  {t.biz.settingsPage.proofPhotoLabel} {!shop ? "*" : ""}
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  {t.biz.settingsPage.proofPhotoHint}
                </p>

                <input
                  ref={proofInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleProofUpload}
                  className="hidden"
                />

                {verificationProofUrl ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/80 p-3 sm:flex-row sm:items-center">
                    <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={verificationProofUrl}
                        alt="Verification proof"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.biz.common.saved}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={uploadingProof}
                        onClick={() => proofInputRef.current?.click()}
                        className="w-fit"
                      >
                        {uploadingProof ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            {t.biz.settingsPage.uploading}
                          </>
                        ) : (
                          <>
                            <Upload className="h-3.5 w-3.5" />
                            {t.biz.settingsPage.replaceProofPhoto}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingProof}
                    onClick={() => proofInputRef.current?.click()}
                    className="w-full border-dashed border-primary/40 py-6"
                  >
                    {uploadingProof ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t.biz.settingsPage.uploading}
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-primary" />
                        {t.biz.settingsPage.uploadProofPhoto}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Telegram Notifications */}
            <div className="space-y-3 rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
              <div className="flex items-start gap-2.5">
                <Send className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    {t.biz.settingsPage.telegramSectionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t.biz.settingsPage.telegramSectionDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="telegram-chat-id">
                  {t.biz.settingsPage.telegramChatIdLabel}
                </Label>
                <Input
                  id="telegram-chat-id"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder={t.biz.settingsPage.telegramChatIdPlaceholder}
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-1 rounded-lg border border-border/70 bg-card/60 p-3 text-[11px] text-muted-foreground">
                <p>{t.biz.settingsPage.telegramStep1}</p>
                <p>{t.biz.settingsPage.telegramStep2}</p>
                <p>{t.biz.settingsPage.telegramStep3}</p>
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

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t.legal.onboardingConsentPrefix}{" "}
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

              <Button
                type="submit"
                size="lg"
                disabled={saving || uploadingProof}
                className="shrink-0"
              >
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
