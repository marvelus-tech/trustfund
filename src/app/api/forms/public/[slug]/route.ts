import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { parseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: { publishedVersion: true },
  });

  if (!form || !form.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    return NextResponse.json({ error: "Form not available" }, { status: 404 });
  }

  const snapshot = parseFormDraft(form.publishedVersion.snapshot);

  return NextResponse.json({
    slug: form.slug,
    title: form.title,
    layout: snapshot.layout,
    versionId: form.publishedVersion.id,
    versionNumber: form.publishedVersion.versionNumber,
    schema: snapshot,
  });
}