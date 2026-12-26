import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { buildThemeInsights } from "@/lib/forms/ai/themes";
import { requireFormOwner } from "@/lib/forms/access";
import {
  extractQualitativeThemeText,
  themeClusterBlockKeys,
} from "@/lib/forms/insights/theme-inputs";
import { parseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const form = await prisma.form.findUnique({
    where: { id },
    include: {
      publishedVersion: true,
      submissions: {
        where: { status: "COMPLETE" },
        include: { answers: true, media: true },
        take: 500,
        orderBy: { completedAt: "desc" },
      },
    },
  });
  if (!form?.publishedVersion) {
    return NextResponse.json({ error: "No published version" }, { status: 400 });
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const openKeys = themeClusterBlockKeys(schema);
  const blocksByKey = new Map(schema.blocks.map((b) => [b.key, b]));

  const items: Parameters<typeof buildThemeInsights>[0] = [];

  for (const sub of form.submissions) {
    for (const answer of sub.answers) {
      const block = blocksByKey.get(answer.blockKey);
      if (!block || !openKeys.has(answer.blockKey)) continue;
      const text = extractQualitativeThemeText(block, answer.value, answer.textValue);
      if (!text) continue;
      items.push({
        text,
        submissionId: sub.id,
        blockKey: answer.blockKey,
      });
    }
    for (const asset of sub.media) {
      const transcript = asset.transcript?.trim();
      if (!transcript || transcript.length < 8) continue;
      items.push({
        text: transcript,
        submissionId: sub.id,
        blockKey: asset.blockKey,
        mediaAssetId: asset.id,
        timestampSeconds: 0,
      });
    }
  }

  const result = await buildThemeInsights(items);

  return NextResponse.json(result);
}