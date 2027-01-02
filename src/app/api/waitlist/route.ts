import { after, NextResponse } from "next/server";

import {
  buildWaitlistConfirmationPayload,
  sendWaitlistConfirmationEmail,
} from "@/lib/email/waitlist-confirmation";
import {
  canPersistWaitlist,
  persistWaitlistLead,
} from "@/lib/waitlist-persist";
import { clientIpFromRequest, isWaitlistRateLimited } from "@/lib/waitlist-rate-limit";
import { waitlistSubmitSchema } from "@/lib/waitlist-schema";

export async function POST(request: Request) {
  if (!canPersistWaitlist()) {
    return NextResponse.json(
      { error: "Waitlist storage is not configured" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = waitlistSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.website?.trim()) {
    return NextResponse.json({ ok: true, created: true });
  }

  const ip = clientIpFromRequest(request);
  if (isWaitlistRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const result = await persistWaitlistLead(parsed.data, {
      ip,
      userAgent: request.headers.get("user-agent"),
    });

    const emailPayload = buildWaitlistConfirmationPayload(parsed.data, result);
    if (emailPayload) {
      after(() => {
        void sendWaitlistConfirmationEmail(emailPayload).catch((err) => {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[waitlist] confirmation email failed:", message);
        });
      });
    }

    return NextResponse.json({
      ok: true,
      created: result.created,
      id: result.id,
      ...(result.referral ? result.referral : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Persist failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}