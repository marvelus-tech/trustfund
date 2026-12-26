import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { computeFormFunnel } from "@/lib/forms/analytics/funnel";
import { requireFormOwner } from "@/lib/forms/access";
import { parseFormDraft } from "@/lib/forms/schema";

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
    include: { publishedVersion: true },
  });
  if (!form?.publishedVersion) {
    return NextResponse.json({ error: "No published version" }, { status: 400 });
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);

  const [events, submissions] = await Promise.all([
    prisma.formEvent.findMany({
      where: { formId: id },
      select: { type: true, blockKey: true },
    }),
    prisma.formSubmission.findMany({
      where: { formId: id },
      select: {
        id: true,
        status: true,
        durationMs: true,
        lastBlockKey: true,
        answers: { select: { blockKey: true, answeredAt: true } },
      },
    }),
  ]);

  const funnel = computeFormFunnel(schema, events, submissions);

  return NextResponse.json({ funnel });
}