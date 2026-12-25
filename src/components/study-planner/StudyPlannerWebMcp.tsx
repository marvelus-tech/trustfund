"use client";

import { useEffect } from "react";

type ModelContextTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<{ content: { type: string; text: string }[] }>;
};

type ModelContextHost = {
  registerTool: (tool: ModelContextTool) => void;
  unregisterTool?: (name: string) => void;
};

function getModelContext(): ModelContextHost | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & { modelContext?: ModelContextHost };
  return nav.modelContext ?? null;
}

const TOOL_ROUTES: Record<string, string> = {
  scope_solana_study: "/api/agent/scope",
  quote_study_budget: "/api/agent/quote",
  audit_test_script: "/api/agent/audit",
  create_study_handoff_link: "/api/agent/handoff",
};

export function StudyPlannerWebMcp() {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc?.registerTool) return;

    const registered: string[] = [];

    for (const [name, path] of Object.entries(TOOL_ROUTES)) {
      const tool: ModelContextTool = {
        name,
        description: `nTrust Study Planner: ${name.replace(/_/g, " ")}`,
        inputSchema: { type: "object", additionalProperties: true },
        execute: async (args) => {
          const res = await fetch(path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(args ?? {}),
          });
          const json = (await res.json()) as { text?: string };
          return {
            content: [{ type: "text", text: json.text ?? JSON.stringify(json) }],
          };
        },
      };
      mc.registerTool(tool);
      registered.push(name);
    }

    return () => {
      for (const name of registered) mc.unregisterTool?.(name);
    };
  }, []);

  return null;
}