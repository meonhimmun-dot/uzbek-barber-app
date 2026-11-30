"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Scissors,
  Plus,
  Pencil,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Power,
  Award,
  ChevronDown,
  Coffee,
  CalendarOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { getLocalizedValue } from "@/lib/i18n/helpers";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import type {
  Barber,
  BarberLevel,
  BarberWorkingHour,
} from "@/types/database";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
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
import { cn } from "@/lib/utils";

// Display order: Monday (1) through Saturday (6), then Sunday (0)
const DISPLAY_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

const BARBER_LEVELS: BarberLevel[] = ["junior", "senior", "top"];

interface DayScheduleDraft {
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_day_off: boolean;
}

function normalizeTimeValue(time: string | null | undefined, fallback: string): string {
  if (!time) return fallback;
  const match = time.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : fallback;
}

function createDefaultSchedule(): DayScheduleDraft[] {
  return DISPLAY_DAY_ORDER.map((day) => ({
    day_of_week: day,
    start_time: "09:00",
    end_time: "21:00",
    is_day_off: day === 0, // Sunday off by default
  }));
}

function mergeScheduleWithRows(rows: BarberWorkingHour[]): DayScheduleDraft[] {
  const byDay = new Map<number, BarberWorkingHour>();
  for (const row of rows) {
    byDay.set(row.day_of_week, row);
  }
  return DISPLAY_DAY_ORDER.map((day) => {
    const existing = byDay.get(day);
    if (!existing) {
      return {
        day_of_week: day,
        start_time: "09:00",
        end_time: "21:00",
        is_day_off: day === 0,
      };
    }
    return {
      day_of_week: day,
      start_time: normalizeTimeValue(existing.start_time, "09:00"),
      end_time: normalizeTimeValue(existing.end_time, "21:00"),
      is_day_off: Boolean(existing.is_day_off),
    };
  });
}

