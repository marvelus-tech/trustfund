"use client";

import { useEffect } from "react";

import { SITE_URL } from "@/lib/site";
import type { FormDraftSchema } from "@/lib/forms/schema";

type ModelContext = {
  registerTool: (def: {
    name: string;
    description: string;
    inputSchema: object;
    execute: (args: Record<string, unknown>) => Promise<{ content: { type: string; text: string }[] }>;
  }) => void;
};

declare global {
  interface Navigator {
    modelContext?: ModelContext;
  }
}

export function FormWebMcp({
  slug,
  title,
  schema,
  agentJsonUrl,
}: {
  slug: string;
  title: string;
  schema: FormDraftSchema;
  agentJsonUrl: string;
}) {
  useEffect(() => {
    const mc = navigator.modelContext;
    if (!mc?.registerTool) return;

    const fields = schema.blocks.filter((b) =>
      ["short_text", "long_text", "single_choice", "multiple_choice", "yes_no", "email", "url", "number"].includes(
        b.type,
      ),
    );

    const properties: Record<string, { type: string; description: string }> = {};
    for (const f of fields) {
      properties[f.key] = { type: "string", description: f.title };
    }

    mc.registerTool({
      name: `ntrust_form_${slug.replace(/[^a-z0-9_]/gi, "_")}`,
      description: `Submit the nTrust form "${title}". Descriptor: ${agentJsonUrl}`,
      inputSchema: {
        type: "object",
        properties,
        additionalProperties: false,
      },
      execute: async (args) => {
        const res = await fetch(`${SITE_URL}/api/forms/agent/${slug}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: args }),
        });
        const data = await res.json();
        return {
          content: [
            {
              type: "text",
              text: res.ok ? `Submitted: ${data.submissionId}` : `Error: ${data.error ?? res.status}`,
            },
          ],
        };
      },
    });
  }, [agentJsonUrl, schema.blocks, slug, title]);

  return null;
}