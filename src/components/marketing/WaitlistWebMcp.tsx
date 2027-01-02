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

export function WaitlistWebMcp({ launchAtIso }: { launchAtIso: string | null }) {
  useEffect(() => {
    const mc = getModelContext();
    if (!mc?.registerTool) return;

    const getLaunchStatusTool: ModelContextTool = {
      name: "get_launch_status",
      description:
        "Returns nTrust launch mode, UTC launchAt ISO, US Eastern launchDisplay copy, and whether the countdown has elapsed (GET /api/launch/status).",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => {
        const res = await fetch("/api/launch/status");
        const json = await res.json();
        return {
          content: [{ type: "text", text: JSON.stringify(json) }],
        };
      },
    };

    const submitWaitlistLeadTool: ModelContextTool = {
      name: "submit_waitlist_lead",
      description:
        "Join the nTrust waitlist as a brand or tester. Requires email; optional name and company for brands.",
      inputSchema: {
        type: "object",
        properties: {
          email: { type: "string", format: "email" },
          segment: { type: "string", enum: ["tester", "brand"] },
          name: { type: "string" },
          company: { type: "string" },
          whatToTest: { type: "string" },
          referredByCode: {
            type: "string",
            description: "Optional tester referral code (8 chars).",
          },
        },
        required: ["email", "segment"],
        additionalProperties: false,
      },
      execute: async (args) => {
        const res = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...args,
            source: "webmcp",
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
                launchAt: launchAtIso,
              }),
            },
          ],
        };
      },
    };

    mc.registerTool(getLaunchStatusTool);
    mc.registerTool(submitWaitlistLeadTool);

    return () => {
      mc.unregisterTool?.("get_launch_status");
      mc.unregisterTool?.("submit_waitlist_lead");
    };
  }, [launchAtIso]);

  return null;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}