import type { VerifiedPhoneReputation } from "@/types/database";
import type { BookingEligibilityResult } from "@/lib/reputation/strikes-server";

export async function checkPhoneBookingEligibility(
  phone: string
): Promise<BookingEligibilityResult | null> {
  try {
    const res = await fetch("/api/reputation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check", phone }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean } & BookingEligibilityResult;
    return data.ok ? data : null;
  } catch {
    return null;
  }
}

export async function reportPhoneStrike(
  phone: string | null | undefined
): Promise<VerifiedPhoneReputation | null> {
  if (!phone) return null;
  try {
    const res = await fetch("/api/reputation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "record_strike", phone }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      reputation?: VerifiedPhoneReputation | null;
    };
    return data.reputation ?? null;
  } catch {
    return null;
  }
}

export async function reportPhoneCompleted(
  phone: string | null | undefined
): Promise<VerifiedPhoneReputation | null> {
  if (!phone) return null;
  try {
    const res = await fetch("/api/reputation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "record_completed", phone }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      reputation?: VerifiedPhoneReputation | null;
    };
    return data.reputation ?? null;
  } catch {
    return null;
  }
}

export async function fetchPhonesReputation(
  phones: string[]
): Promise<Record<string, VerifiedPhoneReputation>> {
  if (phones.length === 0) return {};
  try {
    const res = await fetch("/api/reputation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "batch_lookup", phones }),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      ok?: boolean;
      reputations?: Record<string, VerifiedPhoneReputation>;
    };
    return data.reputations ?? {};
  } catch {
    return {};
  }
}
