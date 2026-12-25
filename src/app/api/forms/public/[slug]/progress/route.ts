import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { parseFormDraft } from "@/lib/forms/schema";
import { hashResumeToken } from "@/lib/forms/tokens";
import { answerToText, validateAnswersForSubmit } from "@/lib/forms/validate";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: {
    resumeToken?: string;
    answers?: Record<string, unknown>;
    lastBlockKey?: string;
    finalize?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.resumeToken) {
    return NextResponse.json({ error: "Missing resume token" }, { status: 400 });
  }

  const submission = await prisma.formSubmission.findFirst({
    where: { resumeTokenHash: hashResumeToken(body.resumeToken) },
    include: { form: { include: { publishedVersion: true } }, version: true },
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
    const issues = validateAnswersForSubmit(schema, answers);
    if (issues.length > 0) {
      return NextResponse.json({ error: "Validation failed", issues }, { status: 400 });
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
      await tx.formSubmission.update({
        where: { id: submission.id },
        data: {
          status: "COMPLETE",
          completedAt: new Date(),
          durationMs,
          lastBlockKey: body.lastBlockKey ?? null,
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
    });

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
  });

  return NextResponse.json({ ok: true, status: "PARTIAL" });
}