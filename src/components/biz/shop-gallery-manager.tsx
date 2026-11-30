"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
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

interface ShopGalleryManagerProps {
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

export function ShopGalleryManager({
  shop,
  userId,
  onShopUpdated,
}: ShopGalleryManagerProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [busyUrl, setBusyUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const galleryUrls: string[] = Array.isArray(shop?.gallery_urls)
    ? shop.gallery_urls.filter(Boolean)
    : shop?.cover_image_url
      ? [shop.cover_image_url]
      : [];

  const coverUrl = shop?.cover_image_url || galleryUrls[0] || null;

  async function persistGallery(
    nextGallery: string[],
    nextCover: string | null
  ): Promise<Barbershop | null> {
    if (!shop) return null;
    const supabase = createClient();

    const hasGalleryCol = Object.prototype.hasOwnProperty.call(
      shop,
      "gallery_urls"
    );
    const hasCoverCol = Object.prototype.hasOwnProperty.call(
      shop,
      "cover_image_url"
    );

    const payload: Record<string, unknown> = {};
    if (hasGalleryCol || !hasCoverCol) {
      payload.gallery_urls = nextGallery;
    }
    if (hasCoverCol) {
      payload.cover_image_url = nextCover;
    }

    const { data, error: updateError } = await supabase
      .from("barbershops")
      .update(payload)
      .eq("id", shop.id)
      .eq("owner_id", userId)
      .select("*")
      .single();

    if (updateError) {
      const msg = `${updateError.message ?? ""} ${updateError.details ?? ""}`.toLowerCase();
      // If cover_image_url column does not exist yet, retry updating gallery_urls alone
      if ("cover_image_url" in payload && msg.includes("cover_image_url")) {
        const { data: fallbackData, error: fbErr } = await supabase
          .from("barbershops")
          .update({ gallery_urls: nextGallery })
          .eq("id", shop.id)
          .eq("owner_id", userId)
          .select("*")
          .single();
        if (fbErr) {
          throw new Error(
            `Database update (barbershops.gallery_urls): ${extractErrorMessage(fbErr)}`
          );
        }
        return fallbackData as Barbershop;
      }

      throw new Error(
        `Database update (barbershops): ${extractErrorMessage(updateError)}`
      );
    }

    return data as Barbershop;
  }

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
        const nextGallery = [...galleryUrls, ...uploadedUrls];
        const nextCover = coverUrl || uploadedUrls[0] || null;
        const updatedShop = await persistGallery(nextGallery, nextCover);
        if (updatedShop) {
          onShopUpdated(updatedShop);
          setSuccess(t.biz.settingsPage.gallerySaved);
        }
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
      const updated = await persistGallery(reorderedGallery, url);
      if (updated) {
        onShopUpdated(updated);
        setSuccess(t.biz.common.saved);
      }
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
        const { error: removeErr } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([storagePath]);
        if (removeErr) {
          throw new Error(
            `Storage delete (${BUCKET_NAME}): ${extractErrorMessage(removeErr)}`
          );
        }
      }

      const nextGallery = galleryUrls.filter((u) => u !== url);
      const nextCover =
        coverUrl === url ? (nextGallery[0] ?? null) : coverUrl;

      const updated = await persistGallery(nextGallery, nextCover);
      if (updated) {
        onShopUpdated(updated);
        setSuccess(t.biz.settingsPage.photoDeleted);
      }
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

            {galleryUrls.length === 0 ? (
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
