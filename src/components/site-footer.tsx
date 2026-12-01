"use client";

import Link from "next/link";
import { Scissors, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border/70 bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:justify-start">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors hover:text-primary"
          >
            <Scissors className="h-3.5 w-3.5 text-primary" />
            <span>{t.brand.name}</span>
          </Link>
          <span>
            © {new Date().getFullYear()} {t.brand.name}. {t.brand.tagline}.
          </span>
        </div>

        <Link
          href="/privacy"
          className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          <span>{t.legal.privacyLinkLabel}</span>
        </Link>
      </div>
    </footer>
  );
}
