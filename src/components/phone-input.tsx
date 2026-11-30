"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import {
  formatLocalDigits,
  getCountryOption,
  parsePhoneParts,
  PHONE_COUNTRY_OPTIONS,
} from "@/lib/uzbekistan/phone";
import { cn } from "@/lib/utils";

export interface PhoneInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "type"
  > {
  value: string;
  onValueChange: (formattedFullPhone: string) => void;
  containerClassName?: string;
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      value,
      onValueChange,
      className,
      containerClassName,
      disabled,
      placeholder,
      ...props
    },
    ref
  ) => {
    const parsed = React.useMemo(() => parsePhoneParts(value), [value]);
    const [selectedCode, setSelectedCode] = React.useState<string>(
      parsed.code || "+998"
    );

    // Keep selected country code synced when value changes externally (e.g. profile auto-fill)
    React.useEffect(() => {
      if (value && value.trim().length > 1) {
        const nextParsed = parsePhoneParts(value);
        if (nextParsed.code !== selectedCode) {
          setSelectedCode(nextParsed.code);
        }
      }
    }, [value, selectedCode]);

    const activeOption = getCountryOption(selectedCode);
    const localDigits =
      parsed.code === selectedCode ? parsed.localDigits : parsed.localDigits;
    const formattedLocal = formatLocalDigits(selectedCode, localDigits);

    function emitCombined(code: string, rawLocal: string) {
      const formatted = formatLocalDigits(code, rawLocal);
      if (code === "+") {
        onValueChange(formatted ? `+${formatted}` : "+");
      } else {
        onValueChange(formatted ? `${code} ${formatted}` : `${code} `);
      }
    }

    function handleCodeChange(e: React.ChangeEvent<HTMLSelectElement>) {
      const nextCode = e.target.value;
      setSelectedCode(nextCode);
      emitCombined(nextCode, localDigits);
    }

    function handleLocalChange(e: React.ChangeEvent<HTMLInputElement>) {
      const raw = e.target.value;
      // If user pastes a full international number starting with "+", auto-detect its code
      if (raw.trim().startsWith("+")) {
        const pasted = parsePhoneParts(raw);
        setSelectedCode(pasted.code);
        emitCombined(pasted.code, pasted.localDigits);
        return;
      }
      emitCombined(selectedCode, raw);
    }

    return (
      <div className={cn("flex items-center gap-1.5", containerClassName)}>
        <select
          aria-label="Country dial code"
          disabled={disabled}
          value={selectedCode}
          onChange={handleCodeChange}
          className="h-10 shrink-0 rounded-lg border border-input bg-secondary/50 px-2 text-xs font-semibold text-foreground shadow-xs outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {PHONE_COUNTRY_OPTIONS.map((opt) => (
            <option
              key={opt.code}
              value={opt.code}
              className="bg-card text-foreground"
            >
              {opt.label}
            </option>
          ))}
        </select>

        <Input
          ref={ref}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          disabled={disabled}
          placeholder={placeholder ?? activeOption.placeholder}
          value={formattedLocal}
          onChange={handleLocalChange}
          className={cn("flex-1 tabular-nums", className)}
          {...props}
        />
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";
