import { NextResponse } from "next/server";

import { runStudyPlannerTool } from "@/lib/study-planner/run-tool";

export async function POST(request: Request) {
  const body = await parseBody(request);
  const result = runStudyPlannerTool("create_study_handoff_link", body);
  return NextResponse.json({
    ok: true,
    tool: result.tool,
    defaulted: result.defaulted,
    result: result.structured,
    text: result.text,
  });
}

async function parseBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const json = (await request.json()) as unknown;
    if (json && typeof json === "object" && !Array.isArray(json)) {
      return json as Record<string, unknown>;
    }
  } catch {
  }
  return {};
}