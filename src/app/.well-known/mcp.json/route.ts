import { MCP_TOOL_DEFINITIONS } from "@/lib/study-planner/mcp-tools";
import { SITE_URL } from "@/lib/site";

export function GET() {
  return Response.json({
    name: "nTrust Study Planner",
    description:
      "Scope Solana usability studies, estimate all-in USDC budgets, audit test scripts, and build brand waitlist handoff links.",
    publisher: { name: "nTrust", url: SITE_URL },
    transport: {
      type: "streamable-http",
      url: `${SITE_URL}/api/mcp`,
    },
    tools: MCP_TOOL_DEFINITIONS.map((t) => ({
      name: t.name,
      description: t.description,
      annotations: t.annotations,
    })),
  });
}