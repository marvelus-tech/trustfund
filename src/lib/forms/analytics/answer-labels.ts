import type { FormBlock } from "../schema";

export function optionLabel(block: FormBlock, optionId: string): string {
  if (block.type === "single_choice" || block.type === "multiple_choice") {
    const opt = block.options.find((o) => o.id === optionId);
    if (opt) return opt.label;
    if (optionId.startsWith("other:")) return optionId.slice("other:".length) || "Other";
    return optionId;
  }
  return optionId;
}

export function formatAnswerForDisplay(block: FormBlock, value: unknown, textValue?: string | null): string {
  if (value === null || value === undefined) return "";

  switch (block.type) {
    case "single_choice": {
      const id = typeof value === "string" ? value : "";
      return optionLabel(block, id);
    }
    case "multiple_choice": {
      const ids = Array.isArray(value) ? value.map(String) : [];
      return ids.map((id) => optionLabel(block, id)).join(", ");
    }
    case "yes_no":
      return value === "yes" ? "Yes" : value === "no" ? "No" : String(value);
    case "short_text":
    case "long_text":
    case "email":
    case "url":
    case "date":
      return (textValue?.trim() || String(value)).trim();
    case "number":
    case "nps":
    case "csat":
    case "rating":
    case "opinion_scale":
      return String(value);
    case "matrix": {
      if (typeof value !== "object" || !value) return "";
      const map = value as Record<string, string>;
      return block.rows
        .map((row) => {
          const colId = map[row.id];
          const col = block.columns.find((c) => c.id === colId);
          return `${row.label}: ${col?.label ?? colId ?? "—"}`;
        })
        .join("; ");
    }
    case "prototype_task": {
      if (typeof value !== "object" || !value) return textValue ?? "";
      const v = value as { completed?: boolean; confusion?: string };
      const parts: string[] = [];
      if (v.completed != null) parts.push(v.completed ? "Task completed" : "Task not completed");
      if (v.confusion?.trim()) parts.push(v.confusion.trim());
      return parts.join(". ") || textValue?.trim() || "";
    }
    default:
      return textValue?.trim() || (typeof value === "string" ? value : JSON.stringify(value));
  }
}

export function answerMatchesFilter(
  block: FormBlock,
  value: unknown,
  optionId: string,
): boolean {
  if (block.type === "single_choice" || block.type === "yes_no") {
    return String(value) === optionId;
  }
  if (block.type === "multiple_choice") {
    const arr = Array.isArray(value) ? value.map(String) : [];
    return arr.includes(optionId);
  }
  if (block.type === "nps" || block.type === "csat" || block.type === "rating" || block.type === "opinion_scale") {
    return String(value) === optionId;
  }
  return false;
}