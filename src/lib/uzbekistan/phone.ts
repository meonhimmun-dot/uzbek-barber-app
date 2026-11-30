export interface CountryDialOption {
  code: string; // e.g. "+998", "+7", or "+" for custom
  iso: string;
  label: string;
  name: string;
  minDigits: number;
  maxDigits: number;
  placeholder: string;
}

export const PHONE_COUNTRY_OPTIONS: CountryDialOption[] = [
  {
    code: "+998",
    iso: "UZ",
    label: "UZ +998",
    name: "Uzbekistan",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "90 123 45 67",
  },
  {
    code: "+7",
    iso: "RU/KZ",
    label: "RU/KZ +7",
    name: "Russia / Kazakhstan",
    minDigits: 10,
    maxDigits: 10,
    placeholder: "916 123 45 67",
  },
  {
    code: "+996",
    iso: "KG",
    label: "KG +996",
    name: "Kyrgyzstan",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "700 123 456",
  },
  {
    code: "+992",
    iso: "TJ",
    label: "TJ +992",
    name: "Tajikistan",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "90 123 45 67",
  },
  {
    code: "+993",
    iso: "TM",
    label: "TM +993",
    name: "Turkmenistan",
    minDigits: 8,
    maxDigits: 8,
    placeholder: "65 12 34 56",
  },
  {
    code: "+971",
    iso: "AE",
    label: "AE +971",
    name: "UAE",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "50 123 4567",
  },
  {
    code: "+90",
    iso: "TR",
    label: "TR +90",
    name: "Turkey",
    minDigits: 10,
    maxDigits: 10,
    placeholder: "532 123 45 67",
  },
  {
    code: "+34",
    iso: "ES",
    label: "ES +34",
    name: "Spain",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "612 34 56 78",
  },
  {
    code: "+1",
    iso: "US/CA",
    label: "US/CA +1",
    name: "USA / Canada",
    minDigits: 10,
    maxDigits: 10,
    placeholder: "415 555 0199",
  },
  {
    code: "+",
    iso: "INTL",
    label: "Other +",
    name: "Custom international",
    minDigits: 7,
    maxDigits: 15,
    placeholder: "44 7700 900077",
  },
];

// Longest prefixes first so +998/+996/+992/+993/+971 match before +90/+7/+1
const PRESET_CODES_BY_LENGTH = PHONE_COUNTRY_OPTIONS.filter(
  (o) => o.code !== "+"
).sort((a, b) => b.code.length - a.code.length);

export function getCountryOption(code: string): CountryDialOption {
  return (
    PHONE_COUNTRY_OPTIONS.find((o) => o.code === code) ??
    PHONE_COUNTRY_OPTIONS[0]
  );
}

/**
 * Splits a phone string into `{ code, localDigits }`.
 * Defaults to `+998` if the string is empty or has no leading `+`.
 */
export function parsePhoneParts(input: string): {
  code: string;
  localDigits: string;
} {
  const trimmed = (input ?? "").trim();
  if (!trimmed) {
    return { code: "+998", localDigits: "" };
  }

  const allDigits = trimmed.replace(/\D/g, "");
  if (!allDigits) {
    return { code: trimmed.startsWith("+") ? "+" : "+998", localDigits: "" };
  }

  // Match against known dial codes when input starts with "+" or matches 998...
  if (trimmed.startsWith("+")) {
    for (const opt of PRESET_CODES_BY_LENGTH) {
      const codeDigits = opt.code.slice(1);
      if (allDigits.startsWith(codeDigits)) {
        return {
          code: opt.code,
          localDigits: allDigits.slice(codeDigits.length, codeDigits.length + opt.maxDigits),
        };
      }
    }
    return {
      code: "+",
      localDigits: allDigits.slice(0, 15),
    };
  }

  // Legacy raw digits without "+"
  if (allDigits.startsWith("998")) {
    return {
      code: "+998",
      localDigits: allDigits.slice(3, 12),
    };
  }

  return {
    code: "+998",
    localDigits: allDigits.slice(0, 9),
  };
}

/**
 * Formats local digits according to the selected dial code.
 */
export function formatLocalDigits(code: string, rawDigits: string): string {
  const opt = getCountryOption(code);
  const digits = rawDigits.replace(/\D/g, "").slice(0, opt.maxDigits);
  if (!digits) return "";

  if (code === "+998" || code === "+992") {
    const p1 = digits.slice(0, 2);
    const p2 = digits.slice(2, 5);
    const p3 = digits.slice(5, 7);
    const p4 = digits.slice(7, 9);
    return [p1, p2, p3, p4].filter(Boolean).join(" ");
  }

  if (code === "+7" || code === "+90" || code === "+1") {
    const p1 = digits.slice(0, 3);
    const p2 = digits.slice(3, 6);
    const p3 = digits.slice(6, 8);
    const p4 = digits.slice(8, 10);
    return [p1, p2, p3, p4].filter(Boolean).join(" ");
  }

  if (code === "+996" || code === "+34") {
    const p1 = digits.slice(0, 3);
    const p2 = digits.slice(3, 6);
    const p3 = digits.slice(6, 9);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }

  if (code === "+971") {
    const p1 = digits.slice(0, 2);
    const p2 = digits.slice(2, 5);
    const p3 = digits.slice(5, 9);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }

  if (code === "+993") {
    const p1 = digits.slice(0, 2);
    const p2 = digits.slice(2, 4);
    const p3 = digits.slice(4, 6);
    const p4 = digits.slice(6, 8);
    return [p1, p2, p3, p4].filter(Boolean).join(" ");
  }

  // Custom international: group cleanly in 3-digit chunks
  return digits.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

/**
 * Formats any international phone number into a clean readable string
 * (e.g. `+998 90 123 45 67`, `+7 916 123 45 67`, `+971 50 123 4567`).
 */
export function formatInternationalPhone(input: string): string {
  const { code, localDigits } = parsePhoneParts(input);
  const formattedLocal = formatLocalDigits(code, localDigits);
  if (code === "+") {
    return formattedLocal ? `+${formattedLocal}` : "+";
  }
  return formattedLocal ? `${code} ${formattedLocal}` : `${code} `;
}

/**
 * Normalizes any international phone input into clean E.164 format (`+<digits>`).
 * Returns an empty string if no local digits are present.
 */
export function normalizeInternationalPhone(input: string): string {
  const { code, localDigits } = parsePhoneParts(input);
  if (!localDigits) return "";
  if (code === "+") {
    return `+${localDigits}`;
  }
  return `${code}${localDigits}`;
}

/**
 * Validates that the phone number has the right number of digits for its country code:
 * - `+998`: 9 local digits
 * - `+7`: 10 local digits
 * - Other preset codes: matches country minDigits..maxDigits (or 7–12 digits)
 * - Custom `+`: 7–15 total digits
 */
export function isValidInternationalPhone(input: string): boolean {
  const { code, localDigits } = parsePhoneParts(input);
  const opt = getCountryOption(code);
  return (
    localDigits.length >= opt.minDigits && localDigits.length <= opt.maxDigits
  );
}

// Backwards-compatible aliases used across the codebase
export function extractUzLocalDigits(input: string): string {
  return parsePhoneParts(input).localDigits;
}

export function formatUzPhone(input: string): string {
  return formatInternationalPhone(input);
}

export function normalizeUzPhone(input: string): string {
  return normalizeInternationalPhone(input);
}

export function isValidUzPhone(input: string): boolean {
  return isValidInternationalPhone(input);
}
