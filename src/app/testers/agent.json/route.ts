import { NextResponse } from "next/server";

import { buildTestersAgentDescriptor } from "@/lib/marketing/testers-agent-descriptor";

export async function GET() {
  return NextResponse.json(buildTestersAgentDescriptor());
}