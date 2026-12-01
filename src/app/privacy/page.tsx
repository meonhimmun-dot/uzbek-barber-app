"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  Scale,
  Send,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PrivacyPolicyPage() {
  const { t } = useI18n();

  const adminTelegramHandle = (
    process.env.NEXT_PUBLIC_ADMIN_TELEGRAM_USERNAME?.trim() || "bronim_admin"
  ).replace(/^@/, "");
  const contactEmail =
    process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim() || "support@bronim.uz";

  const sections = [
    {
      key: "customer",
      icon: ShieldCheck,
      data: t.legal.sections.customer,
    },
    {
      key: "partner",
      icon: Store,
      data: t.legal.sections.partner,
    },
    {
      key: "platform",
      icon: Scale,
      data: t.legal.sections.platform,
    },
    {
      key: "security",
      icon: Lock,
      data: t.legal.sections.security,
    },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.legal.backHome}
          </Link>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="gap-1.5 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.legal.pageBadge}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {t.legal.lastUpdatedLabel}{" "}
                <strong className="text-foreground">
                  {t.legal.lastUpdatedDate}
                </strong>
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t.legal.pageTitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.legal.pageSubtitle}
            </p>
          </div>
        </div>

        {/* 4 Structured Legal Sections */}
        <div className="space-y-5">
          {sections.map(({ key, icon: Icon, data }) => (
            <Card key={key} className="border-border/80 bg-card/95 shadow-sm">
              <CardHeader className="space-y-2 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
                      <Icon className="h-5 w-5" />
                    </span>
                    <CardTitle className="text-lg leading-snug sm:text-xl">
                      {data.title}
                    </CardTitle>
                  </div>
                  <Badge variant="secondary" className="text-[11px]">
                    {data.badge}
                  </Badge>
                </div>
                <CardDescription className="text-sm leading-relaxed">
                  {data.summary}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 pt-1">
                <ul className="space-y-2.5">
                  {data.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {key === "security" && (
                  <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
                    <Button asChild variant="outline" className="justify-start gap-2.5">
                      <a
                        href={`https://t.me/${adminTelegramHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Send className="h-4 w-4 text-primary" />
                        <span>
                          {t.legal.contactTelegramLabel}: @{adminTelegramHandle}
                        </span>
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="justify-start gap-2.5">
                      <a href={`mailto:${contactEmail}`}>
                        <Mail className="h-4 w-4 text-primary" />
                        <span>
                          {t.legal.contactEmailLabel}: {contactEmail}
                        </span>
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
