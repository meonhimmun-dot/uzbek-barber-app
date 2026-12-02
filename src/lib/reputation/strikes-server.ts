import { createClient } from "@supabase/supabase-js";
import {
  formatInternationalPhone,
  normalizeInternationalPhone,
} from "@/lib/uzbekistan/phone";
import type { VerifiedPhoneReputation } from "@/types/database";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function isReputationCurrentlyBlocked(
  rep: Pick<VerifiedPhoneReputation, "is_blocked" | "blocked_until"> | null | undefined
): boolean {
  if (!rep || !rep.is_blocked) return false;
  if (!rep.blocked_until) return true;
  const untilMs = new Date(rep.blocked_until).getTime();
  return Number.isFinite(untilMs) && untilMs > Date.now();
}

export async function getPhoneReputation(
  rawPhone: string
): Promise<VerifiedPhoneReputation> {
  const normalized = normalizeInternationalPhone(rawPhone);
  const empty: VerifiedPhoneReputation = {
    phone: normalized,
    strike_count: 0,
    completed_count: 0,
    is_blocked: false,
    blocked_until: null,
  };
  if (!normalized) return empty;

  const supabase = getServiceSupabase();
  if (!supabase) return empty;

  const { data } = await supabase
    .from("verified_phones")
    .select("phone, strike_count, completed_count, is_blocked, blocked_until")
    .eq("phone", normalized)
    .maybeSingle();

  if (!data) return empty;

  const row = data as VerifiedPhoneReputation;
  // Auto-unblock if blocked_until has passed
  if (row.is_blocked && row.blocked_until) {
    const untilMs = new Date(row.blocked_until).getTime();
    if (Number.isFinite(untilMs) && untilMs <= Date.now()) {
      await supabase
        .from("verified_phones")
        .update({
          is_blocked: false,
          blocked_until: null,
        })
        .eq("phone", normalized);
      return {
        ...row,
        is_blocked: false,
        blocked_until: null,
      };
    }
  }

  return row;
}

export async function getBatchPhoneReputations(
  rawPhones: string[]
): Promise<Record<string, VerifiedPhoneReputation>> {
  const normalizedList = Array.from(
    new Set(
      rawPhones
        .map((p) => normalizeInternationalPhone(p))
        .filter((p) => p.length > 0)
    )
  );
  if (normalizedList.length === 0) return {};

  const supabase = getServiceSupabase();
  if (!supabase) return {};

  const { data } = await supabase
    .from("verified_phones")
    .select("phone, strike_count, completed_count, is_blocked, blocked_until")
    .in("phone", normalizedList);

  const map: Record<string, VerifiedPhoneReputation> = {};
  for (const row of (data as VerifiedPhoneReputation[] | null) ?? []) {
    map[row.phone] = row;
  }
  return map;
}

export async function recordNoShowOrLateCancel(
  rawPhone: string
): Promise<VerifiedPhoneReputation | null> {
  const normalized = normalizeInternationalPhone(rawPhone);
  if (!normalized) return null;

  const supabase = getServiceSupabase();
  if (!supabase) return null;

  const current = await getPhoneReputation(normalized);
  const nextStrikeCount = (current.strike_count ?? 0) + 1;
  const shouldBlock = nextStrikeCount >= 3;
  const blockedUntil = shouldBlock
    ? new Date(Date.now() + THIRTY_DAYS_MS).toISOString()
    : current.blocked_until;

  const payload = {
    phone: normalized,
    strike_count: nextStrikeCount,
    completed_count: current.completed_count ?? 0,
    is_blocked: shouldBlock ? true : current.is_blocked,
    blocked_until: blockedUntil,
  };

  const { data } = await supabase
    .from("verified_phones")
    .upsert(payload, { onConflict: "phone" })
    .select("phone, strike_count, completed_count, is_blocked, blocked_until")
    .single();

  return (data as VerifiedPhoneReputation | null) ?? payload;
}

