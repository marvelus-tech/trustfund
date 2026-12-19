import { NextResponse } from "next/server";

import { ensureDemoStudies } from "@/lib/demo-studies-seed";

function tokenFromRequest(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }
  return request.headers.get("x-seed-demo-token")?.trim() ?? null;
}

/** One-time / ops seed for production; gated by SEED_DEMO_TOKEN env (not wallet SIWS). */
export async function POST(request: Request) {
  const expected = process.env.SEED_DEMO_TOKEN;
  if (!expected) {
    return NextResponse.json({ error: "Seeding not configured" }, { status: 503 });
  }

  const provided = tokenFromRequest(request);
  if (!provided || provided !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await ensureDemoStudies();
  return NextResponse.json({
    ok: true,
    ...result,
    note: "Devnet demo catalog only. Idempotent by study title.",
  });
}