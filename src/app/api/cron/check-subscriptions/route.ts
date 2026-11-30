import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { dispatchTelegramNotification } from "@/lib/notifications/telegram-server";
import {
  getTashkentDateStrFromIso,
  getTodayTashkentDateStr,
} from "@/lib/biz/calendar-utils";
import type { Barbershop } from "@/types/database";

// In-memory daily deduplication fallback in case last_reminder_sent_at column isn't migrated yet
const sentTodayCache = new Set<string>();

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { ok: false, error: "Supabase credentials not configured" },
      { status: 500 }
    );
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const { data: shopsData, error: fetchError } = await supabase
      .from("barbershops")
      .select("*")
      .eq("verification_status", "verified");

    if (fetchError) {
      return NextResponse.json(
        { ok: false, error: fetchError.message },
        { status: 500 }
      );
    }

    const shops = (shopsData as Barbershop[] | null) ?? [];
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const todayTashkent = getTodayTashkentDateStr();

    let expiringSoonSent = 0;
    let expiredSent = 0;
    let adminAlertsSent = 0;
    let skippedDuplicates = 0;

    for (const shop of shops) {
      const expiryIso =
        shop.subscription_status === "active"
          ? shop.subscription_expires_at ?? shop.trial_ends_at
          : shop.trial_ends_at ?? shop.subscription_expires_at;

      if (!expiryIso) continue;

      const expiryMs = new Date(expiryIso).getTime();
      if (!Number.isFinite(expiryMs)) continue;

      const diffHours = (expiryMs - nowMs) / (60 * 60 * 1000);
      const isExpiringIn3Days = diffHours > 48 && diffHours <= 72;
      const isExpiredLast24h = diffHours <= 0 && diffHours >= -24;

      if (!isExpiringIn3Days && !isExpiredLast24h) continue;

      // Prevent duplicate alerts on the same Asia/Tashkent calendar day
      const dedupeKey = `${shop.id}:${todayTashkent}`;
      const alreadySentInDb =
        shop.last_reminder_sent_at != null &&
        getTashkentDateStrFromIso(shop.last_reminder_sent_at) === todayTashkent;

      if (alreadySentInDb || sentTodayCache.has(dedupeKey)) {
        skippedDuplicates += 1;
        continue;
      }

      if (isExpiringIn3Days) {
        if (shop.telegram_chat_id) {
          const res = await dispatchTelegramNotification({
            event: "subscription_expiring_soon",
            shopId: shop.id,
            shopName: shop.name,
            telegramChatId: shop.telegram_chat_id,
            expiresAtIso: expiryIso,
            daysRemaining: 3,
          });
          if (res.ok) expiringSoonSent += 1;
        }

        sentTodayCache.add(dedupeKey);
        await supabase
          .from("barbershops")
          .update({ last_reminder_sent_at: nowIso })
          .eq("id", shop.id);
      } else if (isExpiredLast24h) {
        // Mark shop as expired if still trial/active
        if (shop.subscription_status !== "expired") {
          await supabase
            .from("barbershops")
            .update({
              subscription_status: "expired",
              last_reminder_sent_at: nowIso,
            })
            .eq("id", shop.id);
        } else {
          await supabase
            .from("barbershops")
            .update({ last_reminder_sent_at: nowIso })
            .eq("id", shop.id);
        }

        if (shop.telegram_chat_id) {
          const ownerRes = await dispatchTelegramNotification({
            event: "subscription_expired",
            shopId: shop.id,
            shopName: shop.name,
            telegramChatId: shop.telegram_chat_id,
            expiresAtIso: expiryIso,
            daysRemaining: 0,
          });
          if (ownerRes.ok) expiredSent += 1;
        }

        const adminRes = await dispatchTelegramNotification({
          event: "admin_shop_expired",
          shopId: shop.id,
          shopName: shop.name,
          city: shop.city,
          phone: shop.phone,
          expiresAtIso: expiryIso,
        });
        if (adminRes.ok) adminAlertsSent += 1;

        sentTodayCache.add(dedupeKey);
      }
    }

    return NextResponse.json({
      ok: true,
      checked: shops.length,
      expiringSoonSent,
      expiredSent,
      adminAlertsSent,
      skippedDuplicates,
      dateTashkent: todayTashkent,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Cron execution failed",
      },
      { status: 500 }
    );
  }
}
