"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";

export function QuestionChartCard({
  question,
  showCountsFirst,
  onBarClick,
  id,
  isFilterQuestion,
}: {
  question: QuestionSummary;
  showCountsFirst: boolean;
  onBarClick: (blockKey: string, optionId: string, label: string, questionTitle: string) => void;
  id?: string;
  isFilterQuestion?: boolean;
}) {
  const topCount = Math.max(...question.bars.map((b) => b.count), 0);

  return (
    <section id={id} className="rounded-xl border border-tf-line bg-tf-surface p-4 sm:p-5">
      <h3 className="text-base font-medium text-tf-ink">{question.title}</h3>
      {isFilterQuestion ? (
        <p className="mt-1 text-xs font-medium text-tf-accent">Active filter is based on this question.</p>
      ) : null}
      <p className="mt-1 text-sm text-tf-muted">
        {question.answeredCount} answered
        {question.kind === "scale" && question.average != null ? (
          <span>
            {", "}average {question.average}
            {question.npsScore != null ? `, NPS ${question.npsScore}` : null}
          </span>
        ) : null}
      </p>
      {question.kind === "choice" && question.multiSelectNote ? (
        <p className="mt-1 text-xs text-tf-muted">{question.multiSelectNote}</p>
      ) : null}

      <ul className="mt-4 space-y-3">
        {question.bars.map((bar) => {
          const width =
            bar.percent > 0 ? Math.max(4, Math.min(100, bar.percent)) : 0;
          const isLeader = bar.count > 0 && bar.count === topCount;
          return (
            <li key={bar.optionId}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-tf-ink">{bar.label}</span>
                <span className="shrink-0 text-right tabular-nums">
                  {showCountsFirst ? (
                    <span className="font-medium text-tf-ink">{bar.count}</span>
                  ) : (
                    <>
                      <span className="font-semibold text-tf-ink">{bar.percent}%</span>
                      <span className="ml-2 text-xs text-tf-muted">{bar.count}</span>
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                disabled={bar.count === 0}
                onClick={() => onBarClick(question.blockKey, bar.optionId, bar.label, question.title)}
                className="group flex w-full items-center rounded-lg text-left focus-tf disabled:cursor-default"
                aria-label={`View responses that chose ${bar.label}`}
              >
                <span className="relative h-8 w-full overflow-hidden rounded-full bg-tf-subtle">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width] ${
                      isLeader ? "bg-tf-accent" : "bg-tf-accent/45 group-hover:bg-tf-accent/60"
                    }`}
                    style={{ width: `${width}%` }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}