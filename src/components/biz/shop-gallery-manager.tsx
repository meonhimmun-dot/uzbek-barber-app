"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import type { Barbershop } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const BUCKET_NAME = "shop-photos";

interface ShopPhotoSectionProps {
  shop: Barbershop | null;
  userId: string;
  onShopUpdated: (shop: Barbershop) => void;
}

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
  return `${cleanStem || "photo"}.${ext}`;
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (typeof err === "object" && err !== null) {
    const obj = err as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      error_description?: unknown;
    };
    const parts = [
      obj.message,
      obj.details,
      obj.hint,
      obj.error_description,
    ].filter(
      (v): v is string => typeof v === "string" && v.trim().length > 0
    );
    if (parts.length > 0) {
      return parts.join(" — ");
    }
  }
  if (typeof err === "string" && err.trim().length > 0) {
    return err.trim();
  }
  return "";
}

function extractStoragePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
}

function normalizeGalleryList(shop: Barbershop | null): string[] {
  if (!shop) return [];
  const raw: string[] = [];

  if (Array.isArray(shop.gallery_urls)) {
    for (const item of shop.gallery_urls) {
      if (typeof item === "string" && item.trim()) {
        raw.push(item.trim());
      }
    }
  }

  if (shop.cover_image_url && shop.cover_image_url.trim()) {
    const cover = shop.cover_image_url.trim();
    if (!raw.includes(cover)) {
      raw.unshift(cover);
    }
  }

  return Array.from(new Set(raw));
}

async function updateShopPhotoColumns(
  shop: Barbershop,
  userId: string,
  nextGallery: string[],
  nextCover: string | null
): Promise<Barbershop> {
  const supabase = createClient();

  const { data, error: updateError } = await supabase
    .from("barbershops")
    .update({
      gallery_urls: nextGallery,
      cover_image_url: nextCover,
    })
    .eq("id", shop.id)
    .eq("owner_id", userId)
    .select("*")
    .single();

  if (updateError) {
    const msg = `${updateError.message ?? ""} ${updateError.details ?? ""}`.toLowerCase();

    // Fallback if gallery_urls column does not exist yet
    if (msg.includes("gallery_urls")) {
      const { data: coverOnly, error: coverErr } = await supabase
        .from("barbershops")
        .update({ cover_image_url: nextCover })
        .eq("id", shop.id)
        .eq("owner_id", userId)
        .select("*")
        .single();
      if (coverErr) {
        throw new Error(
          `Database update (barbershops.cover_image_url): ${extractErrorMessage(coverErr)}`
        );
      }
      return coverOnly as Barbershop;
    }

    // Fallback if cover_image_url column does not exist yet
    if (msg.includes("cover_image_url")) {
      const { data: galleryOnly, error: galleryErr } = await supabase
        .from("barbershops")
        .update({ gallery_urls: nextGallery })
        .eq("id", shop.id)
        .eq("owner_id", userId)
        .select("*")
        .single();
      if (galleryErr) {
        throw new Error(
          `Database update (barbershops.gallery_urls): ${extractErrorMessage(galleryErr)}`
        );
      }
      return galleryOnly as Barbershop;
    }

    throw new Error(
      `Database update (barbershops): ${extractErrorMessage(updateError)}`
    );
  }

  return data as Barbershop;
}

/**
 * Dedicated Shop Cover Image card displayed at the top of /biz/settings.
 * Bound directly to `barbershops.cover_image_url`.
 */
