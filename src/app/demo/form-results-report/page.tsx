"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { IconXMark } from "@/components/forms/results/icons";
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

/** Static layout reference for docs and visual QA (no auth). ?view=drawer | responses */
export default function FormResultsReportDemoPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-tf-muted">Loading demo…</p>}>
      <DemoInner />
    </Suspense>
  );
}

function DemoInner() {
  const params = useSearchParams();
  const view = params.get("view") ?? "summary";
  const tab = view === "responses" ? "responses" : "summary";
  const showDrawer = view === "drawer";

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
          <span
            className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === "summary" ? "bg-tf-accent text-white" : "text-tf-ink"}`}
          >
            Summary
          </span>
          <span
            className={`rounded-lg px-3 py-2 text-sm font-medium ${tab === "responses" ? "bg-tf-accent text-white" : "text-tf-ink"}`}
          >
            Responses
          </span>
          <span className="rounded-lg px-3 py-2 text-sm text-tf-ink">Funnel</span>
        </div>
        {tab === "summary" ? (
        <div className="mb-4 rounded-lg border border-tf-accent/30 bg-tf-accent-soft px-3 py-2 text-sm">
          Filter active · 32 complete responses match (Solana)
        </div>
        ) : null}
        {tab === "responses" ? (
          <div className="mb-8 overflow-x-auto rounded-xl border border-tf-line">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-tf-line bg-tf-subtle text-tf-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Started</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Duration</th>
                  <th className="px-3 py-2 font-medium">Preview</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-tf-line">
                  <td className="px-3 py-2">Jan 1, 2027, 10:42 AM</td>
                  <td className="px-3 py-2">complete</td>
                  <td className="px-3 py-2 font-mono text-xs">22s</td>
                  <td className="px-3 py-2 text-tf-accent">Bullish · Solana, Ethereum</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">Jan 1, 2027, 9:18 AM</td>
                  <td className="px-3 py-2">complete</td>
                  <td className="px-3 py-2 font-mono text-xs">31s</td>
                  <td className="px-3 py-2 text-tf-accent">Sideways · Solana</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}
        {tab === "summary" ? (
          <>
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
          </>
        ) : null}
      </div>
      {showDrawer ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/30 p-0 sm:p-4">
          <aside className="relative flex h-full w-full max-w-md flex-col border-l border-tf-line bg-tf-surface shadow-xl sm:max-h-[100dvh] sm:rounded-l-xl">
            <header className="flex items-start justify-between gap-2 border-b border-tf-line px-4 py-3">
              <div>
                <h2 className="text-base font-medium text-tf-ink">Solana</h2>
                <p className="text-xs text-tf-muted">32 responses</p>
              </div>
              <span className="rounded-lg p-2 text-tf-muted">
                <IconXMark />
              </span>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              <ul className="space-y-2 text-sm">
                <li className="rounded-lg border border-tf-line px-3 py-2">
                  <span className="block text-tf-ink">Jan 1, 2027, 10:42 AM</span>
                  <span className="text-xs text-tf-muted">complete</span>
                </li>
                <li className="rounded-lg border border-tf-line px-3 py-2">
                  <span className="block text-tf-ink">Jan 1, 2027, 9:18 AM</span>
                  <span className="text-xs text-tf-muted">complete</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      ) : null}
    </RoutePageShell>
  );
}