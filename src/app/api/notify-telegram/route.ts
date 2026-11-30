import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatUZS } from "@/lib/uzbekistan/currency";
import { formatInternationalPhone } from "@/lib/uzbekistan/phone";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";

export type TelegramNotifyEvent =
  | "new_shop"
  | "shop_approved"
  | "booking_created"
  | "booking_cancelled";

interface NotifyRequestBody {
  event: TelegramNotifyEvent;
  shopId?: string;
  shopName?: string;
  city?: string;
  phone?: string | null;
  socialOrMapLink?: string | null;
  telegramChatId?: string | null;
  trialEndsAt?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  barberName?: string | null;
  serviceNames?: string | null;
  startTimeIso?: string | null;
  endTimeIso?: string | null;
  totalPriceUzs?: number | null;
}

function escapeHtml(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function resolveShopTelegramChatId(
  shopId: string | undefined,
  providedChatId: string | null | undefined
): Promise<string | null> {
  if (providedChatId && providedChatId.trim()) {
    return providedChatId.trim();
  }
  if (!shopId) return null;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("barbershops")
      .select("telegram_chat_id")
      .eq("id", shopId)
      .maybeSingle();

    const chatId = (data as { telegram_chat_id?: string | null } | null)
      ?.telegram_chat_id;
    return chatId?.trim() || null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) {
      return NextResponse.json({
        ok: false,
        skipped: true,
        reason: "TELEGRAM_BOT_TOKEN is not configured",
      });
    }

    const body = (await request.json()) as NotifyRequestBody;
    const { event } = body;

    let targetChatId: string | null = null;
    let messageText = "";

    if (event === "new_shop") {
      targetChatId = process.env.ADMIN_TELEGRAM_CHAT_ID?.trim() || null;
      if (!targetChatId) {
        return NextResponse.json({
          ok: false,
          skipped: true,
          reason: "ADMIN_TELEGRAM_CHAT_ID is not configured",
        });
      }

      const phoneFormatted = body.phone ? formatInternationalPhone(body.phone) : "—";
      messageText = [
        "🆕 <b>New Barbershop Registration — BRONIM</b>",
        "",
        `🏪 <b>Shop:</b> ${escapeHtml(body.shopName || "Unnamed")}`,
        `📍 <b>City:</b> ${escapeHtml(body.city || "—")}`,
        `📞 <b>Phone:</b> ${escapeHtml(phoneFormatted)}`,
        body.socialOrMapLink
          ? `🔗 <b>Instagram / Map:</b> ${escapeHtml(body.socialOrMapLink)}`
          : null,
        "",
        "👉 Open <b>/admin</b> to review proof photo and approve.",
      ]
        .filter((line): line is string => line !== null)
        .join("\n");
    } else if (event === "shop_approved") {
      targetChatId = await resolveShopTelegramChatId(
        body.shopId,
        body.telegramChatId
      );
      if (!targetChatId) {
        return NextResponse.json({
          ok: false,
          skipped: true,
          reason: "Shop telegram_chat_id is not set",
        });
      }

      const trialDate = body.trialEndsAt
        ? formatTashkentDate(body.trialEndsAt, "d MMM yyyy", "en")
        : "30 days";

      messageText = [
        "🎉 <b>Congratulations! Your Barbershop is Verified on BRONIM</b>",
        "",
        `🏪 <b>Shop:</b> ${escapeHtml(body.shopName || "Your Barbershop")}`,
        `✨ Your <b>30-Day Free Trial</b> has started (valid until <b>${escapeHtml(trialDate)}</b>).`,
        "🌐 Your shop is now live on the public marketplace and ready to accept online bookings!",
      ].join("\n");
    } else if (event === "booking_created" || event === "booking_cancelled") {
      targetChatId = await resolveShopTelegramChatId(
        body.shopId,
        body.telegramChatId
      );
      if (!targetChatId) {
        return NextResponse.json({
          ok: false,
          skipped: true,
          reason: "Shop telegram_chat_id is not set",
        });
      }

      const isCancelled = event === "booking_cancelled";
      const header = isCancelled
        ? "❌ <b>Booking Cancelled — BRONIM</b>"
        : "✂️ <b>New Booking Confirmed — BRONIM</b>";

      const dateLabel = body.startTimeIso
        ? formatTashkentDate(body.startTimeIso, "EEE, d MMM yyyy", "en")
        : "—";
      const timeLabel = body.startTimeIso
        ? `${formatTashkentTime(body.startTimeIso)}${
            body.endTimeIso ? ` – ${formatTashkentTime(body.endTimeIso)}` : ""
          } (Tashkent)`
        : "—";
      const phoneLabel = body.customerPhone
        ? formatInternationalPhone(body.customerPhone)
        : "—";
      const priceLabel =
        typeof body.totalPriceUzs === "number" && body.totalPriceUzs > 0
          ? formatUZS(body.totalPriceUzs)
          : "—";

      messageText = [
        header,
        "",
        body.shopName ? `🏪 <b>Shop:</b> ${escapeHtml(body.shopName)}` : null,
        `👤 <b>Customer:</b> ${escapeHtml(body.customerName || "Client")}`,
        `📞 <b>Phone:</b> ${escapeHtml(phoneLabel)}`,
        `💈 <b>Barber:</b> ${escapeHtml(body.barberName || "—")}`,
        `✨ <b>Services:</b> ${escapeHtml(body.serviceNames || "—")}`,
        `📅 <b>Date:</b> ${escapeHtml(dateLabel)}`,
        `🕒 <b>Time:</b> ${escapeHtml(timeLabel)}`,
        `💰 <b>Price:</b> ${escapeHtml(priceLabel)}`,
      ]
        .filter((line): line is string => line !== null)
        .join("\n");
    } else {
      return NextResponse.json(
        { ok: false, error: "Unsupported event type" },
        { status: 400 }
      );
    }

    const telegramRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: targetChatId,
          text: messageText,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    const telegramJson = (await telegramRes.json()) as {
      ok?: boolean;
      description?: string;
    };

    if (!telegramRes.ok || !telegramJson.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: telegramJson.description || "Telegram API error",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send notification",
      },
      { status: 500 }
    );
  }
}
