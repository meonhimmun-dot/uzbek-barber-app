"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  LayoutDashboard,
  Loader2,
  LogOut,
  Store,
  User as UserIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AuthUserMenuProps {
  variant?: "marketplace" | "biz";
}

export function AuthUserMenu({ variant = "marketplace" }: AuthUserMenuProps) {
  const { t } = useI18n();
  const router = useRouter();
  const { user, role, displayName, loading } = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="h-8 w-24 animate-pulse rounded-lg bg-secondary/60" />
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">{t.nav.login}</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">{t.nav.register}</Link>
        </Button>
      </div>
    );
  }

  const isOwner = role === "owner";

  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      {/* User Identity + Role Badge */}
      <div className="hidden items-center gap-2 rounded-lg border border-border/80 bg-secondary/40 px-2.5 py-1.5 lg:flex">
        <UserIcon className="h-3.5 w-3.5 text-primary" />
        <span className="max-w-[130px] truncate text-xs font-semibold text-foreground">
          {displayName}
        </span>
        <Badge
          variant={isOwner ? "default" : "secondary"}
          className="px-1.5 py-0 text-[10px]"
        >
          {isOwner ? t.nav.roleOwner : t.nav.roleCustomer}
        </Badge>
      </div>

      {/* Role / View Switcher Button */}
      {variant === "marketplace" ? (
        isOwner ? (
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
            <Link href="/biz">
              <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">{t.nav.businessPortal}</span>
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
            <Link href="/my-bookings">
              <CalendarCheck className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">{t.nav.myBookings}</span>
            </Link>
          </Button>
        )
      ) : (
        <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 px-2.5 text-xs">
          <Link href={isOwner ? "/" : "/my-bookings"}>
            {isOwner ? (
              <Store className="h-3.5 w-3.5 text-primary" />
            ) : (
              <CalendarCheck className="h-3.5 w-3.5 text-primary" />
            )}
            <span className="hidden sm:inline">
              {isOwner ? t.nav.discover : t.nav.myBookings}
            </span>
          </Link>
        </Button>
      )}

      {/* Logout Button */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={signingOut}
        onClick={handleLogout}
        title={t.nav.signOut}
        className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        {signingOut ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LogOut className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">
          {signingOut ? t.nav.signingOut : t.nav.signOut}
        </span>
      </Button>
    </div>
  );
}
