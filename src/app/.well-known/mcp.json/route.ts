import { prisma } from "@/lib/db";
import { MCP_TOOL_DEFINITIONS } from "@/lib/study-planner/mcp-tools";
import { SITE_URL } from "@/lib/site";
import { isAgentDiscoverable, parseFormSettings } from "@/lib/forms/settings";

export async function GET() {
  const forms = await prisma.form.findMany({
    where: { status: "PUBLISHED", deletedAt: null, agentSubmitEnabled: true, kind: "STANDALONE" },
    select: { title: true, slug: true, settings: true, agentSubmitEnabled: true, kind: true },
    take: 50,
    orderBy: { updatedAt: "desc" },
  });

  const agentForms = forms.filter((f) => isAgentDiscoverable(f, parseFormSettings(f.settings)));

  return Response.json({
    name: "nTrust Study Planner",
    description:
      "Scope Solana usability studies, estimate all-in USDC budgets, audit test scripts, build brand waitlist handoff links, and discover nTrust Forms agents can complete.",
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
    resources: agentForms.map((f) => ({
      name: f.title,
      uri: `${SITE_URL}/f/${f.slug}/agent.json`,
      mimeType: "application/json",
      description: `nTrust Form agent descriptor for ${f.slug}`,
    })),
  });
}