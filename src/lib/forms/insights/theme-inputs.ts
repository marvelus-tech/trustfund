import type { FormBlock, FormDraftSchema } from "../schema";

export function blockAcceptsThemeClustering(block: FormBlock): boolean {
  if (block.type === "long_text") return true;
  if (block.type === "prototype_task") return Boolean(block.followUps?.includes("confusion"));
  if (block.type === "media_reaction") return false;
  return false;
}

export function themeClusterBlockKeys(schema: FormDraftSchema): Set<string> {
  return new Set(schema.blocks.filter(blockAcceptsThemeClustering).map((b) => b.key));
}

export function extractQualitativeThemeText(
  block: FormBlock,
  value: unknown,
  textValue: string | null | undefined,
): string | null {
  if (block.type === "long_text") {
    const text = (textValue?.trim() || (typeof value === "string" ? value.trim() : "")).trim();
    return text.length >= 8 ? text : null;
  }

  if (block.type === "prototype_task" && value && typeof value === "object") {
    const confusion = (value as { confusion?: unknown }).confusion;
    if (typeof confusion === "string") {
      const text = confusion.trim();
      return text.length >= 8 ? text : null;
    }
  }

  return null;
}