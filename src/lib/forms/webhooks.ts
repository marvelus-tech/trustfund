import crypto from "node:crypto";
import { URL } from "node:url";

import { prisma } from "@/lib/db";

const PRIVATE_IPV4 = /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/;

export function generateWebhookSecret(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function signWebhookBody(secret: string, body: string, timestampSeconds: number): string {
  const payload = `${timestampSeconds}.${body}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export type WebhookUrlCheck = { ok: true } | { ok: false; reason: string };

export function assertSafeWebhookUrl(raw: string): WebhookUrlCheck {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, reason: "Invalid URL" };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, reason: "URL must be http or https" };
  }
  const host = parsed.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1" || host === "::1") {
    return { ok: false, reason: "Loopback hosts are not allowed" };
  }
  if (PRIVATE_IPV4.test(host)) {
    return { ok: false, reason: "Private network hosts are not allowed" };
  }
  if (host.startsWith("169.254.") || host === "metadata.google.internal") {
    return { ok: false, reason: "Metadata or link-local hosts are not allowed" };
  }
  return { ok: true };
}

export async function enqueueWebhooksForSubmission(formId: string, submissionId: string) {
  const hooks = await prisma.formWebhook.findMany({
    where: { formId, enabled: true },
  });
  if (hooks.length === 0) return;

  await prisma.formWebhookDelivery.createMany({
    data: hooks.map((h) => ({
      webhookId: h.id,
      submissionId,
      status: "pending",
    })),
  });
}

export async function deliverWebhook(
  webhookId: string,
  submissionId: string,
): Promise<{ ok: boolean; error?: string; status?: number }> {
  const hook = await prisma.formWebhook.findUnique({ where: { id: webhookId } });
  if (!hook || !hook.enabled) return { ok: false, error: "Webhook disabled" };

  const urlCheck = assertSafeWebhookUrl(hook.url);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.reason };

  const submission = await prisma.formSubmission.findUnique({
    where: { id: submissionId },
    include: { answers: true, form: { select: { slug: true, title: true } } },
  });
  if (!submission) return { ok: false, error: "Submission not found" };

  const body = JSON.stringify({
    type: "form.submission.completed",
    form: { slug: submission.form.slug, title: submission.form.title },
    submission: {
      id: submission.id,
      status: submission.status,
      source: submission.source,
      completedAt: submission.completedAt?.toISOString() ?? null,
      answers: Object.fromEntries(submission.answers.map((a) => [a.blockKey, a.value])),
    },
  });

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signWebhookBody(hook.signingSecret, body, timestamp);

  try {
    const res = await fetch(hook.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-nTrust-Timestamp": String(timestamp),
        "X-nTrust-Signature": signature,
        "User-Agent": "nTrust-Forms-Webhook/1",
      },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) {
      return { ok: true, status: res.status };
    }
    return { ok: false, error: `HTTP ${res.status}`, status: res.status };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Request failed" };
  }
}

export function nextRetryAt(attempts: number): Date {
  const minutes = Math.min(60, 2 ** attempts);
  return new Date(Date.now() + minutes * 60_000);
}

export async function processSubmissionWebhooks(formId: string, submissionId: string) {
  await enqueueWebhooksForSubmission(formId, submissionId);
  const pending = await prisma.formWebhookDelivery.findMany({
    where: { submissionId, status: "pending" },
    include: { webhook: true },
  });
  for (const delivery of pending) {
    if (delivery.webhook.formId !== formId) continue;
    const result = await deliverWebhook(delivery.webhookId, submissionId);
    await prisma.formWebhookDelivery.update({
      where: { id: delivery.id },
      data: result.ok
        ? {
            status: "delivered",
            attempts: delivery.attempts + 1,
            httpStatus: result.status ?? 200,
            deliveredAt: new Date(),
            lastError: null,
            nextAttempt: null,
          }
        : {
            status: "retry",
            attempts: delivery.attempts + 1,
            httpStatus: result.status ?? null,
            lastError: result.error?.slice(0, 500) ?? "Delivery failed",
            nextAttempt: nextRetryAt(delivery.attempts + 1),
          },
    });
  }
}