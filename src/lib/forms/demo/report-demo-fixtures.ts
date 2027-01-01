import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import type { KeyFinding } from "@/lib/forms/analytics/findings";

export const DEMO_FORM_TITLE = "Crypto users heading into 2027";
export const DEMO_COMPLETE = 45;
export const DEMO_FILTERED = 32;
export const DEMO_COMPLETION_RATE = 0.82;
export const DEMO_MEDIAN_MS = 26_000;
export const DEMO_PARTIAL = 8;
export const DEMO_DATE_RANGE = {
  earliest: "2026-12-10T08:00:00.000Z",
  latest: "2027-01-01T08:00:00.000Z",
};
export const DEMO_SPARKLINE = [1, 2, 2, 4, 3, 5, 4, 6, 5, 4, 7, 5, 3, 4];
export const DEMO_DURATION_BUCKETS: [number, number, number] = [18, 20, 7];

export const demoFindings: KeyFinding[] = [
  {
    id: "1",
    blockKey: "outlook",
    kind: "top_answer",
    emphasis: "62%",
    headline: "Most respondents feel bullish about crypto in 2027.",
    questionRef: "How do you feel about crypto in 2027?",
    detail: "20 of 32 in the filtered view.",
  },
  {
    id: "3",
    blockKey: "paid",
    kind: "drop_off",
    emphasis: "40%",
    headline: "Drop off at the paid testing question.",
    questionRef: "Would you join paid user testing?",
    detail: "27 of 45 answered before continuing.",
  },
];

export const demoFunnel = {
  formViews: 52,
  starts: 45,
  completions: DEMO_COMPLETE,
  blocks: [
    {
      blockKey: "welcome",
      title: "Welcome",
      views: 52,
      completions: 45,
      dropOffRate: 0.13,
    },
    {
      blockKey: "chains",
      title: "Which chains do you use most?",
      views: 45,
      completions: 45,
      dropOffRate: 0,
    },
    {
      blockKey: "outlook",
      title: "How do you feel about crypto in 2027?",
      views: 45,
      completions: 45,
      dropOffRate: 0,
    },
    {
      blockKey: "paid",
      title: "Would you join paid user testing?",
      views: 45,
      completions: 27,
      dropOffRate: 0.4,
    },
    {
      blockKey: "thanks",
      title: "Thank you",
      views: 45,
      completions: DEMO_COMPLETE,
      dropOffRate: 0,
    },
  ],
  blockCompletionTimes: {
    welcome: { medianMs: 4_000 },
    chains: { medianMs: 11_000 },
    outlook: { medianMs: 8_000 },
    paid: { medianMs: 6_000 },
    thanks: { medianMs: 2_000 },
  },
};

export const demoQuestions: QuestionSummary[] = [
  {
    kind: "choice",
    blockKey: "chains",
    blockType: "multiple_choice",
    title: "Which chains do you use most?",
    answeredCount: DEMO_FILTERED,
    totalRespondents: DEMO_FILTERED,
    multiSelectNote: "Respondents could pick more than one option.",
    bars: [
      { optionId: "sol", label: "Solana", count: 32, percent: 100 },
      { optionId: "eth", label: "Ethereum", count: 18, percent: 56 },
      { optionId: "base", label: "Base", count: 9, percent: 28 },
    ],
  },
  {
    kind: "choice",
    blockKey: "outlook",
    blockType: "single_choice",
    title: "How do you feel about crypto in 2027?",
    answeredCount: DEMO_FILTERED,
    totalRespondents: DEMO_FILTERED,
    bars: [
      { optionId: "bull", label: "Bullish", count: 20, percent: 62 },
      { optionId: "flat", label: "Sideways", count: 7, percent: 22 },
      { optionId: "bear", label: "Bearish", count: 5, percent: 16 },
    ],
  },
];

const OUTLOOKS = ["Bullish", "Sideways", "Bearish"] as const;
const CHAIN_SETS = [
  ["Solana", "Ethereum"],
  ["Solana"],
  ["Ethereum", "Base"],
  ["Solana", "Base"],
] as const;

export type DemoSubmission = {
  id: string;
  status: string;
  startedAt: string;
  durationMs: number;
  answers: { title: string; display: string }[];
};

export function buildDemoSubmissions(): DemoSubmission[] {
  const base = new Date("2027-01-01T08:00:00Z");
  return Array.from({ length: DEMO_COMPLETE }, (_, i) => {
    const started = new Date(base.getTime() - i * 47 * 60_000);
    const outlook = OUTLOOKS[i % OUTLOOKS.length]!;
    const chains = [...CHAIN_SETS[i % CHAIN_SETS.length]!];
    return {
      id: `demo-sub-${i + 1}`,
      status: "complete",
      startedAt: started.toISOString(),
      durationMs: 18_000 + (i % 20) * 1_100,
      answers: [
        { title: "How do you feel about crypto in 2027?", display: outlook },
        { title: "Which chains do you use most?", display: chains.join(", ") },
      ],
    };
  });
}

export function demoDrillRows(): DemoSubmission[] {
  return buildDemoSubmissions().filter((s) => s.answers[1]!.display.includes("Solana"));
}