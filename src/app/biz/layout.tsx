"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Scissors,
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  UserCheck,
  Store,
  CreditCard,
  ArrowLeft,
  Clock,
  AlertTriangle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { isAdminEmail } from "@/lib/auth/admin";
import { useOwnerShop } from "@/lib/biz/use-owner-shop";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthUserMenu } from "@/components/auth-user-menu";
import { cn } from "@/lib/utils";

export default function BizLayout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading: authLoading } = useCurrentUser();
  const { shop } = useOwnerShop();

  // Strictly block customers from accessing any /biz route
  useEffect(() => {
    if (!authLoading && user && role !== "owner") {
      router.replace("/my-bookings");
    }
  }, [authLoading, user, role, router]);

  if (authLoading || (user && role !== "owner")) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-background text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>{t.biz.common.loading}</span>
      </div>
    );
  }

  const navItems = [
    { href: "/biz", label: t.biz.overview, icon: LayoutDashboard, exact: true },
    { href: "/biz/calendar", label: t.biz.calendar, icon: CalendarDays, exact: false },
    { href: "/biz/barbers", label: t.biz.barbers, icon: Scissors, exact: false },
    { href: "/biz/services", label: t.biz.services, icon: Sparkles, exact: false },
    { href: "/biz/billing", label: t.biz.billing, icon: CreditCard, exact: false },
    { href: "/biz/settings", label: t.biz.settings, icon: Store, exact: false },
  ];

  const isItemActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const verificationStatus = shop?.verification_status ?? null;

  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card/60 md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
            <Scissors className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-none">{t.brand.name}</span>
            <span className="mt-0.5 text-[11px] font-medium text-primary">
              {t.biz.portalLabel}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Business navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/15 text-primary ring-1 ring-primary/25"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-border p-3">
          <Link
            href="/privacy"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {t.legal.privacyLinkLabel}
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.biz.backToMarketplace}
          </Link>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link href="/biz" className="flex items-center gap-2 md:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/25">
                <Scissors className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold">{t.biz.portalLabel}</span>
            </Link>
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:inline-flex">
              <UserCheck className="h-3.5 w-3.5 text-primary" />
              {t.biz.timezoneNote}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAdminEmail(user?.email) && (
              <Link
                href="/admin"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/15 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/25"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}
            <ThemeToggle />
            <LanguageSwitcher />
            <AuthUserMenu variant="biz" />
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 md:pb-8 lg:p-8">
          {/* Verification Status Banner */}
          {shop && verificationStatus === "pending" && (
            <div className="mx-auto mb-6 max-w-5xl rounded-2xl border border-amber-500/45 bg-amber-500/12 p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                    {t.biz.settingsPage.pendingBannerTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-100/85 sm:text-sm">
                    {t.biz.settingsPage.pendingBannerDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {shop && verificationStatus === "rejected" && (
            <div className="mx-auto mb-6 max-w-5xl rounded-2xl border border-destructive/50 bg-destructive/12 p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-destructive/20 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-destructive">
                    {t.biz.settingsPage.rejectedBannerTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-destructive/90 sm:text-sm">
                    {shop.rejection_reason?.trim()
                      ? `${shop.rejection_reason.trim()} — ${t.biz.settingsPage.rejectedBannerDesc}`
                      : t.biz.settingsPage.rejectedBannerDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile business navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
