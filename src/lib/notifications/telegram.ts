import type { TelegramNotifyEvent } from "@/app/api/notify-telegram/route";

export interface TelegramNotifyPayload {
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

/**
 * Fire-and-forget helper to trigger Telegram notifications via /api/notify-telegram.
 * Never throws so core booking/admin/onboarding flows stay resilient.
 */
export async function sendTelegramNotification(
  payload: TelegramNotifyPayload
): Promise<void> {
  try {
    await fetch("/api/notify-telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking notification failure
  }
}
