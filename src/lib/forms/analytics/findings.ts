import type { QuestionSummary } from "./aggregate";

export type KeyFinding = {
  id: string;
  blockKey: string;
  kind: "top_answer" | "split" | "completion" | "drop_off";
  headline: string;
  headlineSuffix?: string;
  emphasis?: string;
  detail?: string;
  /** Source question title when the finding relates to a specific survey question */
  questionRef?: string;
};

type FunnelHint = {
  blockKey: string;
  title: string;
  dropOffRate: number;
  views: number;
};

export function buildKeyFindings(
  questions: QuestionSummary[],
  audienceCount: number,
  completionRate: number,
  funnelHints: FunnelHint[],
  options?: { filterActive?: boolean; filterBlockKey?: string },
): KeyFinding[] {
  const findings: KeyFinding[] = [];
  const showCountsFirst = audienceCount < 10;
  const filterActive = options?.filterActive ?? false;
  const filterBlockKey = options?.filterBlockKey;

  for (const q of questions) {
    if (filterBlockKey && q.blockKey === filterBlockKey) continue;
    if (q.kind !== "choice" || q.answeredCount < 2) continue;
    const sorted = [...q.bars].sort((a, b) => b.count - a.count);
    const top = sorted[0];
    const second = sorted[1];
    if (!top || top.count === 0) continue;

    const base = q.answeredCount;
    const share = base ? top.count / base : 0;
    const pct = Math.round(share * 100);
    const majority = share >= 0.5;
    const tie = second && second.count === top.count;
    const closeSplit = second && base && second.count / base >= 0.35 && share < 0.45;

    if (tie && second) {
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        headline: `${top.label} and ${second.label} tied.`,
        emphasis: showCountsFirst ? `${top.count} each` : `${pct}% each`,
        questionRef: q.title.trim(),
        detail: countDetail(top.count, base, filterActive, showCountsFirst, second.count),
      });
      continue;
    }

    if (closeSplit && second) {
      const secondPct = Math.round((second.count / base) * 100);
      findings.push({
        id: `split-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "split",
        headline: "No clear leader.",
        questionRef: q.title.trim(),
        detail: showCountsFirst
          ? `${top.label} (${top.count}) and ${second.label} (${second.count}) of ${base} respondents.`
          : `${top.label} (${pct}%) and ${second.label} (${secondPct}%) of ${base} respondents.`,
      });
      continue;
    }

    if (share >= 0.35) {
      const finding = choiceTopFinding(q, top.label, pct, majority, showCountsFirst);
      findings.push({
        id: `top-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        questionRef: q.title.trim(),
        ...finding,
        detail:
          finding.detail ??
          (showCountsFirst
            ? `${top.count} of ${base} respondents.`
            : `${top.count} of ${base} who answered${filterActive ? " (filtered view)" : ""}.`),
      });
    }
  }

  for (const q of questions) {
    if (filterBlockKey && q.blockKey === filterBlockKey) continue;
    if (q.kind !== "scale" || q.answeredCount < 3) continue;
    if (q.blockType === "nps" && q.npsScore != null) {
      findings.push({
        id: `nps-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: "Net promoter score",
        emphasis: String(q.npsScore),
        questionRef: q.title.trim(),
        detail: `Based on ${q.answeredCount} respondents in this report.`,
      });
    } else if (q.median != null) {
      findings.push({
        id: `median-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: "Median score",
        emphasis: String(q.median),
        questionRef: q.title.trim(),
        detail: `Based on ${q.answeredCount} respondents in this report.`,
      });
    }
  }

  if (audienceCount >= 5) {
    if (completionRate >= 0.75) {
      findings.push({
        id: "completion-high",
        blockKey: "",
        kind: "completion",
        headline: "Most people who started finished the survey.",
        emphasis: `${Math.round(completionRate * 100)}%`,
        detail: `${audienceCount} complete responses in this report.`,
      });
    } else if (completionRate <= 0.5 && audienceCount >= 3) {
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
    const pct = Math.round(drop.dropOffRate * 100);
    findings.push({
      id: `drop-${drop.blockKey}`,
      blockKey: drop.blockKey,
      kind: "drop_off",
      emphasis: `${pct}%`,
      headline: `Drop off at ${dropOffHeadlineLabel(drop.title)}.`,
      questionRef: drop.title.trim(),
      detail: `${drop.views} people viewed this step.`,
    });
  }

  return findings.slice(0, 5);
}

