"use client";

import Link from "next/link";
import { CalendarCheck, Scissors, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { isAdminEmail } from "@/lib/auth/admin";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthUserMenu } from "@/components/auth-user-menu";

export function SiteHeader() {
  const { t } = useI18n();
  const { user, role } = useCurrentUser();
  const isCustomer = Boolean(user && role === "customer");
  const isAdmin = isAdminEmail(user?.email);
  const forBusinessHref = user && role === "owner" ? "/biz" : "/register?role=owner";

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
            href="/my-bookings"
            className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-primary" />
            {t.nav.myBookings}
          </Link>
          {!isCustomer && (
            <Link
              href={forBusinessHref}
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-primary"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              {t.nav.forBusiness}
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/35 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-primary/40 bg-primary/15 px-2 text-xs font-semibold text-primary md:hidden"
              title="Admin"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
          <Link
            href="/my-bookings"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border/80 bg-secondary/40 px-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40 md:hidden"
            title={t.nav.myBookings}
          >
            <CalendarCheck className="h-3.5 w-3.5 text-primary" />
            <span className="hidden xs:inline">{t.nav.myBookings}</span>
          </Link>
          <ThemeToggle />
          <LanguageSwitcher />
          <AuthUserMenu variant="marketplace" />
        </div>
      </div>
    </header>
  );
}
