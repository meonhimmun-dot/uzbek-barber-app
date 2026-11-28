import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { I18nProvider, LOCALE_COOKIE_NAME } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = {
  title: "UstaBook — Barbershop Booking Platform for Uzbekistan",
  description:
    "Discover top barbershops across Uzbekistan, compare transparent UZS pricing, and book appointments in Asia/Tashkent time.",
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
