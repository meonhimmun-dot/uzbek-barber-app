import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { I18nProvider, LOCALE_COOKIE_NAME } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: {
    default: "BRONIM — Barbershop Booking Platform for Uzbekistan",
    template: "%s | BRONIM",
  },
  applicationName: "BRONIM",
  description:
    "Discover top barbershops across Uzbekistan on BRONIM, compare transparent UZS pricing, and book appointments in Asia/Tashkent time.",
  openGraph: {
    title: "BRONIM — Barbershop Booking Platform for Uzbekistan",
    description:
      "Discover top barbershops across Uzbekistan on BRONIM, compare transparent UZS pricing, and book appointments in Asia/Tashkent time.",
    siteName: "BRONIM",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const initialLocale: Locale =
    cookieLocale === "ru" || cookieLocale === "en" ? cookieLocale : "uz";

  return (
    <html lang={initialLocale} className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/30 selection:text-foreground">
        <I18nProvider initialLocale={initialLocale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
