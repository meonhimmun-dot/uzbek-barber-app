import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  getPhoneReputation,
  markPhoneVerified,
  recordNoShowOrLateCancel,
} from "@/lib/reputation/strikes-server";
import { dispatchTelegramNotification } from "@/lib/notifications/telegram-server";
import {
  formatTashkentDate,
  formatTashkentTime,
} from "@/lib/uzbekistan/timezone";

interface TelegramMessage {
  message_id: number;
  chat: { id: number };
  text?: string;
}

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
  message?: TelegramMessage;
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

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const update = (await request.json()) as TelegramUpdate;

    // 1. Handle /start verify_<token> phone verification messages
    if (update.message?.text) {
      const text = update.message.text.trim();
      const chatId = update.message.chat.id;
      const match = text.match(/^\/start(?:@\w+)?\s+verify_([a-zA-Z0-9_-]+)/i);

      if (match) {
        const token = match[1];
        const { data: booking } = await supabase
          .from("bookings")
          .select("*")
          .eq("verification_token", token)
          .maybeSingle();

        if (!booking) {
          await telegramApiCall(botToken, "sendMessage", {
            chat_id: chatId,
            text: "⚠️ Verification link expired or already confirmed. Please check My Bookings on BRONIM.",
          });
          return NextResponse.json({ ok: true });
        }

        // Save phone to verified_phones
        if (booking.customer_phone) {
          await markPhoneVerified(
            booking.customer_phone as string,
            String(chatId)
          );
        }

        // Confirm the booking and clear verification_token
        await supabase
          .from("bookings")
          .update({
            status: "confirmed",
            verification_token: null,
          })
          .eq("id", booking.id);

        // Fetch shop & barber info for confirmation messages
        const [shopRes, barberRes] = await Promise.all([
          supabase
            .from("barbershops")
            .select("id, name, telegram_chat_id")
            .eq("id", booking.barbershop_id)
            .maybeSingle(),
          booking.barber_id
            ? supabase
                .from("barbers")
                .select("name")
                .eq("id", booking.barber_id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);

        const shop = shopRes.data as {
          id: string;
          name: string;
          telegram_chat_id?: string | null;
        } | null;
        const barber = barberRes.data as { name: string } | null;

        const dateLabel = booking.start_time
          ? formatTashkentDate(booking.start_time as string, "EEE, d MMM yyyy", "en")
          : "—";
        const timeLabel = booking.start_time
          ? formatTashkentTime(booking.start_time as string)
          : "—";

        // Confirm to customer in Telegram
        await telegramApiCall(botToken, "sendMessage", {
          chat_id: chatId,
          parse_mode: "HTML",
          text: [
            "✅ <b>Raqamingiz tasdiqlandi! Broningiz qabul qilindi.</b>",
            "<i>Ваш номер подтверждён! Запись подтверждена.</i>",
            "",
            shop?.name ? `🏪 <b>Barbershop:</b> ${shop.name}` : null,
            barber?.name ? `💈 <b>Barber:</b> ${barber.name}` : null,
            `📅 <b>Date:</b> ${dateLabel}`,
            `🕒 <b>Time:</b> ${timeLabel} (Tashkent)`,
          ]
            .filter(Boolean)
            .join("\n"),
        });

        // Notify barbershop owner now that the booking is confirmed
        if (shop?.telegram_chat_id) {
          const rep = booking.customer_phone
            ? await getPhoneReputation(booking.customer_phone as string)
            : null;
          await dispatchTelegramNotification({
            event: "booking_created",
            bookingId: booking.id as string,
            strikeCount: rep?.strike_count ?? 0,
            shopId: shop.id,
            shopName: shop.name,
            telegramChatId: shop.telegram_chat_id,
            customerName: booking.customer_name as string | null,
            customerPhone: booking.customer_phone as string | null,
            barberName: barber?.name ?? null,
            startTimeIso: booking.start_time as string | null,
            endTimeIso: booking.end_time as string | null,
            totalPriceUzs: (booking.total_price_uzs as number | null) ?? 0,
          });
        }

        return NextResponse.json({ ok: true, verifiedBookingId: booking.id });
      }

      // Friendly response for plain /start
      if (/^\/start(?:@\w+)?$/i.test(text)) {
        await telegramApiCall(botToken, "sendMessage", {
          chat_id: chatId,
          text: "👋 Welcome to BRONIM! Your Telegram Chat ID is: " + chatId,
        });
      }

      return NextResponse.json({ ok: true });
    }

    // 2. Handle inline callback_query (e.g. ❌ No-Show button)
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
    if (!bookingId) {
      await telegramApiCall(botToken, "answerCallbackQuery", {
        callback_query_id: callback.id,
        text: "Unable to process request.",
        show_alert: true,
      });
      return NextResponse.json({ ok: false }, { status: 400 });
    }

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
