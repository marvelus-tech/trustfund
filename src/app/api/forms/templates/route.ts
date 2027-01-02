import { NextResponse } from "next/server";

import { requireSignedIn } from "@/lib/forms/access";
import { listFormTemplates } from "@/lib/forms/templates";

/** Owner-only catalog of importable form templates (no DB writes). */
export async function GET() {
  const session = await requireSignedIn();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const templates = listFormTemplates().map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    suggestedSlug: t.suggestedSlug,
  }));

  return NextResponse.json({ templates });
}