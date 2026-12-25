import type { Form } from "@prisma/client";

import { SITE_URL } from "@/lib/site";

import { isAgentDiscoverable, parseFormSettings } from "./settings";
import type { FormBlock, FormDraftSchema } from "./schema";

const AGENT_BLOCK_TYPES = new Set([
  "short_text",
  "long_text",
  "single_choice",
  "multiple_choice",
  "yes_no",
  "opinion_scale",
  "nps",
  "csat",
  "rating",
  "matrix",
  "number",
  "date",
  "email",
  "url",
]);

function blockToField(block: FormBlock) {
  return {
    key: block.key,
    type: block.type,
    title: block.title,
    required: Boolean(block.required),
    ...(block.type === "single_choice" || block.type === "multiple_choice"
      ? { options: block.options.map((o) => ({ id: o.id, label: o.label })) }
      : {}),
    ...(block.type === "opinion_scale" ? { min: block.min, max: block.max } : {}),
    ...(block.type === "rating" ? { max: block.max } : {}),
  };
}

export function buildAgentDescriptor(
  form: Pick<Form, "title" | "slug" | "agentSubmitEnabled" | "kind" | "settings">,
  schema: FormDraftSchema,
) {
  const settings = parseFormSettings(form.settings);
  if (!isAgentDiscoverable(form, settings)) {
    return null;
  }

  const fields = schema.blocks.filter((b) => AGENT_BLOCK_TYPES.has(b.type)).map(blockToField);

  return {
    name: form.title,
    slug: form.slug,
    version: schema.schemaVersion,
    description: `Structured survey on nTrust. Submit answers to the agent endpoint.`,
    fields,
    submit: {
      method: "POST",
      url: `${SITE_URL}/api/forms/agent/${form.slug}/submit`,
      source: "agent",
    },
    publicUrl: `${SITE_URL}/f/${form.slug}`,
    mcp: {
      descriptorUrl: `${SITE_URL}/f/${form.slug}/agent.json`,
    },
  };
}