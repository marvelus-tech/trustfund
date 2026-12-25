import type { StudyPlannerToolName } from "./telemetry";

export type McpToolDefinition = {
  name: StudyPlannerToolName;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: {
    readOnlyHint: boolean;
    destructiveHint: boolean;
    openWorldHint: boolean;
  };
};

export const MCP_TOOL_DEFINITIONS: McpToolDefinition[] = [
  {
    name: "scope_solana_study",
    description:
      "Turn a rough Solana product idea into a structured remote usability study with tasks, screener criteria, sample size, and turnaround.",
    inputSchema: {
      type: "object",
      properties: {
        product_type: {
          type: "string",
          description:
            "wallet, dex, perps, nft_marketplace, payments, blink, defi_lending, staking, consumer_app, other",
        },
        goal: {
          type: "string",
          description:
            "onboarding, first_transaction, swap, deposit, withdrawal, trust_and_safety, retention, general_feedback",
        },
        user_segment: {
          type: "string",
          description: "new_to_solana, active_trader, defi_power_user, mobile_first, general",
        },
        stage: { type: "string", description: "prototype, devnet, mainnet_beta, live" },
        notes: { type: "string", maxLength: 500 },
      },
      additionalProperties: true,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
  {
    name: "quote_study_budget",
    description:
      "Return an all-in USDC budget estimate for vetted Solana testers, including optional Starter and Growth packs.",
    inputSchema: {
      type: "object",
      properties: {
        tester_count: { type: "integer", minimum: 1, maximum: 50 },
        depth: { type: "string", enum: ["quick_tasks", "standard_session", "deep_dive"] },
        pack: { type: "string", enum: ["auto", "starter", "growth", "none"] },
        founding_interest: { type: "boolean" },
      },
      additionalProperties: true,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
  {
    name: "audit_test_script",
    description:
      "Review a draft usability script for leading questions, jargon, unsafe prompts, and length issues. Returns a clarity score and a cleaned script.",
    inputSchema: {
      type: "object",
      properties: {
        script: { type: "string", maxLength: 6000 },
        product_type: { type: "string" },
      },
      required: ["script"],
      additionalProperties: true,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
  {
    name: "create_study_handoff_link",
    description:
      "Build a pre-filled nTrust brand waitlist link that carries study scope enums and UTM tags from ChatGPT.",
    inputSchema: {
      type: "object",
      properties: {
        scope_id: { type: "string" },
        product_type: { type: "string" },
        goal: { type: "string" },
        user_segment: { type: "string" },
        tester_count: { type: "integer" },
        pack: { type: "string" },
      },
      additionalProperties: true,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
];