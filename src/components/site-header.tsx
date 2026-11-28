"use client";

import Link from "next/link";
import { Scissors, LayoutDashboard } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
            <Scissors className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight leading-none">
              {t.brand.name}
            </span>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              Uzbekistan
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link
            href="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {t.nav.discover}
          </Link>
          <Link
            href="/biz"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {t.nav.forBusiness}
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">{t.nav.login}</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">{t.nav.register}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
