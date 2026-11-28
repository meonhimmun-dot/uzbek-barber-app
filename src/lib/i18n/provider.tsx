"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dictionaries, type Dictionary, type Locale } from "@/lib/i18n/dictionaries";
import { createClient } from "@/lib/supabase/client";

export const LOCALE_STORAGE_KEY = "uzbarber_locale";
export const LOCALE_COOKIE_NAME = "uzbarber_locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function isValidLocale(value: string | null | undefined): value is Locale {
  return value === "uz" || value === "ru" || value === "en";
}

export function I18nProvider({
  children,
  initialLocale = "uz",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isValidLocale(stored) && stored !== locale) {
        setLocaleState(stored);
        document.cookie = `${LOCALE_COOKIE_NAME}=${stored}; path=/; max-age=31536000; SameSite=Lax`;
      }
    } catch {
      // Ignore storage access errors
    }
    // Only sync from localStorage on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage write errors
    }
    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;

    // Best-effort sync of preferred_lang to profiles if a user is signed in
    void (async () => {
      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          await supabase
            .from("profiles")
            .update({ preferred_lang: nextLocale })
            .eq("id", session.user.id);
        }
      } catch {
        // Ignore when unauthenticated or offline
      }
    })();
  }, []);

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t: dictionaries[locale],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
