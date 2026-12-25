import { NextResponse } from "next/server";

import { requireFormOwner } from "@/lib/forms/access";
import { draftSchemaFromForm } from "@/lib/forms/api";
import { auditFormDraft } from "@/lib/forms/ai/audit-form";
import { safeParseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  let body: { draftSchema?: unknown } = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const schema =
    body.draftSchema !== undefined
      ? safeParseFormDraft(body.draftSchema)
      : { success: true as const, data: draftSchemaFromForm(gate.form) };

  if (!schema.success) {
    return NextResponse.json(
      { error: "Invalid draft schema", details: schema.error.flatten() },
      { status: 400 },
    );
  }

  return NextResponse.json({ audit: auditFormDraft(schema.data) });
}