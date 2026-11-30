import { NextResponse } from "next/server";
import {
  dispatchTelegramNotification,
  type TelegramNotifyPayload,
} from "@/lib/notifications/telegram-server";

export type { TelegramNotifyEvent } from "@/lib/notifications/telegram-server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TelegramNotifyPayload;
    const result = await dispatchTelegramNotification(body);
    return NextResponse.json(result, { status: result.status ?? 200 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to send notification",
      },
      { status: 500 }
    );
  }
}
