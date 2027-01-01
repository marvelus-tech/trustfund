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

/** Registers tester-only waitlist WebMCP on /testers (mirrors home waitlist API). */
export function TestersWebMcp() {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc?.registerTool) return;

    const submitTesterWaitlistTool: ModelContextTool = {
      name: "submit_tester_waitlist",
      description:
        "Join the nTrust tester waitlist via POST /api/waitlist (segment must be tester).",
      inputSchema: {
        type: "object",
        properties: {
          email: { type: "string", format: "email" },
          name: { type: "string" },
          referredByCode: {
            type: "string",
            description: "Optional 8-char referral code.",
          },
        },
        required: ["email"],
        additionalProperties: false,
      },
      execute: async (args) => {
        const res = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: args.email,
            segment: "tester",
            name: args.name,
            referredByCode: args.referredByCode,
            source: "webmcp-testers",
            website: "",
          }),
        });
        const text = await res.text();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                ok: res.ok,
                status: res.status,
                body: safeJson(text),
              }),
            },
          ],
        };
      },
    };

    mc.registerTool(submitTesterWaitlistTool);

    return () => {
      mc.unregisterTool?.("submit_tester_waitlist");
    };
  }, []);

  return null;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}