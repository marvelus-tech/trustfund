import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { assertSafeWebhookUrl } from "@/lib/forms/webhooks";

type RouteCtx = { params: Promise<{ id: string; webhookId: string }> };

export async function PATCH(request: Request, ctx: RouteCtx) {
  const { id, webhookId } = await ctx.params;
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

  const existing = await prisma.formWebhook.findFirst({ where: { id: webhookId, formId: id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: { url?: string; enabled?: boolean } = {};
  if (typeof body.enabled === "boolean") data.enabled = body.enabled;
  if (typeof body.url === "string" && body.url.trim()) {
    const urlCheck = assertSafeWebhookUrl(body.url.trim());
    if (!urlCheck.ok) return NextResponse.json({ error: urlCheck.reason }, { status: 400 });
    data.url = body.url.trim();
  }

  const updated = await prisma.formWebhook.update({ where: { id: webhookId }, data });

  return NextResponse.json({
    webhook: {
      id: updated.id,
      url: updated.url,
      enabled: updated.enabled,
      createdAt: updated.createdAt.toISOString(),
    },
  });
}

export async function DELETE(_request: Request, ctx: RouteCtx) {
  const { id, webhookId } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const existing = await prisma.formWebhook.findFirst({ where: { id: webhookId, formId: id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.formWebhook.delete({ where: { id: webhookId } });
  return NextResponse.json({ ok: true });
}