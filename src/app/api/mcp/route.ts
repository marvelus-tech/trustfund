import { NextResponse } from "next/server";

import { MCP_TOOL_DEFINITIONS } from "@/lib/study-planner/mcp-tools";
import {
  STUDY_PLANNER_TOOL_NAMES,
  runStudyPlannerTool,
  type ToolCallResult,
} from "@/lib/study-planner/run-tool";
import type { StudyPlannerToolName } from "@/lib/study-planner/telemetry";
import { recordStudyPlannerTelemetry } from "@/lib/study-planner/telemetry";
import { SITE_URL } from "@/lib/site";

const SERVER_INFO = {
  name: "nTrust Study Planner",
  version: "0.1.0",
};

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: unknown;
};

function jsonRpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, result });
}

function jsonRpcError(
  id: string | number | null | undefined,
  code: number,
  message: string,
  data?: unknown,
) {
  return NextResponse.json({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message, data },
  });
}

function toolResultPayload(call: ToolCallResult) {
  return {
    content: [{ type: "text", text: call.text }],
    structuredContent: call.structured,
    isError: false,
  };
}

function isToolName(name: string): name is StudyPlannerToolName {
  return (STUDY_PLANNER_TOOL_NAMES as string[]).includes(name);
}

export async function GET() {
  return NextResponse.json({
    protocol: "mcp",
    transport: "streamable-http",
    endpoint: `${SITE_URL}/api/mcp`,
    server: SERVER_INFO,
    tools: MCP_TOOL_DEFINITIONS.map((t) => t.name),
  });
}

export async function POST(request: Request) {
  const started = Date.now();
  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    recordStudyPlannerTelemetry({
      tool: "scope_solana_study",
      latencyMs: Date.now() - started,
      outcome: "protocol_error",
      defaulted: false,
      hour: new Date().toISOString(),
    });
    return jsonRpcError(null, -32700, "Parse error");
  }

  if (body.jsonrpc && body.jsonrpc !== "2.0") {
    return jsonRpcError(body.id, -32600, "Invalid Request");
  }

  const method = body.method ?? "";
  const params = (body.params ?? {}) as Record<string, unknown>;

  switch (method) {
    case "initialize":
      return jsonRpcResult(body.id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
    case "notifications/initialized":
      return new NextResponse(null, { status: 204 });
    case "tools/list":
      return jsonRpcResult(body.id, {
        tools: MCP_TOOL_DEFINITIONS.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: t.annotations,
        })),
      });
    case "tools/call": {
      const name = String(params.name ?? "");
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      if (!isToolName(name)) {
        return jsonRpcResult(body.id, {
          content: [{ type: "text", text: `Unknown tool "${name}".` }],
          isError: false,
        });
      }
      try {
        const call = runStudyPlannerTool(name, args);
        return jsonRpcResult(body.id, toolResultPayload(call));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Tool failed";
        return jsonRpcResult(body.id, {
          content: [{ type: "text", text: message }],
          isError: false,
        });
      }
    }
    case "ping":
      return jsonRpcResult(body.id, {});
    default:
      return jsonRpcError(body.id, -32601, `Method not found: ${method}`);
  }
}