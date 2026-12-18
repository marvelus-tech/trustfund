import { NextResponse } from "next/server";

import { ensureDemoStudies } from "@/lib/demo-studies-seed";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const result = await ensureDemoStudies();
  return NextResponse.json({
    ok: true,
    ...result,
    note: "Devnet demo catalog only. Not a production study list.",
  });
}