import type { QuestionSummary } from "./aggregate";

export type KeyFinding = {
  id: string;
  text: string;
  blockKey: string;
  kind: "top_answer" | "split" | "completion" | "drop_off";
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
    const tie = second && second.count === top.count;
    const closeSplit = second && second.count / q.answeredCount >= 0.35 && share < 0.45;

    if (tie && second) {
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        text: showCountsFirst
          ? `${top.label} and ${second.label} tied for "${shortTitle(q.title)}" (${top.count} of ${q.answeredCount} each).`
          : `${top.label} and ${second.label} tied as the top answers to "${shortTitle(q.title)}" (${percentLabel(top.count, q.answeredCount, showCountsFirst)} each).`,
      });
      continue;
    }

    if (closeSplit && second) {
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        text: showCountsFirst
          ? `No clear leader for "${shortTitle(q.title)}": ${top.label} (${top.count} of ${q.answeredCount}) and ${second.label} (${second.count} of ${q.answeredCount}).`
          : `No clear leader for "${shortTitle(q.title)}": ${top.label} (${percentLabel(top.count, q.answeredCount, false)}) vs ${second.label} (${percentLabel(second.count, q.answeredCount, false)}).`,
      });
      continue;
    }

    if (share >= 0.35) {
      findings.push({
        id: `top-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        text: showCountsFirst
          ? `${top.label} was the most common answer to "${shortTitle(q.title)}" (${top.count} of ${q.answeredCount}).`
          : `${top.label} was the most common answer to "${shortTitle(q.title)}" (${percentLabel(top.count, q.answeredCount, false)}).`,
      });
    }
  }

  for (const q of questions) {
    if (q.kind !== "scale" || q.answeredCount < 3) continue;
    if (q.blockType === "nps" && q.npsScore != null) {
      findings.push({
        id: `nps-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        text: `NPS for "${shortTitle(q.title)}" is ${q.npsScore} across ${q.answeredCount} responses.`,
      });
    } else if (q.median != null) {
      findings.push({
        id: `median-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        text: `Median score for "${shortTitle(q.title)}" is ${q.median} (${q.answeredCount} responses).`,
      });
    }
  }

  if (completeCount >= 5) {
    if (completionRate >= 0.75) {
      findings.push({
        id: "completion-high",
        blockKey: "",
        kind: "completion",
        text: `${Math.round(completionRate * 100)}% of people who started finished the survey (${completeCount} complete).`,
      });
    } else if (completionRate <= 0.5 && completeCount >= 3) {
      findings.push({
        id: "completion-low",
        blockKey: "",
        kind: "completion",
        text: `Only ${Math.round(completionRate * 100)}% of starts ended in a complete response. Check the Funnel tab for where people stop.`,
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
      text: `${Math.round(drop.dropOffRate * 100)}% drop-off after "${shortTitle(drop.title)}" (${drop.views} views).`,
    });
  }

  return findings.slice(0, 5);
}

function shortTitle(title: string): string {
  const t = title.trim();
  return t.length > 80 ? `${t.slice(0, 77)}…` : t;
}

function percentLabel(count: number, base: number, forceCounts: boolean): string {
  if (forceCounts) return `${count} of ${base}`;
  return `${Math.round((count / base) * 100)}%`;
}