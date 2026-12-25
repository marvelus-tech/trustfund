import { NextResponse } from "next/server";

import { APP_VERSION } from "@/lib/app-version";
import { selfTestStudyPlanner } from "@/lib/study-planner/run-tool";

export async function GET() {
  const tools = selfTestStudyPlanner();
  const allOk = Object.values(tools).every((t) => t.ok);

  return NextResponse.json(
    {
      ok: allOk,
      version: APP_VERSION,
      service: "ntrust-study-planner",
      studyPlannerTools: tools,
    },
    { status: allOk ? 200 : 503 },
  );
}