"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scissors,
  User,
  Store,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/provider";
import { isValidUzPhone, normalizeUzPhone } from "@/lib/uzbekistan/phone";
import type { UserRole } from "@/types/database";
import { SiteHeader } from "@/components/site-header";
import { UzPhoneInput } from "@/components/uz-phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("customer");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Pre-select "owner" when navigated from "For Business" / owner onboarding links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("role") === "owner") {
      setRole("owner");
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isValidUzPhone(phone)) {
      setError(t.auth.phoneInvalid);
      return;
    }

    setLoading(true);
    const normalizedPhone = normalizeUzPhone(phone);

    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: normalizedPhone,
            role,
            preferred_lang: locale,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message || t.auth.genericError);
        setLoading(false);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert(
          {
            id: data.user.id,
            full_name: fullName.trim(),
            phone: normalizedPhone,
            role,
            preferred_lang: locale,
          },
          { onConflict: "id" }
        );

        if (profileError && data.session) {
          setError(profileError.message || t.auth.profileSaveError);
          setLoading(false);
          return;
        }

        if (data.session) {
          router.push(role === "owner" ? "/biz" : "/");
          router.refresh();
          return;
        }

        setNotice(t.auth.checkEmailNotice);
      }
    } catch {
      setError(t.auth.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-10 sm:py-16">
        <Card className="border-border/90 bg-card/95 shadow-xl shadow-black/20">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <Scissors className="h-5 w-5" />
            </div>
            <CardTitle className="text-2xl">{t.auth.registerTitle}</CardTitle>
            <CardDescription>{t.auth.registerSubtitle}</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {notice && (
                <div className="flex items-start gap-2.5 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-primary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label>{t.auth.roleLabel}</Label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all cursor-pointer",
                      role === "customer"
                        ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/40"
                        : "border-border bg-secondary/40 text-muted-foreground hover:border-border/80 hover:text-foreground"
                    )}
                  >
                    <User
                      className={cn(
                        "h-4 w-4",
                        role === "customer" ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {t.auth.roleCustomer}
                    </span>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {t.auth.roleCustomerDesc}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("owner")}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-all cursor-pointer",
                      role === "owner"
                        ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/40"
                        : "border-border bg-secondary/40 text-muted-foreground hover:border-border/80 hover:text-foreground"
                    )}
                  >
                    <Store
                      className={cn(
                        "h-4 w-4",
                        role === "owner" ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {t.auth.roleOwner}
                    </span>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {t.auth.roleOwnerDesc}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullName">{t.auth.fullNameLabel}</Label>
                <Input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder={t.auth.fullNamePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t.auth.phoneLabel}</Label>
                <UzPhoneInput
                  id="phone"
                  required
                  placeholder={t.auth.phonePlaceholder}
                  value={phone}
                  onValueChange={setPhone}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t.auth.emailLabel}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder={t.auth.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t.auth.passwordLabel}</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder={t.auth.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.auth.submitting}
                  </>
                ) : (
                  t.auth.registerButton
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                {t.auth.haveAccount}{" "}
                <Link
                  href="/login"
                  className="font-medium text-primary hover:underline"
                >
                  {t.auth.loginLink}
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  );
}
