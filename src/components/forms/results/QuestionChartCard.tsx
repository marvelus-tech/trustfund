"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";

import { IconChevronRight } from "./icons";
import { REPORT_CARD } from "./report-styles";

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
    <section id={id} className={`${REPORT_CARD} p-4 sm:p-5`}>
      <h3 className="text-base font-semibold text-tf-ink">{question.title}</h3>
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

      <ul className="mt-5 space-y-4">
        {question.bars.map((bar) => {
          const width = bar.percent > 0 ? Math.max(2, Math.min(100, bar.percent)) : 0;
          const isLeader = bar.count > 0 && bar.count === topCount;
          const interactive = bar.count > 0;

          return (
            <li key={bar.optionId}>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => onBarClick(question.blockKey, bar.optionId, bar.label, question.title)}
                className="group w-full text-left focus-tf disabled:cursor-default"
                aria-label={interactive ? `View responses that chose ${bar.label}` : bar.label}
              >
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="min-w-0 flex-1 text-sm font-normal text-tf-ink">{bar.label}</span>
                  <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                    {showCountsFirst ? (
                      <span className="text-xl font-semibold text-tf-ink">{bar.count}</span>
                    ) : (
                      <>
                        <span className="text-xl font-semibold text-tf-ink">{bar.percent}%</span>
                        <span className="text-sm font-normal text-tf-muted">{bar.count}</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="relative h-2.5 min-w-0 flex-1 bg-tf-subtle">
                    {width > 0 ? (
                      <span
                        className={`absolute inset-y-0 left-0 transition-colors ${
                          isLeader
                            ? "bg-tf-accent group-disabled:bg-tf-accent"
                            : "bg-tf-accent/22 group-hover:bg-tf-accent/35 group-disabled:bg-tf-accent/22"
                        }`}
                        style={{ width: `${width}%` }}
                      />
                    ) : null}
                  </span>
                  {interactive ? (
                    <span className="hidden shrink-0 items-center gap-0.5 text-xs font-medium text-tf-accent opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline-flex">
                      View responses
                      <IconChevronRight className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}