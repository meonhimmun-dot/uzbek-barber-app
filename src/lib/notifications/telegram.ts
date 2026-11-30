import type {
  TelegramDispatchResult,
  TelegramNotifyPayload,
} from "@/lib/notifications/telegram-server";

export type { TelegramNotifyPayload };

/**
 * Helper to trigger Telegram notifications via /api/notify-telegram.
 * Never throws so core booking/admin/onboarding flows stay resilient.
 */
export async function sendTelegramNotification(
  payload: TelegramNotifyPayload
): Promise<TelegramDispatchResult> {
  try {
    const res = await fetch("/api/notify-telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as TelegramDispatchResult;
    return data;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
