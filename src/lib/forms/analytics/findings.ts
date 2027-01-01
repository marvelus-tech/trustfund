import type { QuestionSummary } from "./aggregate";

export type KeyFinding = {
  id: string;
  blockKey: string;
  kind: "top_answer" | "split" | "completion" | "drop_off";
  headline: string;
  headlineSuffix?: string;
  emphasis?: string;
  detail?: string;
};

type FunnelHint = {
  blockKey: string;
  title: string;
  dropOffRate: number;
  views: number;
};

export function buildKeyFindings(
  questions: QuestionSummary[],
  completeCount: number,
  completionRate: number,
  funnelHints: FunnelHint[],
): KeyFinding[] {
  const findings: KeyFinding[] = [];
  const showCountsFirst = completeCount < 10;

  for (const q of questions) {
    if (q.kind !== "choice" || q.answeredCount < 2) continue;
    const sorted = [...q.bars].sort((a, b) => b.count - a.count);
    const top = sorted[0];
    const second = sorted[1];
    if (!top || top.count === 0) continue;

    const share = q.answeredCount ? top.count / q.answeredCount : 0;
    const pct = Math.round(share * 100);
    const tie = second && second.count === top.count;
    const closeSplit = second && second.count / q.answeredCount >= 0.35 && share < 0.45;
    const label = topicLabel(q.title);

    if (tie && second) {
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        headline: showCountsFirst
          ? `${top.label} and ${second.label} tied on ${label}.`
          : `${top.label} and ${second.label} tied on ${label}.`,
        emphasis: showCountsFirst ? `${top.count} each` : `${pct}% each`,
        detail: `Based on ${q.answeredCount} responses to this question.`,
      });
      continue;
    }

    if (closeSplit && second) {
      const secondPct = Math.round((second.count / q.answeredCount) * 100);
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        headline: `No clear leader on ${label}.`,
        detail: showCountsFirst
          ? `${top.label} (${top.count}) and ${second.label} (${second.count}) of ${q.answeredCount} responses.`
          : `${top.label} (${pct}%) and ${second.label} (${secondPct}%) of respondents.`,
      });
      continue;
    }

    if (share >= 0.35) {
      findings.push({
        id: `top-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: showCountsFirst
          ? `Most respondents chose ${top.label} for ${label}.`
          : `Most respondents chose ${top.label} for ${label}.`,
        emphasis: showCountsFirst ? `${top.count} of ${q.answeredCount}` : `${pct}%`,
        detail: showCountsFirst ? undefined : `${top.count} of ${q.answeredCount} who answered this question.`,
      });
    }
  }

  for (const q of questions) {
    if (q.kind !== "scale" || q.answeredCount < 3) continue;
    const label = topicLabel(q.title);
    if (q.blockType === "nps" && q.npsScore != null) {
      findings.push({
        id: `nps-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: `NPS for ${label} is`,
        emphasis: String(q.npsScore),
        detail: `Across ${q.answeredCount} responses.`,
      });
    } else if (q.median != null) {
      findings.push({
        id: `median-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: `Median score for ${label} is`,
        emphasis: String(q.median),
        detail: `Across ${q.answeredCount} responses.`,
      });
    }
  }

  if (completeCount >= 5) {
    if (completionRate >= 0.75) {
      findings.push({
        id: "completion-high",
        blockKey: "",
        kind: "completion",
        headline: "Most people who started finished the survey.",
        emphasis: `${Math.round(completionRate * 100)}%`,
        detail: `${completeCount} complete responses.`,
      });
    } else if (completionRate <= 0.5 && completeCount >= 3) {
      findings.push({
        id: "completion-low",
        blockKey: "",
        kind: "completion",
        headline: "Many people abandon before finishing.",
        emphasis: `${Math.round(completionRate * 100)}%`,
        detail: "Open the Funnel tab to see where they stop.",
      });
    }
  }

  const drop = funnelHints
    .filter((b) => b.views >= 3 && b.dropOffRate >= 0.35 && b.title)
    .sort((a, b) => b.dropOffRate - a.dropOffRate)[0];

  if (drop) {
    findings.push({
      id: `drop-${drop.blockKey}`,
      blockKey: drop.blockKey,
      kind: "drop_off",
      headline: `Notable drop-off after ${topicLabel(drop.title)}.`,
      emphasis: `${Math.round(drop.dropOffRate * 100)}%`,
      detail: `${drop.views} people viewed this step.`,
    });
  }

  return findings.slice(0, 5);
}

function topicLabel(title: string): string {
  const t = title.trim();
  if (t.length > 70) return `${t.slice(0, 67)}...`;
  return t.endsWith("?") ? t.slice(0, -1).trim() : t;
}