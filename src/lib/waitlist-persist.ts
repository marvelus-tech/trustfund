import { createHash } from "crypto";

import { WaitlistSegment } from "@prisma/client";

import { prisma } from "@/lib/db";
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

export async function upsertWaitlistLead(
  input: WaitlistSubmitInput,
  meta: { ip: string; userAgent: string | null },
): Promise<{ id: string; created: boolean }> {
  const segment = segmentToPrisma(input.segment);
  const ipHash = hashIp(meta.ip);

  if (hasWaitlistDatabase()) {
    const existing = await prisma.waitlistLead.findUnique({
      where: { email_segment: { email: input.email, segment } },
    });
    const row = await prisma.waitlistLead.upsert({
      where: { email_segment: { email: input.email, segment } },
      create: {
        email: input.email,
        segment,
        name: input.name ?? null,
        company: input.company ?? null,
        whatToTest: input.whatToTest ?? null,
        source: input.source ?? null,
        ipHash,
        userAgent: meta.userAgent,
      },
      update: {
        name: input.name ?? undefined,
        company: input.company ?? undefined,
        whatToTest: input.whatToTest ?? undefined,
        source: input.source ?? undefined,
        ipHash,
        userAgent: meta.userAgent,
      },
    });
    return { id: row.id, created: !existing };
  }

  await postWaitlistWebhook(input, meta, segment);
  return { id: "webhook", created: true };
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
): Promise<{ id: string; created: boolean }> {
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