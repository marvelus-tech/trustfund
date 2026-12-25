import { auditTestScript, type AuditIssue } from "@/lib/study-planner/audit";

import { visibleBlockKeys } from "../logic";
import type { FormBlock, FormDraftSchema } from "../schema";

export type FormAuditIssue = {
  blockKey: string | null;
  line: string;
  reason: string;
  suggestion: string;
  rewrite?: Partial<FormBlock>;
};

export type FormAuditResult = {
  clarityScore: number;
  issues: FormAuditIssue[];
  cleanedScript: string;
  nextStep: string;
};

const SKIPPED_SCRIPT_TYPES = new Set(["welcome", "thank_you", "study_reward"]);

function blocksToScript(blocks: FormBlock[]): string {
  return blocks
    .filter((b) => !SKIPPED_SCRIPT_TYPES.has(b.type))
    .map((b) => b.title)
    .join("\n");
}

function branchAnswerVariants(schema: FormDraftSchema): Record<string, unknown>[] {
  const variants: Record<string, unknown>[] = [{}];
  for (const block of schema.blocks) {
    if (block.type === "yes_no") {
      const next: Record<string, unknown>[] = [];
      for (const v of variants) {
        next.push({ ...v, [block.key]: "yes" });
        next.push({ ...v, [block.key]: "no" });
      }
      variants.length = 0;
      variants.push(...next);
    } else if (block.type === "single_choice" && block.options[0]) {
      const opt = block.options[0]!.id;
      for (const v of variants) v[block.key] = opt;
    }
  }
  return variants.slice(0, 16);
}

export function reachableBlockKeys(schema: FormDraftSchema): Set<string> {
  const reachable = new Set<string>();
  for (const answers of branchAnswerVariants(schema)) {
    for (const key of visibleBlockKeys(schema, answers)) {
      reachable.add(key);
    }
  }
  return reachable;
}

export function auditFormDraft(schema: FormDraftSchema): FormAuditResult {
  const scriptAudit = auditTestScript({ script: blocksToScript(schema.blocks) });

  const issues: FormAuditIssue[] = scriptAudit.issues.map((issue: AuditIssue) => ({
    blockKey: findBlockKeyForLine(schema, issue.line),
    line: issue.line,
    reason: issue.reason,
    suggestion: issue.suggestion,
    rewrite: suggestionToRewrite(schema, issue),
  }));

  const hasWelcome = schema.blocks.some((b) => b.type === "welcome");
  const hasThanks = schema.blocks.some((b) => b.type === "thank_you");
  if (!hasWelcome) {
    issues.push({
      blockKey: null,
      line: "(structure)",
      reason: "Missing welcome screen.",
      suggestion: "Add a welcome block with estimated time.",
    });
  }
  if (!hasThanks) {
    issues.push({
      blockKey: null,
      line: "(structure)",
      reason: "Missing thank-you screen.",
      suggestion: "Add a thank-you block to close the form.",
    });
  }

  const reachable = reachableBlockKeys(schema);
  for (const block of schema.blocks) {
    if (block.required === false) continue;
    if (block.type === "welcome" || block.type === "thank_you" || block.type === "study_reward") continue;
    if (!reachable.has(block.key)) {
      issues.push({
        blockKey: block.key,
        line: block.title,
        reason: "Required block may be unreachable under current branching.",
        suggestion: "Adjust logic so testers can reach this question, or mark it optional.",
      });
    }
    if (block.type === "long_text" && (block.maxLength ?? 10000) > 1500) {
      issues.push({
        blockKey: block.key,
        line: block.title,
        reason: "Very long required text answers increase drop-off.",
        suggestion: "Shorten the limit or split into smaller questions.",
        rewrite: { ...block, maxLength: 800 },
      });
    }
  }

  return {
    clarityScore: scriptAudit.clarity_score,
    issues,
    cleanedScript: scriptAudit.cleaned_script,
    nextStep: scriptAudit.next_step,
  };
}

function findBlockKeyForLine(schema: FormDraftSchema, line: string): string | null {
  const hit = schema.blocks.find((b) => "title" in b && b.title === line);
  return hit?.key ?? null;
}

function suggestionToRewrite(schema: FormDraftSchema, issue: AuditIssue): Partial<FormBlock> | undefined {
  const block = schema.blocks.find((b) => "title" in b && b.title === issue.line);
  if (!block || !("title" in block)) return undefined;
  if (issue.suggestion && issue.suggestion !== issue.line) {
    return { title: issue.suggestion.replace(/^Try to /i, "").replace(/\.$/, "") } as Partial<FormBlock>;
  }
  return undefined;
}