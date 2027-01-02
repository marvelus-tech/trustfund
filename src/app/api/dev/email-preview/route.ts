import { NextResponse } from "next/server";

import { buildUnsubscribeUrl } from "@/lib/email/links";
import { renderWaitlistBrandEmail } from "@/lib/email/templates/waitlist-brand";
import { renderWaitlistTesterEmail } from "@/lib/email/templates/waitlist-tester";
import { buildReferralUrl } from "@/lib/waitlist-referral";

const SAMPLE_TOKEN = "preview-sample-token";

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const url = new URL(request.url);
  const variant = url.searchParams.get("variant") ?? "tester";
  const unsubscribeUrl = buildUnsubscribeUrl(SAMPLE_TOKEN);

  if (variant === "brand") {
    const email = renderWaitlistBrandEmail({ unsubscribeUrl });
    return new NextResponse(email.html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const email = renderWaitlistTesterEmail({
    unsubscribeUrl,
    referralUrl: buildReferralUrl("preview01"),
  });
  return new NextResponse(email.html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}