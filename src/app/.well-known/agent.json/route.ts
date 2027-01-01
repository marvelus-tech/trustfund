import { NextResponse } from "next/server";

import { getLaunchStatus } from "@/lib/launch";
import { SITE_URL } from "@/lib/site";

export async function GET() {
  const launch = getLaunchStatus();
  const base = SITE_URL;

  return NextResponse.json({
    schema_version: "1.0",
    name: "nTrust",
    description:
      "Pre-launch waitlist and launch status for nTrust: USDC usability studies on Solana.",
    url: base,
    launch,
    mcp: {
      transport: "webmcp",
      tools: [
        {
          name: "get_launch_status",
          description: "Current launch mode and countdown (also at GET /api/launch/status).",
        },
        {
          name: "submit_waitlist_lead",
          description: "POST /api/waitlist with email and segment tester|brand.",
        },
      ],
    },
    openapi: `${base}/api/openapi`,
    endpoints: {
      launch_status: `${base}/api/launch/status`,
      waitlist_submit: `${base}/api/waitlist`,
      waitlist_export: `${base}/api/admin/waitlist`,
      guides_catalog: `${base}/guides.json`,
      testers_landing: `${base}/testers`,
      testers_agent: `${base}/testers/agent.json`,
    },
    guides: {
      hub: `${base}/guides`,
      catalog: `${base}/guides.json`,
    },
  });
}