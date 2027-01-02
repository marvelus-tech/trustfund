import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { draftSchemaFromForm, formToJson } from "@/lib/forms/api";
import { snapshotFromDraft, validateDraftForPublish } from "@/lib/forms/versions";
import { isSurveyPricingEnforced } from "@/lib/forms/survey-pricing";

type RouteCtx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  if (gate.form.surveyTier === "PANEL" && isSurveyPricingEnforced()) {
    return NextResponse.json(
      { error: "Panel surveys require funding. Use the study planner or contact support until panel publish ships." },
      { status: 400 },
    );
  }

  let draft;
  try {
    draft = validateDraftForPublish(draftSchemaFromForm(gate.form));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Publish validation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const snapshot = snapshotFromDraft(draft);

  const result = await prisma.$transaction(async (tx) => {
    const latest = await tx.formVersion.findFirst({
      where: { formId: id },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true },
    });
    const versionNumber = (latest?.versionNumber ?? 0) + 1;

    const version = await tx.formVersion.create({
      data: {
        formId: id,
        versionNumber,
        schemaVersion: snapshot.schemaVersion,
        snapshot,
      },
    });

    const form = await tx.form.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedVersionId: version.id,
        layout: draft.layout,
      },
      include: { publishedVersion: { select: { id: true, versionNumber: true } } },
    });

    await tx.formEvent.create({
      data: {
        formId: id,
        versionId: version.id,
        type: "published",
      },
    });

    return { form, version };
  });

  return NextResponse.json({
    form: formToJson(result.form),
    version: {
      id: result.version.id,
      versionNumber: result.version.versionNumber,
      publishedAt: result.version.publishedAt.toISOString(),
    },
  });
}