function choiceTopFinding(
  q: QuestionSummary & { kind: "choice" },
  topLabel: string,
  pct: number,
  majority: boolean,
  showCountsFirst: boolean,
): Pick<KeyFinding, "headline" | "emphasis" | "detail"> {
  if (q.blockType === "multiple_choice") {
    const noun = pickNoun(q.title);
    if (showCountsFirst) {
      return {
        headline: `${topLabel} was the most picked ${noun}.`,
        emphasis: String(topLabel),
      };
    }
    return {
      emphasis: `${pct}%`,
      headline: `Use ${topLabel}, the most picked ${noun}.`,
    };
  }

  if (isOutlookQuestion(q.title, topLabel)) {
    const topic = outlookTopic(q.title);
    if (majority && !showCountsFirst) {
      return {
        emphasis: `${pct}%`,
        headline: `Most respondents feel ${topLabel.toLowerCase()} about ${topic}.`,
      };
    }
    if (majority && showCountsFirst) {
      return {
        headline: `Most respondents feel ${topLabel.toLowerCase()} about ${topic}.`,
      };
    }
    return {
      headline: `${topLabel} was the top answer.`,
      emphasis: showCountsFirst ? undefined : `${pct}%`,
    };
  }

  if (majority && !showCountsFirst) {
    return {
      emphasis: `${pct}%`,
      headline: `Most respondents chose ${topLabel}.`,
    };
  }

  return {
    headline: `${topLabel} was the top answer.`,
    emphasis: showCountsFirst ? undefined : `${pct}%`,
  };
}

function outlookTopic(title: string): string {
  const t = title.trim();
  const lower = t.toLowerCase();
  if (lower.includes("2027")) return "crypto in 2027";
  if (lower.includes("crypto")) return "crypto";
  return t.replace(/\?$/u, "").toLowerCase();
}

function isOutlookQuestion(title: string, topLabel: string): boolean {
  const lower = title.toLowerCase();
  if (lower.includes("feel") || lower.includes("outlook")) return true;
  return /bullish|bearish|sideways/i.test(topLabel);
}

function pickNoun(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("chain")) return "chain";
  if (lower.includes("wallet")) return "wallet";
  if (lower.includes("theme")) return "theme";
  return "option";
}

function dropOffHeadlineLabel(title: string): string {
  const lower = title.trim().toLowerCase();
  if (lower.includes("paid user testing") || lower.includes("paid user test")) {
    return "the paid testing question";
  }
  const t = title.trim().replace(/\?$/u, "");
  const l = t.toLowerCase();
  if (l.startsWith("would you join ")) {
    return `the ${t.slice("would you join ".length).toLowerCase()} step`;
  }
  if (l.startsWith("would you ")) {
    return `the ${t.slice("would you ".length).toLowerCase()} step`;
  }
  return t.length > 48 ? `${t.slice(0, 45).toLowerCase()}…` : t.toLowerCase();
}

function countDetail(
  topCount: number,
  base: number,
  filterActive: boolean,
  showCountsFirst: boolean,
  secondCount?: number,
): string | undefined {
  if (showCountsFirst && secondCount != null) {
    return `${topCount} and ${secondCount} of ${base} respondents.`;
  }
  if (filterActive) {
    return `${topCount} of ${base} in the filtered view.`;
  }
  return undefined;
}