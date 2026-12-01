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
  | "booking_cancelled"
  | "subscription_expiring_soon"
  | "subscription_expired"
  | "admin_shop_expired";

export interface TelegramNotifyPayload {
  event: TelegramNotifyEvent;
  bookingId?: string;
  strikeCount?: number | null;
  shopId?: string;
  shopName?: string;
  city?: string;
  phone?: string | null;
  socialOrMapLink?: string | null;
  telegramChatId?: string | null;
  trialEndsAt?: string | null;
  expiresAtIso?: string | null;
  daysRemaining?: number | null;
  customerName?: string | null;
  customerPhone?: string | null;
  barberName?: string | null;
  serviceNames?: string | null;
  startTimeIso?: string | null;
  endTimeIso?: string | null;
  totalPriceUzs?: number | null;
}

export interface TelegramDispatchResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  error?: string;
  status?: number;
}

function escapeHtml(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getAppBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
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

export async function dispatchTelegramNotification(
  body: TelegramNotifyPayload
): Promise<TelegramDispatchResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) {
    return {
      ok: false,
      skipped: true,
      reason: "TELEGRAM_BOT_TOKEN is not configured",
      status: 200,
    };
  }

  const appBaseUrl = getAppBaseUrl();
  const billingUrl = `${appBaseUrl}/biz/billing`;
  const adminUrl = `${appBaseUrl}/admin`;
  const { event } = body;

  let targetChatId: string | null = null;
  let messageText = "";
  let replyMarkup:
    | { inline_keyboard: Array<Array<{ text: string; callback_data: string }>> }
    | undefined;

  if (event === "new_shop") {
    targetChatId = process.env.ADMIN_TELEGRAM_CHAT_ID?.trim() || null;
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "ADMIN_TELEGRAM_CHAT_ID is not configured",
        status: 200,
      };
    }

    const phoneFormatted = body.phone
      ? formatInternationalPhone(body.phone)
      : "—";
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
      `👉 Review &amp; approve: <a href="${escapeHtml(adminUrl)}">${escapeHtml(adminUrl)}</a>`,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");
  } else if (event === "shop_approved") {
    targetChatId = await resolveShopTelegramChatId(
      body.shopId,
      body.telegramChatId
    );
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "Shop telegram_chat_id is not set",
        status: 200,
      };
    }

    const trialDate = body.trialEndsAt
      ? formatTashkentDate(body.trialEndsAt, "d MMM yyyy", "en")
      : "30 days";

    messageText = [
      "🎉 <b>Tabriklaymiz! Barbershopingiz BRONIM da tasdiqlandi!</b>",
      "<i>Поздравляем! Ваш барбершоп одобрен на BRONIM!</i>",
      "",
      `🏪 <b>Salon:</b> ${escapeHtml(body.shopName || "Your Barbershop")}`,
      `✨ <b>30 kunlik bepul sinov muddati</b> boshlandi (tugash sanasi: <b>${escapeHtml(trialDate)}</b>).`,
      "🌐 Saloningiz endi asosiy sahifada ko'rinadi va onlayn bronlarni qabul qilishga tayyor!",
    ].join("\n");
  } else if (event === "booking_created" || event === "booking_cancelled") {
    targetChatId = await resolveShopTelegramChatId(
      body.shopId,
      body.telegramChatId
    );
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "Shop telegram_chat_id is not set",
        status: 200,
      };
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

    const strikeWarning =
      !isCancelled &&
      typeof body.strikeCount === "number" &&
      body.strikeCount > 0
        ? body.strikeCount === 1
          ? "⚠️ <b>Warning: 1 No-Show</b>"
          : `🚨 <b>Warning: ${body.strikeCount} No-Shows</b>`
        : null;

    messageText = [
      header,
      strikeWarning,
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

    if (!isCancelled && body.bookingId) {
      replyMarkup = {
        inline_keyboard: [
          [
            {
              text: "❌ No-Show",
              callback_data: `noshow:${body.bookingId}`,
            },
          ],
        ],
      };
    }
  } else if (event === "subscription_expiring_soon") {
    targetChatId = await resolveShopTelegramChatId(
      body.shopId,
      body.telegramChatId
    );
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "Shop telegram_chat_id is not set",
        status: 200,
      };
    }

    const days =
      typeof body.daysRemaining === "number" && body.daysRemaining > 0
        ? body.daysRemaining
        : 3;
    const expiryDate = body.expiresAtIso
      ? formatTashkentDate(body.expiresAtIso, "d MMM yyyy", "en")
      : null;

    messageText = [
      "⏳ <b>BRONIM obuna eslatmasi / Напоминание о подписке</b>",
      "",
      `🏪 <b>Salon:</b> ${escapeHtml(body.shopName || "Your Barbershop")}`,
      `📅 Obunangiz tugashiga <b>${days} kun</b> qoldi${expiryDate ? ` (${escapeHtml(expiryDate)})` : ""}.`,
      `<i>До окончания подписки осталось <b>${days} дн.</b></i>`,
      "",
      "💳 Oylik tarif: <b>200 000 UZS / oy</b>",
      `👉 Onlayn bronlar to'xtab qolmasligi uchun tarifni uzaytiring: <a href="${escapeHtml(billingUrl)}">${escapeHtml(billingUrl)}</a>`,
    ].join("\n");
  } else if (event === "subscription_expired") {
    targetChatId = await resolveShopTelegramChatId(
      body.shopId,
      body.telegramChatId
    );
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "Shop telegram_chat_id is not set",
        status: 200,
      };
    }

    messageText = [
      "⚠️ <b>BRONIM obunangiz muddati tugadi / Срок подписки истёк</b>",
      "",
      `🏪 <b>Salon:</b> ${escapeHtml(body.shopName || "Your Barbershop")}`,
      "🔒 Saloningizda onlayn bron qilish vaqtincha to'xtatildi.",
      "<i>Онлайн-запись для вашего барбершопа временно приостановлена.</i>",
      "",
      "💳 Oylik tarif: <b>200 000 UZS / oy</b>",
      `👉 Tezkor faollashtirish uchun to'lov sahifasiga o'ting: <a href="${escapeHtml(billingUrl)}">${escapeHtml(billingUrl)}</a>`,
    ].join("\n");
  } else if (event === "admin_shop_expired") {
    targetChatId = process.env.ADMIN_TELEGRAM_CHAT_ID?.trim() || null;
    if (!targetChatId) {
      return {
        ok: false,
        skipped: true,
        reason: "ADMIN_TELEGRAM_CHAT_ID is not configured",
        status: 200,
      };
    }

    const phoneFormatted = body.phone
      ? formatInternationalPhone(body.phone)
      : "—";
    const expiryDate = body.expiresAtIso
      ? formatTashkentDate(body.expiresAtIso, "d MMM yyyy, HH:mm", "en")
      : "—";

    messageText = [
      "🚨 <b>Shop Subscription Expired — BRONIM Admin</b>",
      "",
      `🏪 <b>Shop:</b> ${escapeHtml(body.shopName || "Unnamed")}`,
      `📍 <b>City:</b> ${escapeHtml(body.city || "—")}`,
      `📞 <b>Phone:</b> ${escapeHtml(phoneFormatted)}`,
      `📅 <b>Expired:</b> ${escapeHtml(expiryDate)}`,
      "",
      `👉 Follow up or extend in Admin: <a href="${escapeHtml(adminUrl)}">${escapeHtml(adminUrl)}</a>`,
    ].join("\n");
  } else {
    return {
      ok: false,
      error: "Unsupported event type",
      status: 400,
    };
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
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    }
  );

  const telegramJson = (await telegramRes.json()) as {
    ok?: boolean;
    description?: string;
  };

  if (!telegramRes.ok || !telegramJson.ok) {
    return {
      ok: false,
      error: telegramJson.description || "Telegram API error",
      status: 502,
    };
  }

  return { ok: true, status: 200 };
}
