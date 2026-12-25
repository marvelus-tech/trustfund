import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireSignedIn } from "@/lib/forms/access";
import { formToJson } from "@/lib/forms/api";
import { emptyDraftSchema } from "@/lib/forms/schema";
import { slugifyTitle } from "@/lib/forms/slug";

export async function GET() {
  const session = await requireSignedIn();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const forms = await prisma.form.findMany({
    where: { ownerId: session.sub, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    include: {
      publishedVersion: { select: { id: true, versionNumber: true } },
    },
  });

  return NextResponse.json({ forms: forms.map(formToJson) });
}

export async function POST(request: Request) {
  const session = await requireSignedIn();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { title?: string; layout?: "FOCUSED_FLOW" | "STUDY_SHEET" } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const title = (body.title?.trim() || "Untitled form").slice(0, 200);
  const layout = body.layout === "STUDY_SHEET" ? "STUDY_SHEET" : "FOCUSED_FLOW";
  const draftSchema = emptyDraftSchema(layout);
  draftSchema.blocks[0] = {
    ...draftSchema.blocks[0]!,
    title: title === "Untitled form" ? "Welcome" : `Welcome to ${title}`,
  };

  const form = await prisma.form.create({
    data: {
      ownerId: session.sub,
      title,
      slug: slugifyTitle(title),
      layout,
      draftSchema,
      draftRevision: 0,
    },
    include: { publishedVersion: { select: { id: true, versionNumber: true } } },
  });

  return NextResponse.json({ form: formToJson(form) }, { status: 201 });
}