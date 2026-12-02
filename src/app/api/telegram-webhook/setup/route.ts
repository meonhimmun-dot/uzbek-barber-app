import { NextResponse } from "next/server";

/**
 * One-time webhook registration endpoint.
 * Call GET /api/telegram-webhook/setup (optionally with ?url=https://bronim.vercel.app/api/telegram-webhook)
 * to register the production webhook URL with Telegram's setWebhook API.
 */
export async function GET(request: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN is not configured" },
      { status: 500 }
    );
  }

  const reqUrl = new URL(request.url);
  const customUrl = reqUrl.searchParams.get("url")?.trim();
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    reqUrl.origin
  ).replace(/\/+$/, "");

  const webhookUrl = customUrl || `${baseUrl}/api/telegram-webhook`;

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/setWebhook`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl,
          allowed_updates: ["message", "callback_query"],
        }),
      }
    );

    const telegramResponse = (await res.json()) as Record<string, unknown>;
    return NextResponse.json(
      {
        ok: Boolean(telegramResponse.ok),
        webhookUrl,
        telegramResponse,
      },
      { status: res.ok ? 200 : 502 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        webhookUrl,
        error: err instanceof Error ? err.message : "Failed to register webhook",
      },
      { status: 500 }
    );
  }
}
