import { NextResponse } from "next/server";

import { requireFormOwner } from "@/lib/forms/access";
import { getFormResponseCapSnapshot } from "@/lib/forms/response-cap";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const usage = await getFormResponseCapSnapshot(id);
  return NextResponse.json({ usage });
}