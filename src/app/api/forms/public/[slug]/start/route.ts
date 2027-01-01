import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { clientIpFromRequest } from "@/lib/waitlist-rate-limit";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { hashIp, honeypotTripped, isFormSubmitRateLimited } from "@/lib/forms/spam";
import { assertHumanRespondent, formRequiresHumanSession } from "@/lib/forms/human-gate";
import { isAnalyticsPreviewActive } from "@/lib/forms/preview";
import { createResumeToken } from "@/lib/forms/tokens";
import { assertNewResponseAllowed } from "@/lib/forms/response-cap";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: { website?: string; source?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }
  const previewQuery = new URL(request.url).searchParams.get("preview") ?? undefined;
  if (isAnalyticsPreviewActive({ previewQuery, body })) {
    return NextResponse.json({
      ok: true,
      preview: true,
      submissionId: "preview",
      resumeToken: "preview",
      versionId: null,
    });
  }
  if (honeypotTripped(body.website)) {
    return NextResponse.json({ ok: true, resumeToken: "hp", submissionId: "hp" });
  }

  const ip = clientIpFromRequest(request);
  const ipHash = hashIp(ip);
  if (isFormSubmitRateLimited(slug, ipHash)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: {
      publishedVersion: true,
      owner: { select: { isFounding: true } },
    },
  });

  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    return NextResponse.json({ error: "Form not available" }, { status: 404 });
  }

  const capGate = await assertNewResponseAllowed(form);
  if (!capGate.ok) {
    return NextResponse.json(
      { error: capGate.message, code: capGate.code },
      { status: capGate.status },
    );
  }

  const human = await assertHumanRespondent(form, {
    source: body.source as string | undefined,
    userAgent: request.headers.get("user-agent"),
  });
  if (formRequiresHumanSession(form) && !human.ok) {
    return NextResponse.json(
      { error: human.message, code: human.code },
      { status: human.code === "sign_in_required" ? 401 : 403 },
    );
  }

  const { token, hash } = createResumeToken();

  const submission = await prisma.formSubmission.create({
    data: {
      formId: form.id,
      versionId: form.publishedVersion.id,
      resumeTokenHash: hash,
      respondentUserId: human.ok && human.userId ? human.userId : null,
      ipHash,
      userAgent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
      status: "PARTIAL",
    },
  });

  await prisma.formEvent.create({
    data: {
      formId: form.id,
      submissionId: submission.id,
      versionId: form.publishedVersion.id,
      type: "started",
    },
  });

  return NextResponse.json({
    submissionId: submission.id,
    resumeToken: token,
    versionId: form.publishedVersion.id,
  });
}