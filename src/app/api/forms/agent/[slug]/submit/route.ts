import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { parseFormDraft } from "@/lib/forms/schema";
import { answerToText, validateAnswersForSubmit } from "@/lib/forms/validate";
import { agentSubmissionAllowed } from "@/lib/forms/human-gate";
import { processSubmissionWebhooks } from "@/lib/forms/webhooks";
import { createResumeToken } from "@/lib/forms/tokens";
import { assertNewResponseAllowed, maybeMarkResponseCapReached } from "@/lib/forms/response-cap";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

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

  if (!agentSubmissionAllowed(form)) {
    return NextResponse.json({ error: "Agent submissions are not allowed for this form" }, { status: 403 });
  }

  const capGate = await assertNewResponseAllowed(form);
  if (!capGate.ok) {
    return NextResponse.json(
      { error: capGate.message, code: capGate.code },
      { status: capGate.status },
    );
  }

  let body: { answers?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const answers = body.answers ?? {};
  const issues = validateAnswersForSubmit(schema, answers);
  if (issues.length > 0) {
    return NextResponse.json({ error: "Validation failed", issues }, { status: 400 });
  }

  const { hash } = createResumeToken();
  const startedAt = new Date();

  const submission = await prisma.$transaction(async (tx) => {
    const created = await tx.formSubmission.create({
      data: {
        formId: form.id,
        versionId: form.publishedVersion!.id,
        resumeTokenHash: hash,
        status: "COMPLETE",
        source: "agent",
        startedAt,
        completedAt: new Date(),
        durationMs: 0,
      },
    });

    for (const block of schema.blocks) {
      if (block.type === "welcome") continue;
      const value = answers[block.key];
      if (value === undefined) continue;
      await tx.formAnswer.create({
        data: {
          submissionId: created.id,
          blockKey: block.key,
          blockType: block.type,
          value: value as object,
          textValue: answerToText(block, value),
        },
      });
    }

    await tx.formEvent.createMany({
      data: [
        { formId: form.id, submissionId: created.id, versionId: form.publishedVersion!.id, type: "started" },
        { formId: form.id, submissionId: created.id, versionId: form.publishedVersion!.id, type: "completed" },
      ],
    });

    await maybeMarkResponseCapReached(tx, form);

    return created;
  });

  void processSubmissionWebhooks(form.id, submission.id);

  return NextResponse.json({ ok: true, submissionId: submission.id, status: "COMPLETE" });
}