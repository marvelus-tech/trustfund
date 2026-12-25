import { assertNoBannedTerms } from "./banned-terms";
import { auditTestScript, formatAuditText } from "./audit";
import { createStudyHandoffLink, formatHandoffText } from "./handoff";
import { quoteStudyBudget, formatQuoteText } from "./quote";
import { scopeSolanaStudy, formatScopeText } from "./scope";
import type { StudyPlannerToolName } from "./telemetry";
import { withTelemetry } from "./telemetry";

export type ToolCallResult = {
  tool: StudyPlannerToolName;
  structured: unknown;
  text: string;
  defaulted: boolean;
};

function hadDefaultNote(structured: { notes?: string[] } | undefined): boolean {
  return Boolean(structured?.notes?.length);
}

export function runStudyPlannerTool(
  name: StudyPlannerToolName,
  args: Record<string, unknown> = {},
): ToolCallResult {
  switch (name) {
    case "scope_solana_study": {
      const structured = scopeSolanaStudy(args);
      const text = formatScopeText(structured);
      const defaulted = hadDefaultNote(structured);
      return withTelemetry(name, defaulted, () => {
        assertNoBannedTerms(text);
        return { tool: name, structured, text, defaulted };
      });
    }
    case "quote_study_budget": {
      const structured = quoteStudyBudget(args);
      const text = formatQuoteText(structured);
      const defaulted = hadDefaultNote(structured);
      return withTelemetry(name, defaulted, () => {
        assertNoBannedTerms(text);
        return { tool: name, structured, text, defaulted };
      });
    }
    case "audit_test_script": {
      const structured = auditTestScript(args);
      const text = formatAuditText(structured);
      const defaulted = hadDefaultNote(structured);
      return withTelemetry(name, defaulted, () => {
        assertNoBannedTerms(text);
        return { tool: name, structured, text, defaulted };
      });
    }
    case "create_study_handoff_link": {
      const structured = createStudyHandoffLink(args);
      const text = formatHandoffText(structured);
      const defaulted = hadDefaultNote(structured);
      return withTelemetry(name, defaulted, () => {
        assertNoBannedTerms(text);
        return { tool: name, structured, text, defaulted };
      });
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export const STUDY_PLANNER_TOOL_NAMES: StudyPlannerToolName[] = [
  "scope_solana_study",
  "quote_study_budget",
  "audit_test_script",
  "create_study_handoff_link",
];

export function selfTestStudyPlanner(): Record<StudyPlannerToolName, { ok: boolean; error?: string }> {
  const samples: Record<StudyPlannerToolName, Record<string, unknown>> = {
    scope_solana_study: { product_type: "dex", goal: "swap" },
    quote_study_budget: { tester_count: 5 },
    audit_test_script: { script: "1. Connect wallet\n2. Swap tokens easily?" },
    create_study_handoff_link: { product_type: "dex", goal: "swap", tester_count: 5 },
  };
  const out = {} as Record<StudyPlannerToolName, { ok: boolean; error?: string }>;
  for (const tool of STUDY_PLANNER_TOOL_NAMES) {
    try {
      runStudyPlannerTool(tool, samples[tool]);
      out[tool] = { ok: true };
    } catch (err) {
      out[tool] = {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
  return out;
}