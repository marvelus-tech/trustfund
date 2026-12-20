import { NextResponse } from "next/server";

import { getReferralStatusForCode } from "@/lib/waitlist-referral";
import { normalizeReferralCode } from "@/lib/waitlist-referral-shared";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = normalizeReferralCode(searchParams.get("code"));
  if (!code) {
    return NextResponse.json({ error: "Missing or invalid code" }, { status: 400 });
  }

  const status = await getReferralStatusForCode(code);
  if (!status) {
    return NextResponse.json({ error: "Referral code not found" }, { status: 404 });
  }

  return NextResponse.json(status);
}