export async function recordCompletedVisit(
  rawPhone: string
): Promise<VerifiedPhoneReputation | null> {
  const normalized = normalizeInternationalPhone(rawPhone);
  if (!normalized) return null;

  const supabase = getServiceSupabase();
  if (!supabase) return null;

  const current = await getPhoneReputation(normalized);
  const nextCompletedCount = (current.completed_count ?? 0) + 1;
  let nextStrikeCount = current.strike_count ?? 0;

  // Reduce strike_count by 1 after every 3 completed visits
  if (nextCompletedCount % 3 === 0 && nextStrikeCount > 0) {
    nextStrikeCount = Math.max(0, nextStrikeCount - 1);
  }

  const nextBlocked = nextStrikeCount >= 3 ? current.is_blocked : false;
  const nextBlockedUntil = nextBlocked ? current.blocked_until : null;

  const payload = {
    phone: normalized,
    strike_count: nextStrikeCount,
    completed_count: nextCompletedCount,
    is_blocked: nextBlocked,
    blocked_until: nextBlockedUntil,
  };

  const { data } = await supabase
    .from("verified_phones")
    .upsert(payload, { onConflict: "phone" })
    .select("phone, strike_count, completed_count, is_blocked, blocked_until")
    .single();

  return (data as VerifiedPhoneReputation | null) ?? payload;
}

export async function markPhoneVerified(
  rawPhone: string,
  telegramChatId?: string | null
): Promise<VerifiedPhoneReputation | null> {
  const normalized = normalizeInternationalPhone(rawPhone);
  if (!normalized) return null;

  const supabase = getServiceSupabase();
  if (!supabase) return null;

  const current = await getPhoneReputation(normalized);
  const payload: Record<string, unknown> = {
    phone: normalized,
    strike_count: current.strike_count ?? 0,
    completed_count: current.completed_count ?? 0,
    is_blocked: current.is_blocked ?? false,
    blocked_until: current.blocked_until ?? null,
    verified_at: new Date().toISOString(),
  };
  if (telegramChatId) {
    payload.telegram_chat_id = telegramChatId;
  }

  const { data, error } = await supabase
    .from("verified_phones")
    .upsert(payload, { onConflict: "phone" })
    .select("phone, strike_count, completed_count, is_blocked, blocked_until")
    .single();

  if (error) {
    // Fallback if telegram_chat_id / verified_at columns are not yet migrated
    const { data: fallbackData } = await supabase
      .from("verified_phones")
      .upsert(
        {
          phone: normalized,
          strike_count: current.strike_count ?? 0,
          completed_count: current.completed_count ?? 0,
          is_blocked: current.is_blocked ?? false,
          blocked_until: current.blocked_until ?? null,
        },
        { onConflict: "phone" }
      )
      .select("phone, strike_count, completed_count, is_blocked, blocked_until")
      .single();
    return (fallbackData as VerifiedPhoneReputation | null) ?? current;
  }

  return (data as VerifiedPhoneReputation | null) ?? current;
}

export interface BookingEligibilityResult {
  allowed: boolean;
  isVerified: boolean;
  reason?: "blocked" | "max_one_active";
  activeBookingsCount: number;
  reputation: VerifiedPhoneReputation;
}

export async function checkBookingEligibility(
  rawPhone: string
): Promise<BookingEligibilityResult> {
  const normalized = normalizeInternationalPhone(rawPhone);
  const supabase = getServiceSupabase();

  let isVerified = false;
  if (normalized && supabase) {
    const { data: existingRow } = await supabase
      .from("verified_phones")
      .select("phone")
      .eq("phone", normalized)
      .maybeSingle();
    isVerified = Boolean(existingRow?.phone);
  }

  const reputation = await getPhoneReputation(rawPhone);

  if (isReputationCurrentlyBlocked(reputation)) {
    return {
      allowed: false,
      isVerified,
      reason: "blocked",
      activeBookingsCount: 0,
      reputation,
    };
  }

  let activeBookingsCount = 0;
  if (reputation.strike_count === 2 && reputation.phone) {
    if (supabase) {
      const formatted = formatInternationalPhone(reputation.phone);
      const nowIso = new Date().toISOString();
      const { count } = await supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .or(`customer_phone.eq.${reputation.phone},customer_phone.eq.${formatted}`)
        .in("status", ["pending", "pending_verification", "confirmed"])
        .gt("start_time", nowIso);

      activeBookingsCount = count ?? 0;
      if (activeBookingsCount >= 1) {
        return {
          allowed: false,
          isVerified,
          reason: "max_one_active",
          activeBookingsCount,
          reputation,
        };
      }
    }
  }

  return {
    allowed: true,
    isVerified,
    activeBookingsCount,
    reputation,
  };
}
