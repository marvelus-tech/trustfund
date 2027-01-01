import Link from "next/link";

import { QuestionChartCard } from "@/components/forms/results/QuestionChartCard";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import type { KeyFinding } from "@/lib/forms/analytics/findings";

const findings: KeyFinding[] = [
  {
    id: "1",
    blockKey: "outlook",
    kind: "top_answer",
    text: 'Bullish was the most common answer to "How do you feel about crypto in 2027?" (62%).',
  },
  {
    id: "2",
    blockKey: "chains",
    kind: "top_answer",
    text: 'Solana was the most common answer to "Which chains do you use most?" (71%).',
  },
  {
    id: "3",
    blockKey: "",
    kind: "drop_off",
    text: '41% drop-off after "Would you join paid user testing?" (12 views).',
  },
];

const questions: QuestionSummary[] = [
  {
    kind: "choice",
    blockKey: "chains",
    blockType: "multiple_choice",
    title: "Which chains do you use most?",
    answeredCount: 45,
    totalRespondents: 45,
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
    answeredCount: 45,
    totalRespondents: 45,
    bars: [
      { optionId: "bull", label: "Bullish", count: 28, percent: 62 },
      { optionId: "flat", label: "Sideways", count: 10, percent: 22 },
      { optionId: "bear", label: "Bearish", count: 7, percent: 16 },
    ],
  },
];

/** Static layout reference for docs and visual QA (no auth). */
export default function FormResultsReportDemoPage() {
  return (
    <RoutePageShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="mb-4 text-sm text-tf-muted">
          Demo layout for owner results reporting.{" "}
          <Link href="/forms" className="text-tf-accent hover:underline">
            Open your forms
          </Link>
        </p>
        <header className="mb-6">
          <h1 className="text-2xl font-medium text-tf-text">Crypto users heading into 2027</h1>
        </header>
        <div className="mb-6 flex gap-2">
          <span className="rounded-lg bg-tf-accent px-3 py-2 text-sm font-medium text-white">Summary</span>
          <span className="rounded-lg px-3 py-2 text-sm text-tf-ink">Responses</span>
          <span className="rounded-lg px-3 py-2 text-sm text-tf-ink">Funnel</span>
        </div>
        <div className="mb-4 rounded-lg border border-tf-accent/30 bg-tf-accent-soft px-3 py-2 text-sm">
          Filter active · 32 complete responses match (Solana)
        </div>
        <section className="mb-8">
          <h2 className="mb-3 text-base font-medium text-tf-ink">Key findings</h2>
          <ul className="space-y-2">
            {findings.map((f) => (
              <li key={f.id} className="rounded-lg border border-tf-line bg-tf-paper px-4 py-3 text-sm text-tf-ink">
                {f.text}
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionChartCard
              key={q.blockKey}
              question={q}
              showCountsFirst={false}
              onBarClick={() => {}}
            />
          ))}
        </div>
      </div>
    </RoutePageShell>
  );
}