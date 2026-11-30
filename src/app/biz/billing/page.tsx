"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  Loader2,
  Send,
  AlertTriangle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import { getShopSubscriptionSummary } from "@/lib/biz/subscription";
import { formatTashkentDate } from "@/lib/uzbekistan/timezone";
import {
  BizAuthRequiredCard,
  BizCreateShopFirstCard,
} from "@/components/biz/shop-guard-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const DEFAULT_PAYMENT_CARD = "8600 0000 0000 0000 (BRONIM — Payme / Click)";

export default function BizBillingPage() {
  const { locale, t } = useI18n();
  const { user, shop, loading } = useOwnerShop();
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{t.biz.common.loading}</span>
      </div>
    );
  }

  if (!user) return <BizAuthRequiredCard />;
  if (!shop) return <BizCreateShopFirstCard />;

  const summary = getShopSubscriptionSummary(shop);
  const paymentCardInfo =
    process.env.NEXT_PUBLIC_PAYMENT_CARD_INFO?.trim() || DEFAULT_PAYMENT_CARD;
  const adminTelegramHandle = (
    process.env.NEXT_PUBLIC_ADMIN_TELEGRAM_USERNAME?.trim() || "bronim_admin"
  ).replace(/^@/, "");

  const prefilledTelegramText = `Assalomu alaykum! BRONIM oylik obuna to'lov chekini yuboryapman.\n\nBarbershop: ${shop.name}\nSlug: ${shop.slug}\nShop ID: ${shop.id}`;
  const telegramRenewUrl = `https://t.me/${adminTelegramHandle}?text=${encodeURIComponent(
    prefilledTelegramText
  )}`;

  async function handleCopyCard() {
    try {
      await navigator.clipboard.writeText(paymentCardInfo);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy ignored
    }
  }

  const planBadge =
    summary.planState === "active" ? (
      <Badge className="gap-1 border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-emerald-300">
        <Crown className="h-3.5 w-3.5" />
        {t.biz.billingPage.planActive}
      </Badge>
    ) : summary.planState === "expired" ? (
      <Badge className="gap-1 border-destructive/40 bg-destructive/15 px-3 py-1 text-destructive">
        <AlertTriangle className="h-3.5 w-3.5" />
        {t.biz.billingPage.planExpired}
      </Badge>
    ) : (
      <Badge className="gap-1 border-primary/40 bg-primary/15 px-3 py-1 text-primary">
        <Clock className="h-3.5 w-3.5" />
        {t.biz.billingPage.planTrial}
      </Badge>
    );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t.biz.billingPage.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.biz.billingPage.subtitle}
        </p>
      </div>

      {/* Current Plan Status & Monthly Pricing */}
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="border-border/80 bg-card/90">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider">
              {t.biz.billingPage.currentPlanTitle}
            </CardDescription>
            <div className="pt-1">{planBadge}</div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-foreground">
                {summary.expiresAtIso ? summary.daysRemaining : "—"}
              </span>
              {summary.expiresAtIso && (
                <span className="text-sm text-muted-foreground">
                  {t.biz.billingPage.daysRemaining}
                </span>
              )}
            </div>

            <div className="rounded-xl border border-border/80 bg-secondary/35 px-3.5 py-2.5 text-xs">
              <span className="text-muted-foreground">
                {t.biz.billingPage.expiresOn}:{" "}
              </span>
              <strong className="text-foreground">
                {summary.expiresAtIso
                  ? formatTashkentDate(
                      summary.expiresAtIso,
                      "d MMMM yyyy, HH:mm",
                      locale
                    )
                  : t.biz.billingPage.noExpiryYet}
              </strong>
            </div>

            <div className="text-[11px] text-muted-foreground">
              {t.biz.billingPage.shopIdLabel}:{" "}
              <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-foreground">
                {shop.id}
              </code>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-gradient-to-br from-card via-card to-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Crown className="h-5 w-5 text-primary" />
              {t.biz.billingPage.pricingTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight text-primary">
                {t.biz.billingPage.monthlyPrice}
              </span>
              <span className="text-sm text-muted-foreground">
                {t.biz.billingPage.perMonth}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-foreground/90 sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{t.biz.billingPage.planFeature1}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{t.biz.billingPage.planFeature2}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{t.biz.billingPage.planFeature3}</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Renewal & Payment Options */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          {t.biz.billingPage.paymentMethodsTitle}
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Option 1: Payme / Click Card Transfer */}
          <Card className="border-border/80 bg-card/90">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    {t.biz.billingPage.cardTransferTitle}
                  </CardTitle>
                  <CardDescription className="mt-0.5 text-xs">
                    {t.biz.billingPage.cardTransferDesc}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/45 px-3.5 py-3">
                <code className="break-all font-mono text-xs font-semibold text-foreground sm:text-sm">
                  {paymentCardInfo}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleCopyCard}
                  className="shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      {t.biz.billingPage.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.biz.billingPage.copyCard}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Option 2: Direct Telegram Renewal Request */}
          <Card className="border-border/80 bg-card/90">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25">
                  <Send className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">
                    {t.biz.billingPage.telegramRenewTitle}
                  </CardTitle>
                  <CardDescription className="mt-0.5 text-xs">
                    {t.biz.billingPage.telegramRenewDesc}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full" size="lg">
                <a
                  href={telegramRenewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send className="h-4 w-4" />
                  {t.biz.billingPage.sendReceiptBtn}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
