"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg border border-border bg-secondary/70 p-0.5 text-[11px] font-semibold sm:text-xs",
        className
      )}
    >
      {LOCALES.map((item, idx) => {
        const active = locale === item.code;
        return (
          <span key={item.code} className="inline-flex items-center">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="mx-0.5 text-muted-foreground/40 select-none"
              >
                |
              </span>
            )}
            <button
              type="button"
              onClick={() => setLocale(item.code)}
              aria-pressed={active}
              className={cn(
                "rounded-md px-2 py-1 transition-colors cursor-pointer sm:px-2.5",
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          </span>
        );
      })}
    </div>
  );
}
