import type { FormDraftSchema } from "../schema";
import { FORM_SCHEMA_VERSION } from "../schema";

function key(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Deterministic offline draft when no model API key is configured. */
export function generateFormDraftFromPrompt(goal: string, layout: FormDraftSchema["layout"] = "FOCUSED_FLOW"): FormDraftSchema {
  const topic = goal.trim().slice(0, 200) || "your product experience";
  const lower = topic.toLowerCase();

  const blocks: FormDraftSchema["blocks"] = [
    {
      key: key("welcome"),
      type: "welcome",
      title: "Thanks for helping us improve",
      body: `About 8 minutes. ${topic.charAt(0).toUpperCase()}${topic.slice(1)}.`,
      estimatedMinutes: 8,
      buttonLabel: "Start",
    },
    {
      key: key("screener"),
      type: "single_choice",
      title: "How often do you use Solana wallets or dApps?",
      required: true,
      options: [
        { id: "weekly", label: "Weekly or more" },
        { id: "monthly", label: "Monthly" },
        { id: "rare", label: "Rarely" },
      ],
    },
  ];

  if (lower.includes("wallet") || lower.includes("connect") || lower.includes("dapp")) {
    blocks.push({
      key: key("task"),
      type: "prototype_task",
      title: "Try the wallet flow we are testing",
      body: "Use the embedded experience. Think aloud as you work.",
      target: { kind: "url", href: "https://example.com" },
      followUps: ["completion", "difficulty", "confusion"],
      required: true,
    });
  } else {
    blocks.push({
      key: key("task"),
      type: "long_text",
      title: `Describe what you would do first for: ${topic}`,
      required: true,
      maxLength: 1200,
    });
  }

  blocks.push(
    {
      key: key("confusion"),
      type: "long_text",
      title: "What felt unclear or slowed you down?",
      required: true,
      maxLength: 800,
    },
    {
      key: key("nps"),
      type: "nps",
      title: "How likely are you to recommend this experience to a friend?",
      required: true,
    },
    {
      key: key("thanks"),
      type: "thank_you",
      title: "Thank you",
      body: "Your answers go straight to the team.",
    },
  );

  return {
    schemaVersion: FORM_SCHEMA_VERSION,
    layout,
    blocks,
    logic: [],
  };
}