"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import type { Service } from "@/types/database";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const DURATION_CHIPS = [15, 30, 45, 60, 90] as const;

export default function BizServicesPage() {
  const { locale, t } = useI18n();
  const { user, shop, loading: shopLoading } = useOwnerShop();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [nameUz, setNameUz] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [priceInput, setPriceInput] = useState<string>("100000");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    if (!shop) {
      setServices([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: fetchErr } = await supabase
        .from("services")
        .select("*")
        .eq("barbershop_id", shop.id)
        .order("created_at", { ascending: true });

      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setServices((data as Service[]) ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setLoading(false);
    }
  }, [shop, t.biz.common.genericError]);

  useEffect(() => {
    if (!shopLoading) {
      void loadServices();
    }
  }, [shopLoading, loadServices]);

  function openAddModal() {
    setEditingService(null);
    setNameUz("");
    setNameRu("");
    setDurationMinutes(30);
    setPriceInput("100000");
    setModalError(null);
    setModalOpen(true);
  }

  function openEditModal(service: Service) {
    setEditingService(service);
    setNameUz(service.name_uz ?? "");
    setNameRu(service.name_ru ?? "");
    setDurationMinutes(service.duration_minutes || 30);
    setPriceInput(String(service.price_uzs ?? 0));
    setModalError(null);
    setModalOpen(true);
  }

  const numericPrice = Number(priceInput);
  const parsedPrice =
    priceInput.trim() !== "" && Number.isFinite(numericPrice) && numericPrice >= 0
      ? Math.round(numericPrice)
      : NaN;

  async function handleSaveService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;

    const trimmedUz = nameUz.trim();
    const trimmedRu = nameRu.trim();
    if (!trimmedUz && !trimmedRu) {
      setModalError(t.biz.servicesPage.nameRequired);
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setModalError(t.biz.servicesPage.priceInvalid);
      return;
    }

    setSaving(true);
    setModalError(null);
    setSuccess(null);

    try {
      const supabase = createClient();
      const payload = {
        barbershop_id: shop.id,
        name_uz: trimmedUz || trimmedRu,
        name_ru: trimmedRu || trimmedUz,
        duration_minutes: Math.max(5, Math.round(durationMinutes || 30)),
        price_uzs: parsedPrice,
      };

      if (editingService) {
        const { error: updateErr } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editingService.id)
          .eq("barbershop_id", shop.id);

        if (updateErr) {
          setModalError(updateErr.message);
          setSaving(false);
          return;
        }
      } else {
        const { error: insertErr } = await supabase
          .from("services")
          .insert(payload);

        if (insertErr) {
          setModalError(insertErr.message);
          setSaving(false);
          return;
        }
      }

      setModalOpen(false);
      setSuccess(t.biz.servicesPage.savedMessage);
      await loadServices();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : t.biz.common.genericError
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteService(service: Service) {
    if (!shop) return;
    if (!window.confirm(t.biz.servicesPage.deleteConfirm)) return;

    setDeletingId(service.id);
    setError(null);
    setSuccess(null);

    try {
      const supabase = createClient();
      const { error: deleteErr } = await supabase
        .from("services")
        .delete()
        .eq("id", service.id)
        .eq("barbershop_id", shop.id);

      if (deleteErr) {
        setError(deleteErr.message);
      } else {
        setServices((prev) => prev.filter((item) => item.id !== service.id));
        setSuccess(t.biz.servicesPage.deletedMessage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setDeletingId(null);
    }
  }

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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.biz.servicesPage.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.biz.servicesPage.subtitle}
          </p>
        </div>
        <Button onClick={openAddModal} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          {t.biz.servicesPage.addService}
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-3.5 text-sm text-primary">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Services List */}
      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>{t.biz.common.loading}</span>
        </div>
      ) : services.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">
              {t.biz.servicesPage.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              {t.biz.servicesPage.emptyDesc}
            </p>
            <Button onClick={openAddModal} className="mt-6">
              <Plus className="h-4 w-4" />
              {t.biz.servicesPage.addService}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {services.map((service) => {
            const primaryName = getLocalizedValue(
              { uz: service.name_uz, ru: service.name_ru },
              locale
            );
            const secondaryName =
              locale === "ru" ? service.name_uz : service.name_ru;

            return (
              <Card
                key={service.id}
                className="border-border/80 bg-card/90 transition-colors hover:border-primary/35"
              >
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">
                        {primaryName}
                      </h3>
                      <Badge variant="outline" className="gap-1 text-xs">
                        <Clock className="h-3 w-3 text-primary" />
                        {service.duration_minutes} {t.biz.servicesPage.minutesShort}
                      </Badge>
                    </div>
                    {secondaryName && secondaryName !== primaryName && (
                      <p className="text-xs text-muted-foreground">
                        {secondaryName}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-base font-bold text-primary">
                      {formatUZS(service.price_uzs)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(service)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {t.biz.common.edit}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={deletingId === service.id}
                        onClick={() => handleDeleteService(service)}
                        aria-label={t.biz.common.delete}
                        className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                      >
                        {deletingId === service.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Sparkles className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-semibold">
                  {editingService
                    ? t.biz.servicesPage.editService
                    : t.biz.servicesPage.addService}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                aria-label={t.biz.common.cancel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService}>
              <div className="space-y-4 px-5 py-5">
                {modalError && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="service-name-uz">
                    {t.biz.servicesPage.nameUzLabel} *
                  </Label>
                  <Input
                    id="service-name-uz"
                    required
                    value={nameUz}
                    onChange={(e) => setNameUz(e.target.value)}
                    placeholder={t.biz.servicesPage.nameUzPlaceholder}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-name-ru">
                    {t.biz.servicesPage.nameRuLabel} *
                  </Label>
                  <Input
                    id="service-name-ru"
                    required
                    value={nameRu}
                    onChange={(e) => setNameRu(e.target.value)}
                    placeholder={t.biz.servicesPage.nameRuPlaceholder}
                  />
                </div>

                {/* Duration Quick Chips */}
                <div className="space-y-2">
                  <Label>{t.biz.servicesPage.durationLabel}</Label>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_CHIPS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDurationMinutes(mins)}
                        className={cn(
                          "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                          durationMinutes === mins
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {mins} {t.biz.servicesPage.minutesShort}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price UZS */}
                <div className="space-y-2">
                  <Label htmlFor="service-price">
                    {t.biz.servicesPage.priceLabel} *
                  </Label>
                  <Input
                    id="service-price"
                    type="number"
                    min={0}
                    step="any"
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t.biz.servicesPage.priceHint}{" "}
                    <span className="font-semibold text-primary">
                      {formatUZS(parsedPrice)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border bg-card px-5 py-3.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  {t.biz.common.cancel}
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.biz.common.saving}
                    </>
                  ) : (
                    t.biz.servicesPage.saveButton
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
