import type { FormDraftSchema } from "../schema";

export type BlockFunnelRow = {
  blockKey: string;
  blockType: string;
  title: string;
  views: number;
  completions: number;
  dropOffRate: number;
};

export type CompletionTimeStats = {
  medianMs: number | null;
  p25Ms: number | null;
  p75Ms: number | null;
  sampleCount: number;
};

export type FormFunnelResult = {
  formViews: number;
  starts: number;
  completions: number;
  overallCompletionTime: CompletionTimeStats;
  blocks: BlockFunnelRow[];
  blockCompletionTimes: Record<string, CompletionTimeStats>;
};

type EventRow = { type: string; blockKey: string | null };
type AnswerRow = { blockKey: string; answeredAt: Date };
type SubmissionRow = {
  id: string;
  status: string;
  durationMs: number | null;
  lastBlockKey: string | null;
  answers: AnswerRow[];
};

const NON_ANSWER_BLOCK_TYPES = new Set(["welcome", "thank_you", "statement", "study_reward"]);

function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo] ?? null;
  const a = sorted[lo] ?? 0;
  const b = sorted[hi] ?? 0;
  return Math.round(a + (b - a) * (idx - lo));
}

export function completionTimeStats(valuesMs: number[]): CompletionTimeStats {
  const filtered = valuesMs.filter((v) => v > 0 && Number.isFinite(v)).sort((a, b) => a - b);
  return {
    medianMs: percentile(filtered, 0.5),
    p25Ms: percentile(filtered, 0.25),
    p75Ms: percentile(filtered, 0.75),
    sampleCount: filtered.length,
  };
}

function blockIndex(schema: FormDraftSchema, blockKey: string): number {
  return schema.blocks.findIndex((b) => b.key === blockKey);
}

/** True when the respondent moved past this block (answers, lastBlockKey, or full completion). */
export function submissionProgressedPastBlock(
  schema: FormDraftSchema,
  submission: SubmissionRow,
  blockKey: string,
): boolean {
  const idx = blockIndex(schema, blockKey);
  if (idx < 0) return false;

  const block = schema.blocks[idx]!;
  if (block.type === "thank_you") {
    return submission.status === "COMPLETE";
  }

  const answerKeys = new Set(submission.answers.map((a) => a.blockKey));

  if (NON_ANSWER_BLOCK_TYPES.has(block.type)) {
    if (submission.status === "COMPLETE" && idx < schema.blocks.length - 1) {
      return true;
    }
    if (submission.lastBlockKey) {
      const lastIdx = blockIndex(schema, submission.lastBlockKey);
      if (lastIdx > idx) return true;
    }
    for (let i = idx + 1; i < schema.blocks.length; i++) {
      const later = schema.blocks[i]!;
      if (answerKeys.has(later.key)) return true;
    }
    return false;
  }

  return answerKeys.has(blockKey);
}

function blockCompletionsForFunnel(
  schema: FormDraftSchema,
  block: FormDraftSchema["blocks"][number],
  submissions: SubmissionRow[],
  answerCompleteCounts: Map<string, number>,
): number {
  if (block.type === "thank_you") {
    return submissions.filter((s) => s.status === "COMPLETE").length;
  }
  if (NON_ANSWER_BLOCK_TYPES.has(block.type)) {
    return submissions.filter((s) => submissionProgressedPastBlock(schema, s, block.key)).length;
  }
  return answerCompleteCounts.get(block.key) ?? 0;
}

function dropOffRateForBlock(
  block: FormDraftSchema["blocks"][number],
  views: number,
  completions: number,
): number {
  if (block.type === "thank_you") {
    return 0;
  }
  if (views <= 0) return 0;
  return Math.max(0, Math.min(1, (views - completions) / views));
}

export function computeFormFunnel(
  schema: FormDraftSchema,
  events: EventRow[],
  submissions: SubmissionRow[],
): FormFunnelResult {
  const formViews = events.filter((e) => e.type === "view").length;
  const starts = events.filter((e) => e.type === "started").length;
  const completions = submissions.filter((s) => s.status === "COMPLETE").length;

  const viewCounts = new Map<string, number>();
  const answerCompleteCounts = new Map<string, number>();

  for (const e of events) {
    if (e.type === "block_view" && e.blockKey) {
      viewCounts.set(e.blockKey, (viewCounts.get(e.blockKey) ?? 0) + 1);
    }
  }

  for (const sub of submissions) {
    for (const a of sub.answers) {
      answerCompleteCounts.set(a.blockKey, (answerCompleteCounts.get(a.blockKey) ?? 0) + 1);
    }
  }

  const blocks: BlockFunnelRow[] = schema.blocks.map((block) => {
    const views = viewCounts.get(block.key) ?? 0;
    const blockCompletions = blockCompletionsForFunnel(schema, block, submissions, answerCompleteCounts);
    const dropOffRate = dropOffRateForBlock(block, views, blockCompletions);
    return {
      blockKey: block.key,
      blockType: block.type,
      title: block.title,
      views,
      completions: blockCompletions,
      dropOffRate,
    };
  });

  const overallDurations = submissions
    .filter((s) => s.status === "COMPLETE" && s.durationMs)
    .map((s) => s.durationMs as number);

  const blockCompletionTimes: Record<string, CompletionTimeStats> = {};
  for (const block of schema.blocks) {
    const deltas: number[] = [];
    for (const sub of submissions) {
      if (sub.status !== "COMPLETE") continue;
      const sorted = [...sub.answers].sort((a, b) => a.answeredAt.getTime() - b.answeredAt.getTime());
      const idx = sorted.findIndex((a) => a.blockKey === block.key);
      if (idx < 0) continue;
      const prev = idx > 0 ? sorted[idx - 1] : null;
      const delta = prev
        ? sorted[idx]!.answeredAt.getTime() - prev.answeredAt.getTime()
        : sorted[idx]!.answeredAt.getTime() - sorted[0]!.answeredAt.getTime();
      if (delta > 0) deltas.push(delta);
    }
    blockCompletionTimes[block.key] = completionTimeStats(deltas);
  }

  return {
    formViews,
    starts,
    completions,
    overallCompletionTime: completionTimeStats(overallDurations),
    blocks,
    blockCompletionTimes,
  };
}