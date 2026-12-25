import type { FormDraftSchema } from "./schema";
import { formDraftSchema, parseFormDraft } from "./schema";

export type PublishedSnapshot = FormDraftSchema;

export function validateDraftForPublish(draft: unknown): FormDraftSchema {
  const parsed = parseFormDraft(draft);
  const keys = new Set<string>();
  for (const block of parsed.blocks) {
    if (keys.has(block.key)) {
      throw new Error(`Duplicate block key: ${block.key}`);
    }
    keys.add(block.key);
  }
  const hasThankYou = parsed.blocks.some((b) => b.type === "thank_you");
  if (!hasThankYou) {
    throw new Error("Publish requires a thank-you block");
  }
  for (const rule of parsed.logic) {
    if (!keys.has(rule.when.block)) {
      throw new Error(`Logic references missing block: ${rule.when.block}`);
    }
    if ("jump" in rule.then && !keys.has(rule.then.jump)) {
      throw new Error(`Logic jump target missing: ${rule.then.jump}`);
    }
    if ("show" in rule.then && !keys.has(rule.then.show)) {
      throw new Error(`Logic show target missing: ${rule.then.show}`);
    }
  }
  return parsed;
}

export function snapshotFromDraft(draft: FormDraftSchema): PublishedSnapshot {
  return formDraftSchema.parse(JSON.parse(JSON.stringify(draft)));
}