import type { FormBlock, FormDraftSchema } from "./schema";
import { isBlockVisible } from "./logic";

export type ValidationIssue = { blockKey: string; message: string };

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateOne(block: FormBlock, raw: unknown): ValidationIssue | null {
  const required = block.required !== false;

  switch (block.type) {
    case "welcome":
    case "thank_you":
    case "statement":
      return null;
    case "short_text":
    case "long_text": {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (!v && required) return { blockKey: block.key, message: "Required" };
      if (block.maxLength && v.length > block.maxLength) {
        return { blockKey: block.key, message: `Max ${block.maxLength} characters` };
      }
      return null;
    }
    case "single_choice": {
      const v = typeof raw === "string" ? raw : "";
      if (!v && required) return { blockKey: block.key, message: "Pick one option" };
      if (v && !block.options.some((o) => o.id === v) && !(block.allowOther && v.startsWith("other:"))) {
        return { blockKey: block.key, message: "Invalid choice" };
      }
      return null;
    }
    case "multiple_choice": {
      const arr = Array.isArray(raw) ? raw.map(String) : [];
      if (arr.length === 0 && required) return { blockKey: block.key, message: "Pick at least one" };
      if (block.minSelections && arr.length < block.minSelections) {
        return { blockKey: block.key, message: `Pick at least ${block.minSelections}` };
      }
      if (block.maxSelections && arr.length > block.maxSelections) {
        return { blockKey: block.key, message: `Pick at most ${block.maxSelections}` };
      }
      return null;
    }
    case "yes_no": {
      if (raw !== "yes" && raw !== "no") {
        return required ? { blockKey: block.key, message: "Choose yes or no" } : null;
      }
      return null;
    }
    case "opinion_scale":
    case "nps":
    case "csat":
    case "rating":
    case "number": {
      const n = typeof raw === "number" ? raw : Number(raw);
      if (Number.isNaN(n)) {
        return required ? { blockKey: block.key, message: "Enter a number" } : null;
      }
      if (block.type === "nps" && (n < 0 || n > 10)) {
        return { blockKey: block.key, message: "Score must be 0 to 10" };
      }
      if (block.type === "csat" && (n < 1 || n > 5)) {
        return { blockKey: block.key, message: "Score must be 1 to 5" };
      }
      if (block.type === "opinion_scale") {
        const min = block.min ?? 1;
        const max = block.max ?? 5;
        if (n < min || n > max) {
          return { blockKey: block.key, message: `Score must be ${min} to ${max}` };
        }
      }
      if (block.type === "rating") {
        const max = block.max ?? 5;
        if (n < 1 || n > max) return { blockKey: block.key, message: `Rate 1 to ${max}` };
      }
      if (block.type === "number") {
        if (block.min !== undefined && n < block.min) {
          return { blockKey: block.key, message: `Minimum ${block.min}` };
        }
        if (block.max !== undefined && n > block.max) {
          return { blockKey: block.key, message: `Maximum ${block.max}` };
        }
      }
      return null;
    }
    case "date": {
      const v = typeof raw === "string" ? raw : "";
      if (!v && required) return { blockKey: block.key, message: "Pick a date" };
      if (v && Number.isNaN(Date.parse(v))) {
        return { blockKey: block.key, message: "Invalid date" };
      }
      return null;
    }
    case "email": {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (!v && required) return { blockKey: block.key, message: "Enter an email" };
      if (v && !emailRe.test(v)) return { blockKey: block.key, message: "Invalid email" };
      return null;
    }
    case "url": {
      const v = typeof raw === "string" ? raw.trim() : "";
      if (!v && required) return { blockKey: block.key, message: "Enter a URL" };
      if (v) {
        try {
          new URL(v);
        } catch {
          return { blockKey: block.key, message: "Invalid URL" };
        }
      }
      return null;
    }
    case "matrix": {
      const value = (raw && typeof raw === "object" ? raw : {}) as Record<string, string>;
      const missing = block.rows.filter((r) => !value[r.id]);
      if (missing.length > 0 && required) {
        return { blockKey: block.key, message: "Answer every row" };
      }
      return null;
    }
    case "prototype_task": {
      const value = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
      if (required && value.acknowledged !== true) {
        return { blockKey: block.key, message: "Open the task and confirm when ready" };
      }
      if (block.followUps?.includes("completion") && required && !value.completed) {
        return { blockKey: block.key, message: "Say whether you finished the task" };
      }
      return null;
    }
    case "media_reaction": {
      const value = (raw && typeof raw === "object" ? raw : {}) as { assetId?: string };
      if (required && !value.assetId) {
        return { blockKey: block.key, message: "Record a short clip" };
      }
      return null;
    }
    case "wallet_proof": {
      const value = (raw && typeof raw === "object" ? raw : {}) as { passed?: boolean };
      if (required && !value.passed) {
        return { blockKey: block.key, message: "Verify your wallet to continue" };
      }
      return null;
    }
    case "study_reward":
      return null;
    default:
      return null;
  }
}

export function validateBlockAnswer(block: FormBlock, raw: unknown): ValidationIssue | null {
  return validateOne(block, raw);
}

export function validateAnswersForSubmit(
  schema: FormDraftSchema,
  answers: Record<string, unknown>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const block of schema.blocks) {
    if (!isBlockVisible(block.key, schema, answers)) continue;
    if (
      block.type === "welcome" ||
      block.type === "thank_you" ||
      block.type === "statement" ||
      block.type === "study_reward"
    ) {
      continue;
    }
    const issue = validateOne(block, answers[block.key]);
    if (issue) issues.push(issue);
  }
  return issues;
}

export function answerToText(block: FormBlock, raw: unknown): string | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === "string" || typeof raw === "number" || typeof raw === "boolean") {
    return String(raw);
  }
  if (Array.isArray(raw)) return raw.join(", ");
  if (block.type === "matrix" && typeof raw === "object") {
    return JSON.stringify(raw);
  }
  return JSON.stringify(raw);
}