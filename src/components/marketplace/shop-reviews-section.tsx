"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Star,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import type { ReviewRecord } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ShopReviewsSectionProps {
  barbershopId: string;
  reviews: ReviewRecord[];
  onReviewAdded: (review: ReviewRecord) => void;
}

interface PgLikeError {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
}

function formatSupabaseError(err: PgLikeError | null | undefined, fallback: string): string {
  if (!err) return fallback;
  const codePrefix = err.code ? `[${err.code}] ` : "";
  const parts = [err.message, err.details, err.hint].filter(
    (v): v is string => typeof v === "string" && v.trim().length > 0
  );
  return parts.length > 0 ? `${codePrefix}${parts.join(" — ")}` : fallback;
}

export function ShopReviewsSection({
  barbershopId,
  reviews,
  onReviewAdded,
}: ShopReviewsSectionProps) {
  const { locale, t } = useI18n();
  const { displayName } = useCurrentUser();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewerName, setReviewerName] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (displayName && !reviewerName) {
      setReviewerName(displayName);
    }
  }, [displayName, reviewerName]);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setError(t.shopProfile.reviewCommentRequired);
      return;
    }

    const finalName =
      reviewerName.trim() || displayName || t.shopProfile.guestReviewer;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      // 1. Ensure logged-in user has a public.profiles row (avoids customer_id FK errors)
      let resolvedCustomerId: string | null = null;
      let latestBookingId: string | null = null;

      if (authUser) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", authUser.id)
          .maybeSingle();

        if (existingProfile) {
          resolvedCustomerId = authUser.id;
        } else {
          const fallbackRole =
            authUser.user_metadata?.role === "owner" ? "owner" : "customer";
          const { error: upsertErr } = await supabase.from("profiles").upsert(
            {
              id: authUser.id,
              full_name: finalName,
              role: fallbackRole,
            },
            { onConflict: "id" }
          );
          resolvedCustomerId = upsertErr ? null : authUser.id;
        }

        // 2. Link to the user's most recent booking at this barbershop if one exists
        const { data: recentBooking } = await supabase
          .from("bookings")
          .select("id")
          .eq("barbershop_id", barbershopId)
          .eq("customer_id", authUser.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (recentBooking?.id) {
          latestBookingId = recentBooking.id as string;
        }
      }

      // 3. Attempt insert with customer_name & optional booking_id
      const basePayload: Record<string, unknown> = {
        barbershop_id: barbershopId,
        customer_id: resolvedCustomerId,
        rating,
        comment: trimmedComment,
      };
      if (latestBookingId) {
        basePayload.booking_id = latestBookingId;
      }

      let insertResult = await supabase
        .from("reviews")
        .insert({ ...basePayload, customer_name: finalName })
        .select("*")
        .single();

      // Fallback if customer_name column does not exist in schema
      if (insertResult.error) {
        const errMsg = `${insertResult.error.message ?? ""} ${insertResult.error.details ?? ""}`.toLowerCase();
        if (
          errMsg.includes("customer_name") ||
          insertResult.error.code === "42703" ||
          insertResult.error.code === "PGRST204"
        ) {
          // Try with reviewer_name, then without any name column
          const withReviewerName = await supabase
            .from("reviews")
            .insert({ ...basePayload, reviewer_name: finalName })
            .select("*")
            .single();

          if (withReviewerName.error) {
            const msg2 = `${withReviewerName.error.message ?? ""}`.toLowerCase();
            if (
              msg2.includes("reviewer_name") ||
              withReviewerName.error.code === "42703" ||
              withReviewerName.error.code === "PGRST204"
            ) {
              insertResult = await supabase
                .from("reviews")
                .insert(basePayload)
                .select("*")
                .single();
            } else {
              insertResult = withReviewerName;
            }
          } else {
            insertResult = withReviewerName;
          }
        }
      }

      if (insertResult.error) {
        setError(
          formatSupabaseError(insertResult.error, t.biz.common.genericError)
        );
        return;
      }

      if (insertResult.data) {
        const created = insertResult.data as ReviewRecord;
        onReviewAdded({
          ...created,
          customer_name: created.customer_name || created.reviewer_name || finalName,
        });
      }

      setComment("");
      setRating(5);
      setSuccess(t.shopProfile.reviewSubmitted);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.biz.common.genericError
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Average Rating Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card/80 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30">
            <span className="text-xl font-bold leading-none">
              {avgRating !== null ? avgRating.toFixed(1) : "—"}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-4 w-4",
                    avgRating !== null && star <= Math.round(avgRating)
                      ? "fill-primary text-primary"
                      : "text-muted-foreground/40"
                  )}
                />
              ))}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {t.shopProfile.basedOnReviews} {reviews.length}
            </p>
          </div>
        </div>
      </div>

      {/* Write a Review Form */}
      <Card className="border-border/80 bg-card/90">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquarePlus className="h-4 w-4 text-primary" />
            {t.shopProfile.writeReviewTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="break-words">{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Star Picker */}
            <div className="space-y-1.5">
              <Label>{t.shopProfile.yourRating}</Label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="rounded-md p-1 transition-transform hover:scale-110 cursor-pointer"
                      aria-label={`${star} stars`}
                    >
                      <Star
                        className={cn(
                          "h-6 w-6 transition-colors",
                          active
                            ? "fill-primary text-primary"
                            : "text-muted-foreground/40"
                        )}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-sm font-semibold text-primary">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-author">{t.shopProfile.yourName}</Label>
              <Input
                id="review-author"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder={t.shopProfile.yourNamePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment">
                {t.shopProfile.yourComment} *
              </Label>
              <Textarea
                id="review-comment"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.shopProfile.yourCommentPlaceholder}
              />
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.shopProfile.submittingReview}
                </>
              ) : (
                t.shopProfile.submitReview
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-secondary/20 px-6 py-10 text-center text-sm text-muted-foreground">
          {t.shopProfile.noReviewsYet}
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-xl border border-border/80 bg-card/85 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {review.customer_name?.trim() ||
                        review.reviewer_name?.trim() ||
                        t.shopProfile.guestReviewer}
                    </p>
                    {review.created_at && (
                      <p className="text-[11px] text-muted-foreground">
                        {formatTashkentDate(
                          review.created_at,
                          "d MMM yyyy",
                          locale
                        )}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "h-3.5 w-3.5",
                        star <= review.rating
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
              </div>

              {review.comment && (
                <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
