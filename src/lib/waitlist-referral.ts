import { randomBytes } from "crypto";

import { WaitlistSegment } from "@prisma/client";

import { prisma } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { normalizeReferralCode } from "@/lib/waitlist-referral-shared";
import { hasWaitlistDatabase } from "@/lib/waitlist-persist";

export { WAITLIST_REF_SESSION_KEY, normalizeReferralCode } from "@/lib/waitlist-referral-shared";

/** URL-safe referral codes (8 chars from base64url alphabet). */
const CODE_LEN = 8;

export function generateReferralCode(): string {
  let code = "";
  while (code.length < CODE_LEN) {
    code += randomBytes(9).toString("base64url");
  }
  return code.slice(0, CODE_LEN);
}

export function buildReferralUrl(code: string, origin = SITE_URL): string {
  const base = origin.replace(/\/$/, "");
  return `${base}/?ref=${encodeURIComponent(code)}`;
}

export async function generateUniqueReferralCode(maxAttempts = 8): Promise<string> {
  for (let i = 0; i < maxAttempts; i += 1) {
    const code = generateReferralCode();
    const clash = await prisma.waitlistLead.findUnique({
      where: { referralCode: code },
      select: { id: true },
    });
    if (!clash) return code;
  }
  throw new Error("Could not allocate referral code");
}

export async function resolveValidReferrerCode(
  referredByCode: string | null,
  opts?: { excludeReferralCode?: string; inviteeEmail?: string },
): Promise<string | null> {
  if (!referredByCode) return null;
  if (opts?.excludeReferralCode && referredByCode === opts.excludeReferralCode) {
    return null;
  }
  const referrer = await prisma.waitlistLead.findFirst({
    where: {
      referralCode: referredByCode,
      segment: WaitlistSegment.TESTER,
    },
    select: { email: true },
  });
  if (!referrer) return null;
  if (opts?.inviteeEmail && referrer.email.toLowerCase() === opts.inviteeEmail.toLowerCase()) {
    return null;
  }
  return referredByCode;
}

/** Pre-launch: verified referrals stay 0 until wallet + sample test at launch. */
export type WaitlistReferralStatusPayload = {
  referralCode: string;
  referralUrl: string;
  pendingReferralsCount: number;
  verifiedReferralsCount: number;
};

export async function getReferralStatusForCode(
  rawCode: string,
): Promise<WaitlistReferralStatusPayload | null> {
  const code = normalizeReferralCode(rawCode);
  if (!code || !hasWaitlistDatabase()) return null;

  const lead = await prisma.waitlistLead.findFirst({
    where: { referralCode: code, segment: WaitlistSegment.TESTER },
    select: { referralCode: true },
  });
  if (!lead?.referralCode) return null;

  const counts = await countReferralsForCode(lead.referralCode);
  return {
    referralCode: lead.referralCode,
    referralUrl: buildReferralUrl(lead.referralCode),
    ...counts,
  };
}

export async function countReferralsForCode(referralCode: string): Promise<{
  pendingReferralsCount: number;
  verifiedReferralsCount: number;
}> {
  const pendingReferralsCount = await prisma.waitlistLead.count({
    where: {
      referredByCode: referralCode,
      segment: WaitlistSegment.TESTER,
    },
  });
  return { pendingReferralsCount, verifiedReferralsCount: 0 };
}

export async function pendingReferralsByCode(): Promise<Map<string, number>> {
  const groups = await prisma.waitlistLead.groupBy({
    by: ["referredByCode"],
    where: { referredByCode: { not: null }, segment: WaitlistSegment.TESTER },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const row of groups) {
    if (row.referredByCode) map.set(row.referredByCode, row._count._all);
  }
  return map;
}