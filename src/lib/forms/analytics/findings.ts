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
        headline: `${top.label} and ${second.label} tied on ${quoteTitle(q.title)}.`,
        emphasis: showCountsFirst ? `${top.count} each` : `${pct}% each`,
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
        headline: `No clear leader on ${quoteTitle(q.title)}.`,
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
        headline: `Net promoter score for ${quoteTitle(q.title)} is`,
        emphasis: String(q.npsScore),
        detail: `Based on ${q.answeredCount} respondents in this report.`,
      });
    } else if (q.median != null) {
      findings.push({
        id: `median-${q.blockKey}`,
        blockKey: q.blockKey,
        kind: "top_answer",
        headline: `Median score for ${quoteTitle(q.title)} is`,
        emphasis: String(q.median),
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
      headline: `${pct}% stopped at ${dropStepLabel(drop.title)}.`,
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
        emphasis: `${pct}%`,
      };
    }
    return {
      headline: `${pct}% use ${topLabel}, the most picked ${noun}.`,
    };
  }

  if (isOutlookQuestion(q.title, topLabel)) {
    const topic = outlookTopic(q.title);
    if (majority && !showCountsFirst) {
      return { headline: `Most respondents (${pct}%) feel ${topLabel.toLowerCase()} about ${topic}.` };
    }
    if (majority && showCountsFirst) {
      return { headline: `Most respondents feel ${topLabel.toLowerCase()} about ${topic}.` };
    }
    return {
      headline: `${topLabel} was the top answer to ${quoteTitle(q.title)}`,
      emphasis: showCountsFirst ? undefined : `${pct}%`,
    };
  }

  if (majority && !showCountsFirst) {
    return {
      headline: `Most respondents (${pct}%) chose ${topLabel} on ${quoteTitle(q.title)}.`,
    };
  }

  return {
    headline: `${topLabel} was the top answer to ${quoteTitle(q.title)}`,
    emphasis: showCountsFirst ? undefined : `${pct}%`,
  };
}

function quoteTitle(title: string): string {
  const t = title.trim();
  const clipped = t.length > 72 ? `${t.slice(0, 69)}…` : t;
  return `"${clipped}"`;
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

function dropStepLabel(title: string): string {
  const t = title.trim().replace(/\?$/u, "");
  const lower = t.toLowerCase();
  if (lower.startsWith("would you join ")) {
    return `the ${t.slice("would you join ".length).toLowerCase()} question`;
  }
  if (lower.startsWith("would you ")) {
    return `the ${t.slice("would you ".length).toLowerCase()} question`;
  }
  return `this step (${t.toLowerCase()})`;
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