import type { FormLayout } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { auditFormDraft } from "@/lib/forms/ai/audit-form";
import { generateFormDraft } from "@/lib/forms/ai/generate";
import { mergeLayoutOnDraft } from "@/lib/forms/api";

type RouteCtx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  let body: { prompt?: string; layout?: FormLayout; autoAudit?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  const layout: FormLayout =
    body.layout === "STUDY_SHEET" || body.layout === "FOCUSED_FLOW" ? body.layout : gate.form.layout;

  const generated = await generateFormDraft({ prompt, layout: layout as "FOCUSED_FLOW" | "STUDY_SHEET" });
  const draftSchema = mergeLayoutOnDraft(generated.draft, layout);

  const updated = await prisma.form.update({
    where: { id },
    data: {
      draftSchema,
      draftRevision: gate.form.draftRevision + 1,
      title: gate.form.title === "Untitled form" ? prompt.slice(0, 120) : gate.form.title,
    },
    include: { publishedVersion: { select: { versionNumber: true } } },
  });

  const audit = body.autoAudit !== false ? auditFormDraft(draftSchema) : null;

  return NextResponse.json({
    form: {
      id: updated.id,
      draftRevision: updated.draftRevision,
      title: updated.title,
    },
    draftSchema,
    source: generated.source,
    audit,
  });
}