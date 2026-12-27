import { NextResponse } from "next/server";
import { FormLayout, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { draftSchemaFromForm, formToJson, mergeLayoutOnDraft } from "@/lib/forms/api";
import { safeParseFormDraft } from "@/lib/forms/schema";
import { isPlaceholderFormSlug, slugifyTitle } from "@/lib/forms/slug";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const form = await prisma.form.findUnique({
    where: { id },
    include: { publishedVersion: { select: { id: true, versionNumber: true } } },
  });

  return NextResponse.json({ form: formToJson(form!) });
}

export async function PATCH(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  let body: {
    title?: string;
    layout?: FormLayout;
    draftSchema?: unknown;
    draftRevision?: number;
    status?: "DRAFT" | "CLOSED" | "ARCHIVED";
    settings?: unknown;
    agentSubmitEnabled?: boolean;
    humanOnly?: boolean;
    refreshSlug?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data: Prisma.FormUpdateInput = {};

  let nextTitle: string | undefined;
  if (typeof body.title === "string" && body.title.trim()) {
    nextTitle = body.title.trim().slice(0, 200);
    data.title = nextTitle;
  }

  const mayRefreshSlug =
    gate.form.status === "DRAFT" &&
    nextTitle !== undefined &&
    (body.refreshSlug === true || isPlaceholderFormSlug(gate.form.slug));

  if (mayRefreshSlug && nextTitle) {
    const candidate = slugifyTitle(nextTitle);
    if (candidate !== gate.form.slug) {
      const taken = await prisma.form.findFirst({
        where: { slug: candidate, NOT: { id } },
        select: { id: true },
      });
      if (!taken) {
        data.slug = candidate;
      }
    }
  }
  if (body.layout === "FOCUSED_FLOW" || body.layout === "STUDY_SHEET") {
    data.layout = body.layout;
  }
  if (body.draftSchema !== undefined) {
    const parsed = safeParseFormDraft(body.draftSchema);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid draft schema", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const layout: FormLayout =
      body.layout === "STUDY_SHEET" || body.layout === "FOCUSED_FLOW"
        ? body.layout
        : gate.form.layout;
    data.draftSchema = mergeLayoutOnDraft(parsed.data, layout) as Prisma.InputJsonValue;
    if (typeof body.draftRevision === "number") {
      if (body.draftRevision !== gate.form.draftRevision) {
        return NextResponse.json({ error: "Revision conflict", current: gate.form.draftRevision }, { status: 409 });
      }
      data.draftRevision = gate.form.draftRevision + 1;
    } else {
      data.draftRevision = gate.form.draftRevision + 1;
    }
  }

  if (body.status === "CLOSED" || body.status === "ARCHIVED" || body.status === "DRAFT") {
    data.status = body.status;
    if (body.status === "ARCHIVED") data.deletedAt = new Date();
  }

  if (body.settings !== undefined) {
    data.settings = body.settings as Prisma.InputJsonValue;
  }
  if (typeof body.agentSubmitEnabled === "boolean") {
    data.agentSubmitEnabled = body.agentSubmitEnabled;
  }
  if (typeof body.humanOnly === "boolean" && gate.form.kind !== "STUDY") {
    data.humanOnly = body.humanOnly;
  }

  const updated = await prisma.form.update({
    where: { id },
    data,
    include: { publishedVersion: { select: { id: true, versionNumber: true } } },
  });

  return NextResponse.json({
    form: formToJson(updated),
    draftSchema: draftSchemaFromForm(updated),
  });
}