import { createHash } from "crypto";

import { WaitlistSegment } from "@prisma/client";

import { prisma } from "@/lib/db";
import { generateEmailUnsubscribeToken } from "@/lib/email/unsubscribe-token";
import {
  buildReferralUrl,
  countReferralsForCode,
  generateUniqueReferralCode,
  normalizeReferralCode,
  resolveValidReferrerCode,
} from "@/lib/waitlist-referral";
import type { WaitlistSubmitInput } from "@/lib/waitlist-schema";

export function hasWaitlistDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function hasWaitlistWebhook(): boolean {
  return Boolean(process.env.WAITLIST_WEBHOOK_URL?.trim());
}

export function canPersistWaitlist(): boolean {
  return hasWaitlistDatabase() || hasWaitlistWebhook();
}

function segmentToPrisma(segment: WaitlistSubmitInput["segment"]): WaitlistSegment {
  return segment === "brand" ? WaitlistSegment.BRAND : WaitlistSegment.TESTER;
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

export type TesterReferralPayload = {
  referralCode: string;
  referralUrl: string;
  pendingReferralsCount: number;
  verifiedReferralsCount: number;
};

export type UpsertWaitlistResult = {
  id: string;
  created: boolean;
  segment: WaitlistSubmitInput["segment"];
  referral?: TesterReferralPayload;
  unsubscribeToken?: string;
};

export async function upsertWaitlistLead(
  input: WaitlistSubmitInput,
  meta: { ip: string; userAgent: string | null },
): Promise<UpsertWaitlistResult> {
  const segment = segmentToPrisma(input.segment);
  const ipHash = hashIp(meta.ip);

  if (hasWaitlistDatabase()) {
    const existing = await prisma.waitlistLead.findUnique({
      where: { email_segment: { email: input.email, segment } },
    });

    let referredByCode: string | null = null;
    if (input.segment === "tester" && !existing) {
      const normalized = normalizeReferralCode(input.referredByCode);
      referredByCode = await resolveValidReferrerCode(normalized, {
        inviteeEmail: input.email,
      });
    }

    const referralCode =
      existing?.referralCode ??
      (input.segment === "tester" ? await generateUniqueReferralCode() : null);

    const emailUnsubscribeToken = existing?.emailUnsubscribeToken ?? generateEmailUnsubscribeToken();

    const row = await prisma.waitlistLead.upsert({
      where: { email_segment: { email: input.email, segment } },
      create: {
        email: input.email,
        segment,
        emailUnsubscribeToken,
        name: input.name ?? null,
        company: input.company ?? null,
        whatToTest: input.whatToTest ?? null,
        source: input.source ?? null,
        utmSource: input.utmSource ?? null,
        utmMedium: input.utmMedium ?? null,
        utmCampaign: input.utmCampaign ?? null,
        handoffProduct: input.handoffProduct ?? null,
        handoffGoal: input.handoffGoal ?? null,
        handoffUserSegment: input.handoffUserSegment ?? null,
        handoffTesterCount: input.handoffTesterCount ?? null,
        handoffPack: input.handoffPack ?? null,
        handoffScopeId: input.handoffScopeId ?? null,
        referralCode,
        referredByCode,
        ipHash,
        userAgent: meta.userAgent,
      },
      update: {
        name: input.name ?? undefined,
        company: input.company ?? undefined,
        whatToTest: input.whatToTest ?? undefined,
        source: input.source ?? undefined,
        utmSource: input.utmSource ?? undefined,
        utmMedium: input.utmMedium ?? undefined,
        utmCampaign: input.utmCampaign ?? undefined,
        handoffProduct: input.handoffProduct ?? undefined,
        handoffGoal: input.handoffGoal ?? undefined,
        handoffUserSegment: input.handoffUserSegment ?? undefined,
        handoffTesterCount: input.handoffTesterCount ?? undefined,
        handoffPack: input.handoffPack ?? undefined,
        handoffScopeId: input.handoffScopeId ?? undefined,
        ipHash,
        userAgent: meta.userAgent,
        ...(input.segment === "tester" && !existing?.referralCode && referralCode
          ? { referralCode }
          : {}),
      },
    });

    let referral: TesterReferralPayload | undefined;
    if (input.segment === "tester" && row.referralCode) {
      const counts = await countReferralsForCode(row.referralCode);
      referral = {
        referralCode: row.referralCode,
        referralUrl: buildReferralUrl(row.referralCode),
        ...counts,
      };
    }

    return {
      id: row.id,
      created: !existing,
      segment: input.segment,
      referral,
      unsubscribeToken: row.emailUnsubscribeToken ?? undefined,
    };
  }

  await postWaitlistWebhook(input, meta, segment);
  return { id: "webhook", created: true, segment: input.segment };
}

async function postWaitlistWebhook(
  input: WaitlistSubmitInput,
  meta: { ip: string; userAgent: string | null },
  segment: WaitlistSegment,
): Promise<void> {
  const url = process.env.WAITLIST_WEBHOOK_URL!.trim();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      segment: segment.toLowerCase(),
      name: input.name ?? null,
      company: input.company ?? null,
      whatToTest: input.whatToTest ?? null,
      source: input.source ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      handoffProduct: input.handoffProduct ?? null,
      handoffGoal: input.handoffGoal ?? null,
      handoffUserSegment: input.handoffUserSegment ?? null,
      handoffTesterCount: input.handoffTesterCount ?? null,
      handoffPack: input.handoffPack ?? null,
      handoffScopeId: input.handoffScopeId ?? null,
      referredByCode: normalizeReferralCode(input.referredByCode),
      ipHash: hashIp(meta.ip),
      userAgent: meta.userAgent,
      submittedAt: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Waitlist webhook failed (${res.status}): ${text.slice(0, 200)}`);
  }
}

export async function persistWaitlistLead(
  input: WaitlistSubmitInput,
  meta: { ip: string; userAgent: string | null },
): Promise<UpsertWaitlistResult> {
  const result = await upsertWaitlistLead(input, meta);
  if (hasWaitlistDatabase() && hasWaitlistWebhook()) {
    try {
      await postWaitlistWebhook(input, meta, segmentToPrisma(input.segment));
    } catch {
      // DB is source of truth; webhook is best-effort when both configured.
    }
  }
  return result;
}