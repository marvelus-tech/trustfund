import {
  PACK_OPTIONS,
  QUOTE_DEPTHS,
  clampTesterCount,
  coerceBoolean,
  resolveEnum,
  type QuoteDepth,
} from "./enums";
import {
  FOUNDING_NOTE,
  GROWTH_PACK_TESTERS,
  GROWTH_PACK_USDC,
  PER_TESTER_USDC,
  STARTER_PACK_TESTERS,
  STARTER_PACK_USDC,
  formatUsdc,
} from "./pricing";

export type QuoteInput = {
  tester_count?: unknown;
  depth?: unknown;
  pack?: unknown;
  founding_interest?: unknown;
};

export type QuoteLine = { label: string; amount_usdc: number };

export type QuoteResult = {
  tester_count: number;
  depth: QuoteDepth;
  session_minutes: number;
  lines: QuoteLine[];
  total_usdc: number;
  includes: string[];
  refund_note: string;
  founding_note?: string;
  notes?: string[];
};

export const QUOTE_INCLUDES = [
  "Vetted Solana users matched to your screener",
  "Screen and voice recordings per session",
  "Pinned friction moments for review",
  "You approve submissions before payout",
];

function depthSessionMinutes(depth: QuoteDepth): number {
  switch (depth) {
    case "quick_tasks":
      return 10;
    case "deep_dive":
      return 20;
    default:
      return 15;
  }
}

export function quoteStudyBudget(raw: QuoteInput = {}): QuoteResult {
  const notes: string[] = [];
  const countResult = clampTesterCount(raw.tester_count);
  if (countResult.note) notes.push(countResult.note);

  const depth = resolveEnum(raw.depth, QUOTE_DEPTHS, "standard_session");
  if (depth.note) notes.push(depth.note);

  const pack = resolveEnum(raw.pack, PACK_OPTIONS, "auto");
  if (pack.note) notes.push(pack.note);

  const founding = coerceBoolean(raw.founding_interest, false);

  const perLine = countResult.count * PER_TESTER_USDC;
  const lines: QuoteLine[] = [
    {
      label: `${countResult.count} vetted Solana tester${countResult.count === 1 ? "" : "s"} at ${formatUsdc(PER_TESTER_USDC)} each`,
      amount_usdc: perLine,
    },
  ];

  const showStarter =
    pack.value === "starter" ||
    (pack.value === "auto" && countResult.count >= STARTER_PACK_TESTERS);
  const showGrowth =
    pack.value === "growth" ||
    (pack.value === "auto" && countResult.count >= GROWTH_PACK_TESTERS);

  if (showStarter) {
    lines.push({
      label: `Starter Pack (${STARTER_PACK_TESTERS} testers)`,
      amount_usdc: STARTER_PACK_USDC,
    });
  }
  if (showGrowth) {
    lines.push({
      label: `Growth Pack (${GROWTH_PACK_TESTERS} testers)`,
      amount_usdc: GROWTH_PACK_USDC,
    });
  }

  return {
    tester_count: countResult.count,
    depth: depth.value,
    session_minutes: depthSessionMinutes(depth.value),
    lines,
    total_usdc: perLine,
    includes: QUOTE_INCLUDES,
    refund_note: "Unused or rejected slots are refunded in USDC per study rules.",
    founding_note: founding ? FOUNDING_NOTE : undefined,
    notes: notes.length ? notes : undefined,
  };
}

export function formatQuoteText(result: QuoteResult): string {
  const lines: string[] = [
    "Study budget (all-in USDC)",
    "",
    `Sessions: ${result.tester_count} vetted Solana users`,
    `Recommended session length: about ${result.session_minutes} minutes (${result.depth.replace(/_/g, " ")})`,
    "",
    ...result.lines.map((l) => `- ${l.label}: ${formatUsdc(l.amount_usdc)}`),
    "",
    `Line total (per-tester plan): ${formatUsdc(result.total_usdc)}`,
    "",
    "Included",
    ...result.includes.map((i) => `- ${i}`),
    "",
    result.refund_note,
  ];
  if (result.founding_note) {
    lines.push("", result.founding_note);
  }
  if (result.notes?.length) {
    lines.push("", "Notes", ...result.notes.map((n) => `- ${n}`));
  }
  return lines.join("\n");
}