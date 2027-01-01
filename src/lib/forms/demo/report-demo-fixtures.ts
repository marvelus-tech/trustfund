import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import type { KeyFinding } from "@/lib/forms/analytics/findings";

export const DEMO_FORM_TITLE = "Crypto users heading into 2027";
export const DEMO_COMPLETE = 45;
export const DEMO_FILTERED = 32;
export const DEMO_COMPLETION_RATE = 0.82;
export const DEMO_MEDIAN_MS = 26_000;

export const demoFindings: KeyFinding[] = [
  {
    id: "1",
    blockKey: "outlook",
    kind: "top_answer",
    headline: "Most respondents chose Bullish for How do you feel about crypto in 2027.",
    emphasis: "62%",
    detail: "28 of 45 who answered this question.",
  },
  {
    id: "2",
    blockKey: "chains",
    kind: "top_answer",
    headline: "Most respondents chose Solana for Which chains do you use most.",
    emphasis: "71%",
    detail: "32 of 45 who answered this question.",
  },
  {
    id: "3",
    blockKey: "",
    kind: "drop_off",
    headline: "Notable drop-off after Would you join paid user testing.",
    emphasis: "41%",
    detail: "12 people viewed this step.",
  },
];

export const demoQuestions: QuestionSummary[] = [
  {
    kind: "choice",
    blockKey: "chains",
    blockType: "multiple_choice",
    title: "Which chains do you use most?",
    answeredCount: DEMO_COMPLETE,
    totalRespondents: DEMO_FILTERED,
    multiSelectNote: "Respondents could pick more than one option.",
    bars: [
      { optionId: "sol", label: "Solana", count: 32, percent: 71 },
      { optionId: "eth", label: "Ethereum", count: 18, percent: 40 },
      { optionId: "base", label: "Base", count: 9, percent: 20 },
    ],
  },
  {
    kind: "choice",
    blockKey: "outlook",
    blockType: "single_choice",
    title: "How do you feel about crypto in 2027?",
    answeredCount: DEMO_COMPLETE,
    totalRespondents: DEMO_FILTERED,
    bars: [
      { optionId: "bull", label: "Bullish", count: 28, percent: 62 },
      { optionId: "flat", label: "Sideways", count: 10, percent: 22 },
      { optionId: "bear", label: "Bearish", count: 7, percent: 16 },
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