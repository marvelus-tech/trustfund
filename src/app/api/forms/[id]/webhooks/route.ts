import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { assertSafeWebhookUrl, generateWebhookSecret } from "@/lib/forms/webhooks";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const webhooks = await prisma.formWebhook.findMany({
    where: { formId: id },
    orderBy: { createdAt: "desc" },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  return NextResponse.json({
    webhooks: webhooks.map((w) => ({
      id: w.id,
      url: w.url,
      enabled: w.enabled,
      createdAt: w.createdAt.toISOString(),
      deliveries: w.deliveries.map((d) => ({
        id: d.id,
        submissionId: d.submissionId,
        status: d.status,
        attempts: d.attempts,
        httpStatus: d.httpStatus,
        lastError: d.lastError,
        nextAttempt: d.nextAttempt?.toISOString() ?? null,
        deliveredAt: d.deliveredAt?.toISOString() ?? null,
        createdAt: d.createdAt.toISOString(),
      })),
    })),
  });
}

export async function POST(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  let body: { url?: string; enabled?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.url?.trim()) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  const urlCheck = assertSafeWebhookUrl(body.url.trim());
  if (!urlCheck.ok) {
    return NextResponse.json({ error: urlCheck.reason }, { status: 400 });
  }

  const signingSecret = generateWebhookSecret();
  const webhook = await prisma.formWebhook.create({
    data: {
      formId: id,
      url: body.url.trim(),
      signingSecret,
      enabled: body.enabled !== false,
    },
  });

  return NextResponse.json({
    webhook: {
      id: webhook.id,
      url: webhook.url,
      enabled: webhook.enabled,
      signingSecret,
      createdAt: webhook.createdAt.toISOString(),
    },
  });
}