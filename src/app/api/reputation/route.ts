import { NextResponse } from "next/server";
import {
  checkBookingEligibility,
  getBatchPhoneReputations,
  recordCompletedVisit,
  recordNoShowOrLateCancel,
} from "@/lib/reputation/strikes-server";

interface ReputationRequestBody {
  action: "check" | "record_strike" | "record_completed" | "batch_lookup";
  phone?: string | null;
  phones?: string[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ReputationRequestBody;

    if (body.action === "check") {
      const result = await checkBookingEligibility(body.phone ?? "");
      return NextResponse.json({ ok: true, ...result });
    }

    if (body.action === "record_strike") {
      const reputation = await recordNoShowOrLateCancel(body.phone ?? "");
      return NextResponse.json({ ok: true, reputation });
    }

    if (body.action === "record_completed") {
      const reputation = await recordCompletedVisit(body.phone ?? "");
      return NextResponse.json({ ok: true, reputation });
    }

    if (body.action === "batch_lookup") {
      const map = await getBatchPhoneReputations(body.phones ?? []);
      return NextResponse.json({ ok: true, reputations: map });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Reputation check failed",
      },
      { status: 500 }
    );
  }
}
