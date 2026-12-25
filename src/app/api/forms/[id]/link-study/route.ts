import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { draftSchemaFromForm, formToJson } from "@/lib/forms/api";
import type { FormBlock } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  let body: { studyId?: string; unlink?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.unlink) {
    const updated = await prisma.form.update({
      where: { id },
      data: {
        studyId: null,
        kind: "STANDALONE",
        humanOnly: false,
      },
      include: { publishedVersion: { select: { id: true, versionNumber: true } } },
    });
    return NextResponse.json({ form: formToJson(updated) });
  }

  const studyId = typeof body.studyId === "string" ? body.studyId.trim() : "";
  if (!studyId) {
    return NextResponse.json({ error: "studyId required" }, { status: 400 });
  }

  const study = await prisma.study.findFirst({
    where: { id: studyId, brandId: gate.session.sub },
  });
  if (!study) {
    return NextResponse.json({ error: "Study not found" }, { status: 404 });
  }

  const existing = await prisma.form.findFirst({ where: { studyId, deletedAt: null } });
  if (existing && existing.id !== id) {
    return NextResponse.json({ error: "Study already has a linked form" }, { status: 409 });
  }

  const draft = draftSchemaFromForm(gate.form);
  const hasReward = draft.blocks.some((b) => b.type === "study_reward");
  const blocks: FormBlock[] = hasReward
    ? draft.blocks
    : [
        ...draft.blocks.filter((b) => b.type !== "thank_you"),
        {
          key: `study_reward_${Date.now().toString(36)}`,
          type: "study_reward",
          title: "Your USDC reward",
          body: "Paid after the brand approves your submission.",
        },
        ...draft.blocks.filter((b) => b.type === "thank_you"),
      ];

  const updated = await prisma.form.update({
    where: { id },
    data: {
      studyId,
      kind: "STUDY",
      humanOnly: true,
      draftSchema: { ...draft, blocks },
      draftRevision: gate.form.draftRevision + 1,
    },
    include: { publishedVersion: { select: { id: true, versionNumber: true } }, study: true },
  });

  return NextResponse.json({
    form: formToJson(updated),
    study: { id: study.id, title: study.title, payoutUsdcPerTester: study.payoutUsdcPerTester.toString() },
  });
}