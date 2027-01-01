import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { parseFormDraft } from "@/lib/forms/schema";
import { hashResumeToken } from "@/lib/forms/tokens";
import { assertHumanRespondent, formRequiresHumanSession } from "@/lib/forms/human-gate";
import { answerToText, validateAnswersForSubmit } from "@/lib/forms/validate";
import { SubmissionStatus } from "@prisma/client";

import { isAnalyticsPreviewActive } from "@/lib/forms/preview";
import { assertNewResponseAllowed, maybeMarkResponseCapReached } from "@/lib/forms/response-cap";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: {
    resumeToken?: string;
    answers?: Record<string, unknown>;
    lastBlockKey?: string;
    finalize?: boolean;
    source?: string;
    preview?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const previewQuery = new URL(request.url).searchParams.get("preview") ?? undefined;
  if (isAnalyticsPreviewActive({ previewQuery, body })) {
    return NextResponse.json({ ok: true, preview: true, status: body.finalize ? "COMPLETE" : "PARTIAL" });
  }

  if (body.resumeToken === "preview") {
    return NextResponse.json({ ok: true, preview: true, status: body.finalize ? "COMPLETE" : "PARTIAL" });
  }

  if (!body.resumeToken) {
    return NextResponse.json({ error: "Missing resume token" }, { status: 400 });
  }

  const submission = await prisma.formSubmission.findFirst({
    where: { resumeTokenHash: hashResumeToken(body.resumeToken) },
    include: {
      form: {
        include: {
          publishedVersion: true,
          owner: { select: { isFounding: true } },
        },
      },
      version: true,
    },
  });

  if (!submission || submission.form.slug !== slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (submission.status === "COMPLETE") {
    return NextResponse.json({ error: "Already submitted" }, { status: 400 });
  }

  const schema = parseFormDraft(submission.version.snapshot);
  const answers = body.answers ?? {};

  if (body.finalize) {
    const human = await assertHumanRespondent(submission.form, {
      source: body.source,
      userAgent: request.headers.get("user-agent"),
    });
    if (formRequiresHumanSession(submission.form) && !human.ok) {
      return NextResponse.json(
        { error: human.message, code: human.code },
        { status: human.code === "sign_in_required" ? 401 : 403 },
      );
    }

    const issues = validateAnswersForSubmit(schema, answers);
    if (issues.length > 0) {
      return NextResponse.json({ error: "Validation failed", issues }, { status: 400 });
    }

    const capGate = await assertNewResponseAllowed(submission.form);
    if (!capGate.ok) {
      return NextResponse.json(
        { error: capGate.message, code: capGate.code },
        { status: capGate.status },
      );
    }

    const durationMs = Date.now() - submission.startedAt.getTime();

    await prisma.$transaction(async (tx) => {
      await tx.formAnswer.deleteMany({ where: { submissionId: submission.id } });
      for (const block of schema.blocks) {
        if (block.type === "welcome") continue;
        const value = answers[block.key];
        if (value === undefined) continue;
        await tx.formAnswer.create({
          data: {
            submissionId: submission.id,
            blockKey: block.key,
            blockType: block.type,
            value: value as object,
            textValue: answerToText(block, value),
          },
        });
      }
      let studySubmissionId = submission.studySubmissionId;
      if (
        submission.form.kind === "STUDY" &&
        submission.form.studyId &&
        human.ok &&
        human.userId
      ) {
        const studySub = await tx.submission.findFirst({
          where: {
            studyId: submission.form.studyId,
            testerId: human.userId,
            status: { in: [SubmissionStatus.PENDING, SubmissionStatus.SUBMITTED, SubmissionStatus.APPROVED, SubmissionStatus.PAID] },
          },
        });
        if (studySub) studySubmissionId = studySub.id;
      }

      await tx.formSubmission.update({
        where: { id: submission.id },
        data: {
          status: "COMPLETE",
          completedAt: new Date(),
          durationMs,
          lastBlockKey: body.lastBlockKey ?? null,
          respondentUserId: human.ok && human.userId ? human.userId : submission.respondentUserId,
          studySubmissionId,
          source: body.source?.startsWith("agent") ? "agent" : submission.source,
        },
      });
      await tx.formEvent.create({
        data: {
          formId: submission.formId,
          submissionId: submission.id,
          versionId: submission.versionId,
          type: "completed",
        },
      });

      await maybeMarkResponseCapReached(tx, submission.form);
    });

    const { processSubmissionWebhooks } = await import("@/lib/forms/webhooks");
    void processSubmissionWebhooks(submission.formId, submission.id);

    return NextResponse.json({ ok: true, status: "COMPLETE" });
  }

  await prisma.$transaction(async (tx) => {
    await tx.formAnswer.deleteMany({ where: { submissionId: submission.id } });
    for (const [blockKey, value] of Object.entries(answers)) {
      const block = schema.blocks.find((b) => b.key === blockKey);
      if (!block) continue;
      await tx.formAnswer.create({
        data: {
          submissionId: submission.id,
          blockKey,
          blockType: block.type,
          value: value as object,
          textValue: answerToText(block, value),
        },
      });
    }
    await tx.formSubmission.update({
      where: { id: submission.id },
      data: { lastBlockKey: body.lastBlockKey ?? null },
    });
    if (body.lastBlockKey) {
      await tx.formEvent.create({
        data: {
          formId: submission.formId,
          submissionId: submission.id,
          versionId: submission.versionId,
          type: "block_view",
          blockKey: body.lastBlockKey,
        },
      });
    }
  });

  return NextResponse.json({ ok: true, status: "PARTIAL" });
}