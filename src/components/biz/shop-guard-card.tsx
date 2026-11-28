"use client";

import Link from "next/link";
import { Lock, Store, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function BizAuthRequiredCard() {
  const { t } = useI18n();
  return (
    <Card className="mx-auto max-w-lg border-border/80 bg-card/90">
      <CardContent className="flex flex-col items-center py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold">{t.biz.common.signInRequired}</h2>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {t.biz.common.signInRequiredDesc}
        </p>
        <Button asChild className="mt-6">
          <Link href="/login">
            {t.biz.common.signInButton}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function BizCreateShopFirstCard() {
  const { t } = useI18n();
  return (
    <Card className="mx-auto max-w-lg border-primary/25 bg-card/90">
      <CardContent className="flex flex-col items-center py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
          <Store className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold">{t.biz.common.createShopFirst}</h2>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {t.biz.common.createShopFirstDesc}
        </p>
        <Button asChild className="mt-6">
          <Link href="/biz/settings">
            {t.biz.common.goToSettings}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