export function ShopCoverManager({
  shop,
  userId,
  onShopUpdated,
}: ShopPhotoSectionProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!shop) return null;

  const currentCoverUrl = shop.cover_image_url?.trim() || null;

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !shop) return;

    setError(null);
    setSuccess(null);
    setUploading(true);

    try {
      const supabase = createClient();
      const safeName = sanitizeFilename(file.name);
      const path = `${shop.id}/cover-${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadErr) {
        throw new Error(
          `Storage upload (${BUCKET_NAME}): ${extractErrorMessage(uploadErr)}`
        );
      }

      const { data: pub } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(path);

      if (!pub?.publicUrl) {
        throw new Error("Could not generate public URL for uploaded cover.");
      }

      const existingGallery = normalizeGalleryList(shop);
      const nextGallery = [
        pub.publicUrl,
        ...existingGallery.filter((u) => u !== pub.publicUrl),
      ];

      const updatedShop = await updateShopPhotoColumns(
        shop,
        userId,
        nextGallery,
        pub.publicUrl
      );
      onShopUpdated(updatedShop);
      setSuccess(t.biz.settingsPage.coverUpdated);
    } catch (err) {
      const detail = extractErrorMessage(err);
      setError(
        detail
          ? `${t.biz.settingsPage.uploadError} (${detail})`
          : t.biz.settingsPage.uploadError
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemoveCover() {
    if (!shop || !currentCoverUrl || removing) return;

    setError(null);
    setSuccess(null);
    setRemoving(true);

    try {
      const supabase = createClient();
      const storagePath = extractStoragePathFromPublicUrl(currentCoverUrl);
      if (storagePath) {
        // Best-effort storage cleanup; still clear DB column even if object was already removed
        await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      }

      const nextGallery = normalizeGalleryList(shop).filter(
        (u) => u !== currentCoverUrl
      );

      const updatedShop = await updateShopPhotoColumns(
        shop,
        userId,
        nextGallery,
        null
      );
      onShopUpdated(updatedShop);
      setSuccess(t.biz.settingsPage.coverRemoved);
    } catch (err) {
      const detail = extractErrorMessage(err);
      setError(
        detail
          ? `${t.biz.common.genericError} (${detail})`
          : t.biz.common.genericError
      );
    } finally {
      setRemoving(false);
    }
  }

  return (
    <Card className="border-border/80 bg-card/90">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg">
              {t.biz.settingsPage.coverTitle}
            </CardTitle>
            <CardDescription>
              {t.biz.settingsPage.coverSubtitle}
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            disabled={uploading || removing}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.biz.settingsPage.uploading}
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                {currentCoverUrl
                  ? t.biz.settingsPage.replaceCover
                  : t.biz.settingsPage.uploadCover}
              </>
            )}
          </Button>

          {currentCoverUrl && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={uploading || removing}
              onClick={handleRemoveCover}
              className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {removing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {t.biz.settingsPage.removeCover}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {currentCoverUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-border bg-background">
            <div className="aspect-[16/7] w-full overflow-hidden bg-secondary/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentCoverUrl}
                alt={shop.name}
                className="h-full w-full object-cover"
              />
            </div>
            <Badge className="absolute top-3 left-3 gap-1 bg-primary text-primary-foreground shadow-md">
              <Star className="h-3 w-3 fill-current" />
              {t.biz.settingsPage.coverBadge}
            </Badge>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex aspect-[16/6] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/80 bg-secondary/20 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-secondary/35 cursor-pointer"
          >
            <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Camera className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {t.biz.settingsPage.uploadCover}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t.biz.settingsPage.noCoverYet}
            </p>
          </button>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Multi-photo Shop Gallery & Promotional Photos section.
 * Syncs with `barbershops.gallery_urls`, `barbershops.cover_image_url`, and Storage bucket `shop-photos`.
 */
export function ShopGalleryManager({
  shop,
  userId,
  onShopUpdated,
}: ShopPhotoSectionProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [bucketUrls, setBucketUrls] = useState<string[]>([]);
  const [loadingBucket, setLoadingBucket] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyUrl, setBusyUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Also list files already in shop-photos/{shop.id}/ so previously uploaded images are never lost
  useEffect(() => {
    if (!shop?.id) {
      setBucketUrls([]);
      return;
    }

    let cancelled = false;
    async function loadStoragePhotos() {
      setLoadingBucket(true);
      try {
        const supabase = createClient();
        const { data: files, error: listErr } = await supabase.storage
          .from(BUCKET_NAME)
          .list(shop!.id, {
            limit: 100,
            sortBy: { column: "created_at", order: "desc" },
          });

        if (cancelled || listErr || !files) return;

        const urls: string[] = [];
        for (const item of files) {
          if (!item.name || item.name.startsWith(".")) continue;
          const { data: pub } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(`${shop!.id}/${item.name}`);
          if (pub?.publicUrl) {
            urls.push(pub.publicUrl);
          }
        }
        setBucketUrls(urls);
      } finally {
        if (!cancelled) setLoadingBucket(false);
      }
    }

    void loadStoragePhotos();
    return () => {
      cancelled = true;
    };
  }, [shop?.id]);

  const galleryUrls = useMemo(() => {
    const dbList = normalizeGalleryList(shop);
    const merged = [...dbList];
    for (const u of bucketUrls) {
      if (!merged.includes(u)) merged.push(u);
    }
    return merged;
  }, [shop, bucketUrls]);

  const coverUrl = shop?.cover_image_url?.trim() || null;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !shop) return;

    setError(null);
    setSuccess(null);
    setUploading(true);

    try {
      const supabase = createClient();
      const uploadedUrls: string[] = [];

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const safeName = sanitizeFilename(file.name);
        const path = `${shop.id}/${Date.now()}-${safeName}`;

        const { error: uploadErr } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadErr) {
          throw new Error(
            `Storage upload (${BUCKET_NAME}): ${extractErrorMessage(uploadErr)}`
          );
        }

        const { data: pub } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(path);

        if (pub?.publicUrl) {
          uploadedUrls.push(pub.publicUrl);
        }
      }

      if (uploadedUrls.length > 0) {
        const nextGallery = Array.from(
          new Set([...galleryUrls, ...uploadedUrls])
        );
        const nextCover = coverUrl || uploadedUrls[0] || null;
        const updatedShop = await updateShopPhotoColumns(
          shop,
          userId,
          nextGallery,
          nextCover
        );
        setBucketUrls((prev) => Array.from(new Set([...uploadedUrls, ...prev])));
        onShopUpdated(updatedShop);
        setSuccess(t.biz.settingsPage.gallerySaved);
      }
    } catch (err) {
      const detail = extractErrorMessage(err);
      setError(
        detail
          ? `${t.biz.settingsPage.uploadError} (${detail})`
          : t.biz.settingsPage.uploadError
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleSetCover(url: string) {
    if (!shop || busyUrl) return;
    setError(null);
    setSuccess(null);
    setBusyUrl(url);
    try {
      const reorderedGallery = [url, ...galleryUrls.filter((u) => u !== url)];
      const updated = await updateShopPhotoColumns(
        shop,
        userId,
        reorderedGallery,
        url
      );
      onShopUpdated(updated);
      setSuccess(t.biz.settingsPage.coverUpdated);
    } catch (err) {
      const detail = extractErrorMessage(err);
      setError(
        detail
          ? `${t.biz.common.genericError} (${detail})`
          : t.biz.common.genericError
      );
    } finally {
      setBusyUrl(null);
    }
  }

  async function handleDeletePhoto(url: string) {
    if (!shop || busyUrl) return;
    setError(null);
    setSuccess(null);
    setBusyUrl(url);
    try {
      const supabase = createClient();
      const storagePath = extractStoragePathFromPublicUrl(url);
      if (storagePath) {
        // Best-effort storage delete; still remove from DB gallery_urls even if storage object is missing
        await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      }

      const nextGallery = galleryUrls.filter((u) => u !== url);
      const nextCover =
        coverUrl === url ? (nextGallery[0] ?? null) : coverUrl;

      const updated = await updateShopPhotoColumns(
        shop,
        userId,
        nextGallery,
        nextCover
      );
      setBucketUrls((prev) => prev.filter((u) => u !== url));
      onShopUpdated(updated);
      setSuccess(t.biz.settingsPage.photoDeleted);
    } catch (err) {
      const detail = extractErrorMessage(err);
      setError(
        detail
          ? `${t.biz.common.genericError} (${detail})`
          : t.biz.common.genericError
      );
    } finally {
      setBusyUrl(null);
    }
  }

  return (
    <Card className="border-border/80 bg-card/90">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg">
              {t.biz.settingsPage.galleryTitle}
            </CardTitle>
            <CardDescription>
              {t.biz.settingsPage.gallerySubtitle}
            </CardDescription>
          </div>
        </div>

        {shop && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              type="button"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.biz.settingsPage.uploading}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  {t.biz.settingsPage.uploadPhotos}
                </>
              )}
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {!shop ? (
          <div className="rounded-xl border border-dashed border-border bg-secondary/20 px-4 py-8 text-center text-sm text-muted-foreground">
            {t.biz.settingsPage.saveShopFirstForGallery}
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="break-words">{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {loadingBucket && galleryUrls.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>{t.biz.common.loading}</span>
              </div>
            ) : galleryUrls.length === 0 ? (
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/80 bg-secondary/20 px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-secondary/35 cursor-pointer"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  {t.biz.settingsPage.uploadPhotos}
                </p>
                <p className="mt-1 max-w-md text-xs text-muted-foreground">
                  {t.biz.settingsPage.emptyGallery}
                </p>
              </button>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {galleryUrls.map((url) => {
                  const isCover = coverUrl === url;
                  const isBusy = busyUrl === url;
                  return (
                    <div
                      key={url}
                      className="group relative overflow-hidden rounded-xl border border-border bg-secondary/30"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-background">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={shop.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      {isCover && (
                        <Badge className="absolute top-2.5 left-2.5 gap-1 bg-primary text-primary-foreground shadow-md">
                          <Star className="h-3 w-3 fill-current" />
                          {t.biz.settingsPage.coverBadge}
                        </Badge>
                      )}

                      <div className="flex items-center justify-between gap-2 border-t border-border/80 bg-card/95 px-2.5 py-2">
                        {!isCover ? (
                          <button
                            type="button"
                            disabled={Boolean(busyUrl)}
                            onClick={() => handleSetCover(url)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary cursor-pointer"
                          >
                            <Star className="h-3.5 w-3.5" />
                            {t.biz.settingsPage.setAsCover}
                          </button>
                        ) : (
                          <span className="text-[11px] font-medium text-primary">
                            {t.biz.settingsPage.coverBadge}
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={Boolean(busyUrl)}
                          onClick={() => handleDeletePhoto(url)}
                          className="inline-flex items-center gap-1 rounded-md p-1 text-xs text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive cursor-pointer"
                          title={t.biz.settingsPage.deletePhoto}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
