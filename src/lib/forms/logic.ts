import type { FormBlock, FormDraftSchema, LogicRule } from "./schema";

export type AnswerMap = Record<string, unknown>;

function compareAnswer(answer: unknown, op: LogicRule["when"]["op"], value: LogicRule["when"]["value"]): boolean {
  switch (op) {
    case "is_answered":
      return answer !== undefined && answer !== null && answer !== "";
    case "is_empty":
      return answer === undefined || answer === null || answer === "";
    case "equals":
      return String(answer) === String(value);
    case "not_equals":
      return String(answer) !== String(value);
    case "contains":
      if (Array.isArray(answer)) {
        return answer.map(String).includes(String(value));
      }
      return String(answer ?? "").includes(String(value ?? ""));
    case "greater_than":
      return Number(answer) > Number(value);
    case "less_than":
      return Number(answer) < Number(value);
    default:
      return false;
  }
}

export function ruleMatches(rule: LogicRule, answers: AnswerMap): boolean {
  return compareAnswer(answers[rule.when.block], rule.when.op, rule.when.value);
}

/** First matching rule wins for a given source block key. */
export function resolveJumpAfterBlock(
  blockKey: string,
  schema: Pick<FormDraftSchema, "logic">,
  answers: AnswerMap,
): LogicRule["then"] | null {
  for (const rule of schema.logic) {
    if (rule.when.block !== blockKey) continue;
    if (ruleMatches(rule, answers)) {
      return rule.then;
    }
  }
  return null;
}

const NON_QUESTION_TYPES = new Set<FormBlock["type"]>([
  "welcome",
  "thank_you",
  "statement",
  "study_reward",
]);

export function orderedQuestionBlocks(blocks: FormBlock[]): FormBlock[] {
  return blocks.filter((b) => !NON_QUESTION_TYPES.has(b.type));
}

export function isInteractiveBlock(block: FormBlock): boolean {
  return !NON_QUESTION_TYPES.has(block.type);
}

/**
 * Walk the form using jump rules. Returns block keys in visit order for the current answers.
 */
export function visibleBlockKeys(schema: FormDraftSchema, answers: AnswerMap): string[] {
  const byKey = new Map(schema.blocks.map((b) => [b.key, b]));
  const keys: string[] = [];
  const visited = new Set<string>();

  let index = 0;
  while (index < schema.blocks.length) {
    const block = schema.blocks[index];
    if (!block) break;
    if (visited.has(block.key)) break;
    visited.add(block.key);
    keys.push(block.key);

    const action = resolveJumpAfterBlock(block.key, schema, answers);
    if (action && "end" in action && action.end) {
      break;
    }
    if (action && "jump" in action) {
      if (!byKey.get(action.jump)) break;
      const targetIndex = schema.blocks.findIndex((b) => b.key === action.jump);
      if (targetIndex === -1) break;
      index = targetIndex;
      continue;
    }
    index += 1;
  }

  const thankYous = schema.blocks.filter((b) => b.type === "thank_you").map((b) => b.key);
  for (const key of thankYous) {
    if (!keys.includes(key)) keys.push(key);
  }
  return keys;
}

export function isBlockVisible(blockKey: string, schema: FormDraftSchema, answers: AnswerMap): boolean {
  return visibleBlockKeys(schema, answers).includes(blockKey);
}

export function nextBlockKey(
  currentKey: string,
  schema: FormDraftSchema,
  answers: AnswerMap,
): string | null {
  const order = visibleBlockKeys(schema, answers);
  const idx = order.indexOf(currentKey);
  if (idx === -1) return order[0] ?? null;
  return order[idx + 1] ?? null;
}

export function progressRatio(currentKey: string, schema: FormDraftSchema, answers: AnswerMap): number {
  const order = visibleBlockKeys(schema, answers);
  const interactive = order.filter((key) => {
    const block = schema.blocks.find((b) => b.key === key);
    return block && isInteractiveBlock(block);
  });
  if (interactive.length === 0) return 0;
  const idx = interactive.indexOf(currentKey);
  if (idx === -1) return 0;
  return (idx + 1) / interactive.length;
}