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
  answers: AnswerRow[];
};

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

export function computeFormFunnel(
  schema: FormDraftSchema,
  events: EventRow[],
  submissions: SubmissionRow[],
): FormFunnelResult {
  const formViews = events.filter((e) => e.type === "view").length;
  const starts = events.filter((e) => e.type === "started").length;
  const completions = submissions.filter((s) => s.status === "COMPLETE").length;

  const viewCounts = new Map<string, number>();
  const completeCounts = new Map<string, number>();

  for (const e of events) {
    if (e.type === "block_view" && e.blockKey) {
      viewCounts.set(e.blockKey, (viewCounts.get(e.blockKey) ?? 0) + 1);
    }
  }

  for (const sub of submissions) {
    for (const a of sub.answers) {
      completeCounts.set(a.blockKey, (completeCounts.get(a.blockKey) ?? 0) + 1);
    }
  }

  const blocks: BlockFunnelRow[] = schema.blocks.map((block) => {
    const views = viewCounts.get(block.key) ?? 0;
    const blockCompletions = completeCounts.get(block.key) ?? 0;
    const dropOffRate = views > 0 ? Math.max(0, (views - blockCompletions) / views) : 0;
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