"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Store,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { isAdminEmail } from "@/lib/auth/admin";
import {
  getShopSubscriptionSummary,
  isShopSubscriptionExpired,
} from "@/lib/biz/subscription";
import { sendTelegramNotification } from "@/lib/notifications/telegram";
import { formatUzPhone } from "@/lib/uzbekistan/phone";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import type { Barbershop } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type AdminFilterTab = "all" | "pending" | "verified" | "expired";
type AdminActionType = "approve_trial" | "reject" | "activate_paid" | "expire";

interface PendingConfirmation {
  shop: Barbershop;
  action: AdminActionType;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function SuperAdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useCurrentUser();
  const authorized = isAdminEmail(user?.email);

  const [shops, setShops] = useState<Barbershop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminFilterTab>("all");
  const [search, setSearch] = useState("");

  const [confirmState, setConfirmState] = useState<PendingConfirmation | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);
  const [remindingShopId, setRemindingShopId] = useState<string | null>(null);

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Redirect any non-admin user immediately to /
  useEffect(() => {
    if (!authLoading && (!user || !authorized)) {
      router.replace("/");
    }
  }, [authLoading, user, authorized, router]);

  const loadShops = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("barbershops")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setFeedback({
          type: "error",
          text: `Failed to load barbershops: ${error.message}`,
        });
        return;
      }

      setShops((data as Barbershop[] | null) ?? []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && authorized) {
      void loadShops(false);
    }
  }, [authLoading, authorized, loadShops]);

  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let expired = 0;

    for (const s of shops) {
      const isExp = isShopSubscriptionExpired(s);
      if (s.verification_status === "pending" || !s.verification_status) {
        pending += 1;
      }
      if (s.verification_status === "verified" && !isExp) {
        verified += 1;
      }
      if (isExp) {
        expired += 1;
      }
    }

    return {
      all: shops.length,
      pending,
      verified,
      expired,
    };
  }, [shops]);

  const filteredShops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shops.filter((shop) => {
      const isExp = isShopSubscriptionExpired(shop);

      if (activeTab === "pending") {
        if (shop.verification_status !== "pending" && shop.verification_status) {
          return false;
        }
      } else if (activeTab === "verified") {
        if (shop.verification_status !== "verified" || isExp) return false;
      } else if (activeTab === "expired") {
        if (!isExp) return false;
      }

      if (!q) return true;
      return (
        shop.name.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        (shop.address ?? "").toLowerCase().includes(q) ||
        (shop.phone ?? "").toLowerCase().includes(q) ||
        shop.slug.toLowerCase().includes(q)
      );
    });
  }, [shops, activeTab, search]);

  async function handleManualReminder(shop: Barbershop) {
    if (!shop.telegram_chat_id || remindingShopId) return;
    setRemindingShopId(shop.id);
    setFeedback(null);

    try {
      const summary = getShopSubscriptionSummary(shop);
      const event = summary.isExpired
        ? "subscription_expired"
        : "subscription_expiring_soon";

      const result = await sendTelegramNotification({
        event,
        shopId: shop.id,
        shopName: shop.name,
        telegramChatId: shop.telegram_chat_id,
        expiresAtIso: summary.expiresAtIso,
        daysRemaining: summary.daysRemaining > 0 ? summary.daysRemaining : 3,
      });

      if (result.ok) {
        setFeedback({
          type: "success",
          text: `Telegram renewal reminder sent to "${shop.name}" (Chat ID: ${shop.telegram_chat_id}).`,
        });
      } else {
        setFeedback({
          type: "error",
          text: `Could not send reminder to "${shop.name}": ${
            result.error || result.reason || "Unknown error"
          }`,
        });
      }
    } finally {
      setRemindingShopId(null);
    }
  }

  async function executeAdminAction() {
    if (!confirmState || submittingAction) return;
    const { shop, action } = confirmState;

    setSubmittingAction(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const nowMs = Date.now();
      let payload: Record<string, unknown> = {};
      let successLabel = "";

      if (action === "approve_trial") {
        payload = {
          verification_status: "verified",
          subscription_status: "trial",
          trial_ends_at: new Date(nowMs + THIRTY_DAYS_MS).toISOString(),
          rejection_reason: null,
        };
        successLabel = `"${shop.name}" approved and 30-day free trial started.`;
      } else if (action === "reject") {
        payload = {
          verification_status: "rejected",
          rejection_reason: rejectionReason.trim() || null,
        };
        successLabel = `"${shop.name}" marked as rejected.`;
      } else if (action === "activate_paid") {
        const existingSubMs = shop.subscription_expires_at
          ? new Date(shop.subscription_expires_at).getTime()
          : 0;
        const baseMs =
          Number.isFinite(existingSubMs) && existingSubMs > nowMs
            ? existingSubMs
            : nowMs;
        payload = {
          verification_status: "verified",
          subscription_status: "active",
          subscription_expires_at: new Date(
            baseMs + THIRTY_DAYS_MS
          ).toISOString(),
          rejection_reason: null,
        };
        successLabel = `"${shop.name}" activated/extended on Paid Plan (+30 days).`;
      } else if (action === "expire") {
        payload = {
          subscription_status: "expired",
        };
        successLabel = `"${shop.name}" marked as expired.`;
      }

      const { data, error } = await supabase
        .from("barbershops")
        .update(payload)
        .eq("id", shop.id)
        .select("*")
        .single();

      if (error) {
        // Fallback if rejection_reason column is not present yet
        if (
          "rejection_reason" in payload &&
          (error.message ?? "").toLowerCase().includes("rejection_reason")
        ) {
          const restPayload = { ...payload };
          delete restPayload.rejection_reason;
          const retry = await supabase
            .from("barbershops")
            .update(restPayload)
            .eq("id", shop.id)
            .select("*")
            .single();
          if (retry.error) {
            setFeedback({
              type: "error",
              text: `Update failed (${retry.error.code ?? "error"}): ${retry.error.message}`,
            });
            return;
          }
          if (retry.data) {
            setShops((prev) =>
              prev.map((s) => (s.id === shop.id ? (retry.data as Barbershop) : s))
            );
          }
        } else {
          setFeedback({
            type: "error",
            text: `Update failed (${error.code ?? "error"}): ${error.message}`,
          });
          return;
        }
      } else if (data) {
        setShops((prev) =>
          prev.map((s) => (s.id === shop.id ? (data as Barbershop) : s))
        );
      }

      setFeedback({ type: "success", text: successLabel });

      if (action === "approve_trial") {
        void sendTelegramNotification({
          event: "shop_approved",
          shopId: shop.id,
          shopName: shop.name,
          telegramChatId: shop.telegram_chat_id,
          trialEndsAt: payload.trial_ends_at as string | undefined,
        });
      }

      setConfirmState(null);
      setRejectionReason("");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update barbershop.",
      });
    } finally {
      setSubmittingAction(false);
    }
  }

  if (authLoading || !user || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-background text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Verifying admin access...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                BRONIM Super Admin
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Verify new barbershops, manage 30-day trials, and control paid
                subscriptions.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={() => void loadShops(true)}
          >
            <RefreshCw
              className={cn("h-4 w-4", refreshing && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={cn(
              "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm",
              feedback.type === "error"
                ? "border-destructive/50 bg-destructive/10 text-destructive"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            )}
          >
            {feedback.type === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="flex-1 break-words">{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Filter Tabs + Search */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/85 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `All (${counts.all})` },
                { id: "pending", label: `Pending Review (${counts.pending})` },
                {
                  id: "verified",
                  label: `Verified / Active (${counts.verified})`,
                },
                { id: "expired", label: `Expired (${counts.expired})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shop, city, phone..."
              className="h-9 pl-9 text-xs"
            />
          </div>
        </div>

        {/* Shops List */}
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <span>Loading barbershops...</span>
          </div>
        ) : filteredShops.length === 0 ? (
          <Card className="border-dashed border-border bg-card/60">
            <CardContent className="flex flex-col items-center py-14 text-center">
              <Store className="mb-3 h-8 w-8 text-muted-foreground" />
              <p className="font-semibold">No barbershops in this view</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try switching tabs or clearing your search query.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredShops.map((shop) => {
              const isExp = isShopSubscriptionExpired(shop);
              const vStatus = shop.verification_status ?? "pending";
              const sStatus = shop.subscription_status ?? "trial";
              const coverUrl =
                shop.cover_image_url ||
                (Array.isArray(shop.gallery_urls) ? shop.gallery_urls[0] : null);
              const proofUrl = shop.verification_proof_url;

              return (
                <Card
                  key={shop.id}
                  className="border-border/80 bg-card/90 shadow-sm"
                >
                  <CardContent className="space-y-4 p-5">
                    {/* Top Row: Identity + Status Badges */}
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-foreground">
                            {shop.name}
                          </h2>
                          {vStatus === "verified" ? (
                            <Badge className="border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                              Verified
                            </Badge>
                          ) : vStatus === "rejected" ? (
                            <Badge className="border-destructive/40 bg-destructive/15 text-destructive">
                              Rejected
                            </Badge>
                          ) : (
                            <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300">
                              Pending Review
                            </Badge>
                          )}

                          {isExp ? (
                            <Badge className="border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-300">
                              Expired
                            </Badge>
                          ) : sStatus === "active" ? (
                            <Badge className="border-primary/40 bg-primary/15 text-primary">
                              Paid Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary">30-Day Trial</Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
                            {shop.city}
                            {shop.district ? `, ${shop.district}` : ""}
                            {shop.address ? ` • ${shop.address}` : ""}
                          </span>
                          {shop.phone && (
                            <a
                              href={`tel:${shop.phone}`}
                              className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary"
                            >
                              <Phone className="h-3.5 w-3.5 text-primary" />
                              {formatUzPhone(shop.phone)}
                            </a>
                          )}
                          {shop.created_at && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-primary" />
                              Created:{" "}
                              {formatTashkentDate(
                                shop.created_at,
                                "d MMM yyyy, HH:mm",
                                "en"
                              )}
                            </span>
                          )}
                        </div>

                        {/* Trial / Subscription Dates */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                          {shop.trial_ends_at && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-amber-300" />
                              Trial ends:{" "}
                              <strong className="text-foreground/90">
                                {formatTashkentDate(
                                  shop.trial_ends_at,
                                  "d MMM yyyy",
                                  "en"
                                )}
                              </strong>
                            </span>
                          )}
                          {shop.subscription_expires_at && (
                            <span className="inline-flex items-center gap-1">
                              <Crown className="h-3 w-3 text-primary" />
                              Paid expires:{" "}
                              <strong className="text-foreground/90">
                                {formatTashkentDate(
                                  shop.subscription_expires_at,
                                  "d MMM yyyy",
                                  "en"
                                )}
                              </strong>
                            </span>
                          )}
                          {vStatus === "verified" && (
                            <Link
                              href={`/barbershops/${shop.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                            >
                              View Public Page
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* Social / Map Link Button */}
                      {shop.social_or_map_link && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="shrink-0"
                        >
                          <a
                            href={normalizeExternalUrl(shop.social_or_map_link)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-primary" />
                            Open Instagram / Map
                          </a>
                        </Button>
                      )}
                    </div>

                    {/* Verification Proof & Cover Image Previews */}
                    {(proofUrl || coverUrl) && (
                      <div className="flex flex-wrap gap-3">
                        {proofUrl && (
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(proofUrl)}
                            className="group relative overflow-hidden rounded-xl border border-primary/35 bg-secondary/40 text-left cursor-pointer"
                          >
                            <div className="h-24 w-40 overflow-hidden bg-background">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={proofUrl}
                                alt={`${shop.name} proof`}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <span className="flex items-center gap-1 bg-card/95 px-2 py-1 text-[11px] font-medium text-primary">
                              <ImageIcon className="h-3 w-3" />
                              Verification Proof
                            </span>
                          </button>
                        )}

                        {coverUrl && (
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(coverUrl)}
                            className="group relative overflow-hidden rounded-xl border border-border bg-secondary/40 text-left cursor-pointer"
                          >
                            <div className="h-24 w-40 overflow-hidden bg-background">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={coverUrl}
                                alt={`${shop.name} cover`}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <span className="flex items-center gap-1 bg-card/95 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                              <ImageIcon className="h-3 w-3" />
                              Cover Photo
                            </span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setConfirmState({ shop, action: "approve_trial" })
                        }
                        className="bg-emerald-600 text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve &amp; Start 30-Day Free Trial
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setConfirmState({ shop, action: "activate_paid" })
                        }
                      >
                        <Crown className="h-3.5 w-3.5" />
                        Activate / Extend Paid Plan (+30 Days)
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setConfirmState({ shop, action: "expire" })
                        }
                        className="border-amber-500/40 text-amber-300 hover:bg-amber-500/15 hover:text-amber-200"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Mark as Expired
                      </Button>

                      {shop.telegram_chat_id && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={remindingShopId === shop.id}
                          onClick={() => void handleManualReminder(shop)}
                          className="border-sky-500/40 text-sky-300 hover:bg-sky-500/15 hover:text-sky-200"
                        >
                          {remindingShopId === shop.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          Remind via Telegram
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setRejectionReason(shop.rejection_reason ?? "");
                          setConfirmState({ shop, action: "reject" });
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Confirmation Dialog */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submittingAction) {
              setConfirmState(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-foreground">
              {confirmState.action === "approve_trial"
                ? "Approve & Start 30-Day Free Trial?"
                : confirmState.action === "activate_paid"
                  ? "Activate / Extend Paid Plan (+30 Days)?"
                  : confirmState.action === "expire"
                    ? "Mark Shop as Expired?"
                    : "Reject Barbershop Verification?"}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Shop: <strong className="text-foreground">{confirmState.shop.name}</strong>
              {confirmState.action === "approve_trial" &&
                " — This will verify the shop, publish it on the public marketplace, and set trial_ends_at to 30 days from now."}
              {confirmState.action === "activate_paid" &&
                " — This will verify the shop, set subscription_status to active, and extend subscription_expires_at by 30 days."}
              {confirmState.action === "expire" &&
                " — This will set subscription_status to expired and disable online booking on its public page."}
              {confirmState.action === "reject" &&
                " — This will hide the shop from the marketplace and display a rejection banner in the owner's portal."}
            </p>

            {confirmState.action === "reject" && (
              <div className="mt-4 space-y-1.5">
                <label
                  htmlFor="reject-reason"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Rejection reason (optional)
                </label>
                <Textarea
                  id="reject-reason"
                  rows={2}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Storefront photo unclear or Instagram link broken"
                />
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={submittingAction}
                onClick={() => setConfirmState(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={
                  confirmState.action === "reject" ? "destructive" : "default"
                }
                disabled={submittingAction}
                onClick={executeAdminAction}
              >
                {submittingAction ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 rounded-full bg-card/90 p-2 text-foreground hover:bg-secondary cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Admin preview"
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
