"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { formatUzPhone } from "@/lib/uzbekistan/phone";

export interface UzPhoneInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "type"
  > {
  value: string;
  onValueChange: (formattedValue: string) => void;
}

export const UzPhoneInput = React.forwardRef<HTMLInputElement, UzPhoneInputProps>(
  ({ value, onValueChange, placeholder = "+998 90 123 45 67", ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = formatUzPhone(e.target.value);
      onValueChange(next);
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      if (!value) {
        onValueChange("+998 ");
      }
      props.onFocus?.(e);
    };

    return (
      <Input
        ref={ref}
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        maxLength={17}
        {...props}
      />
    );
  }
);

UzPhoneInput.displayName = "UzPhoneInput";
