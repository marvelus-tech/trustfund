import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { clientIpFromRequest } from "@/lib/waitlist-rate-limit";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { hashIp, honeypotTripped, isFormSubmitRateLimited } from "@/lib/forms/spam";
import { createResumeToken } from "@/lib/forms/tokens";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: { website?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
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
    include: { publishedVersion: true },
  });

  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    return NextResponse.json({ error: "Form not available" }, { status: 404 });
  }

  const { token, hash } = createResumeToken();

  const submission = await prisma.formSubmission.create({
    data: {
      formId: form.id,
      versionId: form.publishedVersion.id,
      resumeTokenHash: hash,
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