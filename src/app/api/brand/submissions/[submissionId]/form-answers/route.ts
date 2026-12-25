import { NextResponse } from "next/server";

import { requireBrandUser } from "@/lib/brand-auth";
import { prisma } from "@/lib/db";
import { parseFormDraft } from "@/lib/forms/schema";
import { createFormMediaPlaybackUrl } from "@/lib/forms/form-media";
import { getPublicEnv } from "@/lib/env";

type RouteCtx = { params: Promise<{ submissionId: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { submissionId } = await ctx.params;
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { study: { include: { form: true } } },
  });
  if (!submission || submission.study.brandId !== auth.user!.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const formSub = await prisma.formSubmission.findFirst({
    where: { studySubmissionId: submissionId, status: "COMPLETE" },
    include: { answers: true, media: true, version: true },
    orderBy: { completedAt: "desc" },
  });

  if (!formSub) {
    return NextResponse.json({ answers: [], media: [] });
  }

  const schema = parseFormDraft(formSub.version.snapshot);
  const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;

  const media = await Promise.all(
    formSub.media.map(async (m) => ({
      blockKey: m.blockKey,
      mimeType: m.mimeType,
      durationSeconds: m.durationSeconds,
      transcript: m.transcript,
      playbackUrl: await createFormMediaPlaybackUrl(m.storageKey, appUrl),
    })),
  );

  const answers = formSub.answers.map((a) => {
    const block = schema.blocks.find((b) => b.key === a.blockKey);
    return {
      blockKey: a.blockKey,
      blockType: a.blockType,
      title: block && "title" in block ? block.title : a.blockKey,
      textValue: a.textValue,
      value: a.value,
    };
  });

  return NextResponse.json({ answers, media, formSubmissionId: formSub.id });
}