export default function BizBarbersPage() {
  const { locale, t } = useI18n();
  const { user, shop, loading: shopLoading } = useOwnerShop();

  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [hoursByBarber, setHoursByBarber] = useState<
    Record<string, BarberWorkingHour[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<BarberLevel>("senior");
  const [bioUz, setBioUz] = useState("");
  const [bioRu, setBioRu] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [daysOff, setDaysOff] = useState<number[]>([]);
  const [breakStart, setBreakStart] = useState("");
  const [breakEnd, setBreakEnd] = useState("");
  const [breaksOpen, setBreaksOpen] = useState(false);
  const [schedule, setSchedule] = useState<DayScheduleDraft[]>(
    createDefaultSchedule()
  );
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadBarbers = useCallback(async () => {
    if (!shop) {
      setBarbers([]);
      setHoursByBarber({});
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: barberRows, error: barberErr } = await supabase
        .from("barbers")
        .select("*")
        .eq("barbershop_id", shop.id)
        .order("created_at", { ascending: true });

      if (barberErr) {
        setError(barberErr.message);
        setLoading(false);
        return;
      }

      const list = (barberRows as Barber[]) ?? [];
      setBarbers(list);

      if (list.length > 0) {
        const barberIds = list.map((b) => b.id);
        const { data: hourRows, error: hourErr } = await supabase
          .from("barber_working_hours")
          .select("*")
          .in("barber_id", barberIds);

        if (!hourErr && hourRows) {
          const grouped: Record<string, BarberWorkingHour[]> = {};
          for (const row of hourRows as BarberWorkingHour[]) {
            if (!grouped[row.barber_id]) {
              grouped[row.barber_id] = [];
            }
            grouped[row.barber_id].push(row);
          }
          setHoursByBarber(grouped);
        }
      } else {
        setHoursByBarber({});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setLoading(false);
    }
  }, [shop, t.biz.common.genericError]);

  useEffect(() => {
    if (!shopLoading) {
      void loadBarbers();
    }
  }, [shopLoading, loadBarbers]);

  function openAddModal() {
    setEditingBarber(null);
    setName("");
    setLevel("senior");
    setBioUz("");
    setBioRu("");
    setIsActive(true);
    setDaysOff([]);
    setBreakStart("");
    setBreakEnd("");
    setBreaksOpen(false);
    setSchedule(createDefaultSchedule());
    setModalError(null);
    setModalOpen(true);
  }

  function openEditModal(barber: Barber) {
    setEditingBarber(barber);
    setName(barber.name);
    setLevel(barber.level ?? "senior");
    setBioUz(barber.bio_uz ?? "");
    setBioRu(barber.bio_ru ?? "");
    setIsActive(barber.is_active !== false);
    const existingDaysOff = Array.isArray(barber.days_off)
      ? barber.days_off
      : [];
    const existingBreakStart = normalizeTimeValue(barber.break_start, "");
    const existingBreakEnd = normalizeTimeValue(barber.break_end, "");
    setDaysOff(existingDaysOff);
    setBreakStart(existingBreakStart);
    setBreakEnd(existingBreakEnd);
    setBreaksOpen(
      existingDaysOff.length > 0 || Boolean(existingBreakStart && existingBreakEnd)
    );
    setSchedule(mergeScheduleWithRows(hoursByBarber[barber.id] ?? []));
    setModalError(null);
    setModalOpen(true);
  }

  function toggleDayOffPill(dayOfWeek: number) {
    setDaysOff((prev) => {
      const nextIsOff = !prev.includes(dayOfWeek);
      setSchedule((sched) =>
        sched.map((item) =>
          item.day_of_week === dayOfWeek
            ? { ...item, is_day_off: nextIsOff }
            : item
        )
      );
      return nextIsOff
        ? [...prev, dayOfWeek]
        : prev.filter((d) => d !== dayOfWeek);
    });
  }

  function updateDaySchedule(
    dayOfWeek: number,
    patch: Partial<DayScheduleDraft>
  ) {
    setSchedule((prev) =>
      prev.map((item) =>
        item.day_of_week === dayOfWeek ? { ...item, ...patch } : item
      )
    );
  }

  async function handleSaveBarber(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!shop) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setModalError(t.biz.barbersPage.nameRequired);
      return;
    }

    if ((breakStart && !breakEnd) || (!breakStart && breakEnd)) {
      setModalError(t.biz.barbersPage.breakInvalidError);
      return;
    }
    if (breakStart && breakEnd && breakEnd <= breakStart) {
      setModalError(t.biz.barbersPage.breakInvalidError);
      return;
    }

    setSaving(true);
    setModalError(null);
    setSuccess(null);

    try {
      const supabase = createClient();
      const payload = {
        barbershop_id: shop.id,
        name: trimmedName,
        level,
        bio_uz: bioUz.trim() || null,
        bio_ru: bioRu.trim() || null,
        is_active: isActive,
        days_off: daysOff,
        break_start: breakStart || null,
        break_end: breakEnd || null,
      };

      let savedBarberId = editingBarber?.id;

      if (editingBarber) {
        const { error: updateErr } = await supabase
          .from("barbers")
          .update(payload)
          .eq("id", editingBarber.id)
          .eq("barbershop_id", shop.id);

        if (updateErr) {
          setModalError(updateErr.message);
          setSaving(false);
          return;
        }
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("barbers")
          .insert(payload)
          .select("id")
          .single();

        if (insertErr || !inserted) {
          setModalError(insertErr?.message || t.biz.common.genericError);
          setSaving(false);
          return;
        }
        savedBarberId = inserted.id as string;
      }

      if (savedBarberId) {
        const hoursPayload = schedule.map((day) => ({
          barber_id: savedBarberId,
          day_of_week: day.day_of_week,
          start_time: day.start_time,
          end_time: day.end_time,
          is_day_off: day.is_day_off,
        }));

        const { error: upsertErr } = await supabase
          .from("barber_working_hours")
          .upsert(hoursPayload, { onConflict: "barber_id,day_of_week" });

        if (upsertErr) {
          // Fallback if composite unique index is not defined
          await supabase
            .from("barber_working_hours")
            .delete()
            .eq("barber_id", savedBarberId);

          const { error: reinsertErr } = await supabase
            .from("barber_working_hours")
            .insert(hoursPayload);

          if (reinsertErr) {
            setModalError(reinsertErr.message);
            setSaving(false);
            return;
          }
        }
      }

      setModalOpen(false);
      setSuccess(t.biz.barbersPage.savedMessage);
      await loadBarbers();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : t.biz.common.genericError
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(barber: Barber) {
    if (!shop) return;
    setTogglingId(barber.id);
    setError(null);
    setSuccess(null);

    try {
      const supabase = createClient();
      const nextActive = !barber.is_active;
      const { error: toggleErr } = await supabase
        .from("barbers")
        .update({ is_active: nextActive })
        .eq("id", barber.id)
        .eq("barbershop_id", shop.id);

      if (toggleErr) {
        setError(toggleErr.message);
      } else {
        setBarbers((prev) =>
          prev.map((item) =>
            item.id === barber.id ? { ...item, is_active: nextActive } : item
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.biz.common.genericError);
    } finally {
      setTogglingId(null);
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
            {t.biz.barbersPage.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.biz.barbersPage.subtitle}
          </p>
        </div>
        <Button onClick={openAddModal} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          {t.biz.barbersPage.addBarber}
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

      {/* Barber List */}
      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>{t.biz.common.loading}</span>
        </div>
      ) : barbers.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <Scissors className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">
              {t.biz.barbersPage.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              {t.biz.barbersPage.emptyDesc}
            </p>
            <Button onClick={openAddModal} className="mt-6">
              <Plus className="h-4 w-4" />
              {t.biz.barbersPage.addBarber}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {barbers.map((barber) => {
            const barberHours = mergeScheduleWithRows(
              hoursByBarber[barber.id] ?? []
            );
            const workingDays = barberHours.filter((h) => !h.is_day_off);
            const localizedBio = getLocalizedValue(
              { uz: barber.bio_uz, ru: barber.bio_ru },
              locale
            );

            return (
              <Card
                key={barber.id}
                className={cn(
                  "flex flex-col justify-between border-border/80 bg-card/90 transition-opacity",
                  !barber.is_active && "opacity-65"
                )}
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-base font-bold text-primary ring-1 ring-primary/25">
                        {barber.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <CardTitle className="text-base">{barber.name}</CardTitle>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge variant="default" className="gap-1 text-[11px]">
                            <Award className="h-3 w-3" />
                            {t.biz.barbersPage.levels[barber.level] ??
                              barber.level}
                          </Badge>
                          <Badge
                            variant={barber.is_active ? "secondary" : "outline"}
                            className="text-[11px]"
                          >
                            {barber.is_active
                              ? t.biz.common.active
                              : t.biz.common.inactive}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {localizedBio && (
                    <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                      {localizedBio}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Weekly summary pills */}
                  <div className="rounded-lg border border-border/70 bg-secondary/30 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {workingDays.length} {t.biz.barbersPage.workingDaysCount}
                      </span>
                      {workingDays[0] && (
                        <span>
                          {workingDays[0].start_time} – {workingDays[0].end_time}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {barberHours.map((day) => {
                        const isOff =
                          day.is_day_off ||
                          (Array.isArray(barber.days_off) &&
                            barber.days_off.includes(day.day_of_week));
                        return (
                          <div
                            key={day.day_of_week}
                            className={cn(
                              "rounded-md py-1 text-center text-[10px] font-medium",
                              isOff
                                ? "bg-muted/60 text-muted-foreground/60 line-through"
                                : "bg-primary/15 text-primary"
                            )}
                            title={`${t.biz.barbersPage.days[day.day_of_week]}: ${
                              isOff
                                ? t.biz.barbersPage.dayOff
                                : `${day.start_time}-${day.end_time}`
                            }`}
                          >
                            {t.biz.barbersPage.shortDays[day.day_of_week]}
                          </div>
                        );
                      })}
                    </div>

                    {((Array.isArray(barber.days_off) &&
                      barber.days_off.length > 0) ||
                      (barber.break_start && barber.break_end)) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2">
                        {Array.isArray(barber.days_off) &&
                          barber.days_off.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                              <CalendarOff className="h-3 w-3" />
                              {t.biz.barbersPage.offBadgePrefix}{" "}
                              {DISPLAY_DAY_ORDER.filter((d) =>
                                barber.days_off!.includes(d)
                              )
                                .map((d) => t.biz.barbersPage.shortDays[d])
                                .join(", ")}
                            </span>
                          )}
                        {barber.break_start && barber.break_end && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            <Coffee className="h-3 w-3 text-primary" />
                            {t.biz.barbersPage.breakBadgePrefix}{" "}
                            {normalizeTimeValue(barber.break_start, "")}–
                            {normalizeTimeValue(barber.break_end, "")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={togglingId === barber.id}
                      onClick={() => handleToggleActive(barber)}
                    >
                      {togglingId === barber.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Power className="h-3.5 w-3.5" />
                      )}
                      {barber.is_active
                        ? t.biz.barbersPage.deactivate
                        : t.biz.barbersPage.activate}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openEditModal(barber)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {t.biz.common.edit}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Barber Drawer Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Scissors className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-semibold">
                  {editingBarber
                    ? t.biz.barbersPage.editBarber
                    : t.biz.barbersPage.addBarber}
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

            <form
              onSubmit={handleSaveBarber}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                {modalError && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                {/* Name & Level */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="barber-name">
                      {t.biz.barbersPage.nameLabel} *
                    </Label>
                    <Input
                      id="barber-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.biz.barbersPage.namePlaceholder}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t.biz.barbersPage.levelLabel}</Label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {BARBER_LEVELS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setLevel(lvl)}
                          className={cn(
                            "h-10 rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer",
                            level === lvl
                              ? "border-primary bg-primary/15 text-primary"
                              : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {t.biz.barbersPage.levels[lvl]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bio UZ / RU */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="barber-bio-uz">
                      {t.biz.barbersPage.bioUzLabel}
                    </Label>
                    <Textarea
                      id="barber-bio-uz"
                      rows={2}
                      value={bioUz}
                      onChange={(e) => setBioUz(e.target.value)}
                      placeholder={t.biz.barbersPage.bioUzPlaceholder}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="barber-bio-ru">
                      {t.biz.barbersPage.bioRuLabel}
                    </Label>
                    <Textarea
                      id="barber-bio-ru"
                      rows={2}
                      value={bioRu}
                      onChange={(e) => setBioRu(e.target.value)}
                      placeholder={t.biz.barbersPage.bioRuPlaceholder}
                    />
                  </div>
                </div>

                {/* Active Status */}
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border/80 bg-secondary/30 px-4 py-3">
                  <span className="text-sm font-medium">
                    {t.biz.barbersPage.activeToggle}
                  </span>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-[#d9a441]"
                  />
                </label>

                {/* Collapsible Schedule & Breaks (Optional) */}
                <div className="rounded-xl border border-border/80 bg-secondary/20">
                  <button
                    type="button"
                    onClick={() => setBreaksOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-foreground cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Coffee className="h-4 w-4 text-primary" />
                      {t.biz.barbersPage.scheduleBreaksTitle}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform",
                        breaksOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {breaksOpen && (
                    <div className="space-y-4 border-t border-border/70 px-4 py-4">
                      {/* Weekly Days Off Pills */}
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          {t.biz.barbersPage.weeklyDaysOffLabel}
                        </Label>
                        <div className="grid grid-cols-7 gap-1.5">
                          {DISPLAY_DAY_ORDER.map((dayNum) => {
                            const selected = daysOff.includes(dayNum);
                            return (
                              <button
                                key={dayNum}
                                type="button"
                                onClick={() => toggleDayOffPill(dayNum)}
                                className={cn(
                                  "h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer",
                                  selected
                                    ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                                    : "border-border bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                                )}
                                title={t.biz.barbersPage.days[dayNum]}
                              >
                                {t.biz.barbersPage.shortDays[dayNum]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Daily Break Time */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs text-muted-foreground">
                            {t.biz.barbersPage.dailyBreakLabel}
                          </Label>
                          {(breakStart || breakEnd) && (
                            <button
                              type="button"
                              onClick={() => {
                                setBreakStart("");
                                setBreakEnd("");
                              }}
                              className="text-xs font-medium text-primary hover:underline cursor-pointer"
                            >
                              {t.biz.barbersPage.clearBreak}
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label
                              htmlFor="barber-break-start"
                              className="text-[11px] text-muted-foreground"
                            >
                              {t.biz.barbersPage.breakStartLabel}
                            </Label>
                            <Input
                              id="barber-break-start"
                              type="time"
                              value={breakStart}
                              onChange={(e) => setBreakStart(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label
                              htmlFor="barber-break-end"
                              className="text-[11px] text-muted-foreground"
                            >
                              {t.biz.barbersPage.breakEndLabel}
                            </Label>
                            <Input
                              id="barber-break-end"
                              type="time"
                              value={breakEnd}
                              onChange={(e) => setBreakEnd(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 7-Day Weekly Schedule Editor */}
                <div className="space-y-3 rounded-xl border border-border/80 bg-secondary/20 p-4">
                  <div>
                    <h3 className="text-sm font-semibold">
                      {t.biz.barbersPage.scheduleTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {t.biz.barbersPage.scheduleSubtitle}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {schedule.map((day) => (
                      <div
                        key={day.day_of_week}
                        className={cn(
                          "flex flex-col gap-2 rounded-lg border px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between",
                          day.is_day_off
                            ? "border-border/50 bg-muted/30"
                            : "border-border/80 bg-card/80"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3 sm:w-48">
                          <span
                            className={cn(
                              "text-sm font-medium",
                              day.is_day_off && "text-muted-foreground"
                            )}
                          >
                            {t.biz.barbersPage.days[day.day_of_week]}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateDaySchedule(day.day_of_week, {
                                is_day_off: !day.is_day_off,
                              })
                            }
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                              day.is_day_off
                                ? "border-border bg-secondary text-muted-foreground"
                                : "border-primary/40 bg-primary/15 text-primary"
                            )}
                          >
                            {day.is_day_off
                              ? t.biz.barbersPage.dayOff
                              : t.biz.barbersPage.working}
                          </button>
                        </div>

                        {!day.is_day_off ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="time"
                              aria-label={`${t.biz.barbersPage.days[day.day_of_week]} ${t.biz.barbersPage.startTime}`}
                              value={day.start_time}
                              onChange={(e) =>
                                updateDaySchedule(day.day_of_week, {
                                  start_time: e.target.value,
                                })
                              }
                              className="h-9 w-28 text-xs"
                            />
                            <span className="text-xs text-muted-foreground">–</span>
                            <Input
                              type="time"
                              aria-label={`${t.biz.barbersPage.days[day.day_of_week]} ${t.biz.barbersPage.endTime}`}
                              value={day.end_time}
                              onChange={(e) =>
                                updateDaySchedule(day.day_of_week, {
                                  end_time: e.target.value,
                                })
                              }
                              className="h-9 w-28 text-xs"
                            />
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {t.biz.barbersPage.dayOff}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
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
                    t.biz.barbersPage.saveButton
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
