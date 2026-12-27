import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { isAnalyticsPreviewActive } from "@/lib/forms/preview";
import { hashResumeToken } from "@/lib/forms/tokens";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: { type?: string; blockKey?: string; resumeToken?: string; versionId?: string; preview?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const previewQuery = new URL(request.url).searchParams.get("preview") ?? undefined;
  if (isAnalyticsPreviewActive({ previewQuery, body })) {
    return NextResponse.json({ ok: true, preview: true });
  }

  const type = body.type;
  if (type !== "view" && type !== "block_view") {
    return NextResponse.json({ error: "Unsupported event type" }, { status: 400 });
  }

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: { publishedVersion: true },
  });
  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    return NextResponse.json({ error: "Form not available" }, { status: 404 });
  }

  let submissionId: string | null = null;
  if (body.resumeToken) {
    const sub = await prisma.formSubmission.findFirst({
      where: { resumeTokenHash: hashResumeToken(body.resumeToken) },
      select: { id: true, formId: true },
    });
    if (sub && sub.formId === form.id) submissionId = sub.id;
  }

  await prisma.formEvent.create({
    data: {
      formId: form.id,
      submissionId,
      versionId: body.versionId ?? form.publishedVersion.id,
      type,
      blockKey: body.blockKey ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}