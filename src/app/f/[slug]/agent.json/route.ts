import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { buildAgentDescriptor } from "@/lib/forms/agent-descriptor";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { parseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: { publishedVersion: true },
  });

  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const descriptor = buildAgentDescriptor(form, schema);
  if (!descriptor) {
    return NextResponse.json({ error: "Agent access not enabled" }, { status: 404 });
  }

  return NextResponse.json(descriptor, {
    headers: { "Cache-Control": "public, max-age=60" },
  });
}