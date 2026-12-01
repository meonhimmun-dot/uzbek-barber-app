import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { recordNoShowOrLateCancel } from "@/lib/reputation/strikes-server";

interface TelegramCallbackQuery {
  id: string;
  data?: string;
  message?: {
    message_id: number;
    chat: { id: number };
    text?: string;
  };
}

interface TelegramUpdate {
  callback_query?: TelegramCallbackQuery;
}

async function telegramApiCall(
  botToken: string,
  method: string,
  payload: Record<string, unknown>
) {
  await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function POST(request: Request) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const update = (await request.json()) as TelegramUpdate;
    const callback = update.callback_query;
    if (!callback?.data) {
      return NextResponse.json({ ok: true });
    }

    if (!callback.data.startsWith("noshow:")) {
      await telegramApiCall(botToken, "answerCallbackQuery", {
        callback_query_id: callback.id,
      });
      return NextResponse.json({ ok: true });
    }

    const bookingId = callback.data.slice("noshow:".length).trim();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!bookingId || !supabaseUrl || !supabaseKey) {
      await telegramApiCall(botToken, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Unable to process request.",
        show_alert: true,
      });
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const { data: booking } = await supabase
      .from("bookings")
      .select("id, status, customer_phone, customer_name")
      .eq("id", bookingId)
      .maybeSingle();

    if (!booking) {
      await telegramApiCall(botToken, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Booking not found.",
        show_alert: true,
      });
      return NextResponse.json({ ok: true });
    }

    if (booking.status === "no_show") {
      await telegramApiCall(botToken, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Already marked as No-Show.",
      });
      return NextResponse.json({ ok: true });
    }

    await supabase
      .from("bookings")
      .update({ status: "no_show" })
      .eq("id", bookingId);

    const rep = booking.customer_phone
      ? await recordNoShowOrLateCancel(booking.customer_phone as string)
      : null;

    const strikeInfo = rep
      ? rep.is_blocked
        ? `Strikes: ${rep.strike_count}/3 (Blocked for 30 days)`
        : `Strikes: ${rep.strike_count}/3`
      : "No-Show recorded";

    await telegramApiCall(botToken, "answerCallbackQuery", {
      callback_query_id: callback.id,
      text: `❌ Marked as No-Show • ${strikeInfo}`,
    });

    if (callback.message?.chat?.id && callback.message.message_id) {
      const updatedText = `${callback.message.text ?? ""}\n\n❌ Marked as No-Show (${strikeInfo})`;
      await telegramApiCall(botToken, "editMessageText", {
        chat_id: callback.message.chat.id,
        message_id: callback.message.message_id,
        text: updatedText,
        reply_markup: { inline_keyboard: [] },
      });
    }

    return NextResponse.json({ ok: true, bookingId, reputation: rep });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Webhook error",
      },
      { status: 500 }
    );
  }
}
