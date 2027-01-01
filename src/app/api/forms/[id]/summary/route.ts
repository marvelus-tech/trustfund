import { NextResponse } from "next/server";

import { requireFormOwner } from "@/lib/forms/access";
import { loadFormReport } from "@/lib/forms/analytics/report";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const url = new URL(request.url);
  const blockKey = url.searchParams.get("filterBlock");
  const optionId = url.searchParams.get("filterOption");

  const report = await loadFormReport(id, { blockKey, optionId });
  if ("error" in report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ report });
}