"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import { barFillWidthPercent } from "@/lib/forms/analytics/bar-chart-ui";

import { IconChevronRight } from "./icons";
import { REPORT_CARD, REPORT_INSET } from "./report-styles";

function LegendSwatches() {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-tf-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 bg-tf-accent" aria-hidden />
        Top answer
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 report-bar-hatch" aria-hidden />
        Other answers
      </span>
    </div>
  );
}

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
  const equalShare =
    question.kind === "choice" && question.bars.length > 0 ? 100 / question.bars.length : null;

  return (
    <section id={id} className={`${REPORT_CARD} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-tf-ink">{question.title}</h3>
        <span className="font-mono text-xs text-tf-muted">{question.answeredCount} answered</span>
      </div>

      <div className={`${REPORT_INSET} mt-4 space-y-1`}>
        {isFilterQuestion ? (
          <p className="text-xs font-medium text-tf-accent">Active filter uses this question.</p>
        ) : null}
        {question.kind === "choice" && question.multiSelectNote ? (
          <p className="text-xs text-tf-muted">Respondents could pick more than one option.</p>
        ) : null}
        {question.kind === "scale" && question.average != null ? (
          <p className="text-xs text-tf-muted">
            Average {question.average}
            {question.npsScore != null ? `, NPS ${question.npsScore}` : null}
          </p>
        ) : null}
      </div>

      <ul className="mt-5 space-y-3">
        {question.bars.map((bar) => {
          const width = barFillWidthPercent(bar.percent);
          const isLeader = bar.count > 0 && bar.count === topCount;
          const interactive = bar.count > 0;

          return (
            <li key={bar.optionId} className="group">
              <button
                type="button"
                disabled={!interactive}
                onClick={() => onBarClick(question.blockKey, bar.optionId, bar.label, question.title)}
                className="grid w-full grid-cols-[minmax(4.5rem,6.5rem)_minmax(0,1fr)_auto] items-center gap-3 text-left focus-tf disabled:cursor-default sm:gap-4"
                aria-label={interactive ? `View responses that chose ${bar.label}` : bar.label}
              >
                <span className="text-sm text-tf-ink-2">{bar.label}</span>

                <span className="relative h-4 w-full bg-tf-subtle" aria-hidden>
                  {equalShare != null ? (
                    <span
                      className="absolute bottom-0 top-0 w-px bg-tf-ink-3/50"
                      style={{ left: `${equalShare}%` }}
                    />
                  ) : null}
                  {width > 0 ? (
                    <span
                      className={`absolute inset-y-0 left-0 ${isLeader ? "bg-tf-accent" : "report-bar-hatch"}`}
                      style={{ width: `${width}%` }}
                      data-testid="bar-fill"
                      data-percent={bar.percent}
                    />
                  ) : null}
                  {width > 12 && bar.count > 0 ? (
                    <span
                      className="absolute top-1/2 z-[1] -translate-y-1/2 bg-tf-ink px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-white"
                      style={{ left: `max(0px, calc(${width}% - 1.75rem))` }}
                    >
                      {showCountsFirst ? bar.count : `${bar.percent}%`}
                    </span>
                  ) : null}
                </span>

                <span className="flex shrink-0 items-baseline gap-1.5 text-right">
                  {!showCountsFirst ? (
                    <>
                      <span className="font-serif text-2xl tabular-nums text-tf-ink">{bar.percent}</span>
                      <span className="font-mono text-xs text-tf-muted">%</span>
                      <span className="font-mono text-xs text-tf-muted">{bar.count}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-serif text-2xl tabular-nums text-tf-ink">{bar.count}</span>
                      <span className="font-mono text-xs text-tf-muted">count</span>
                    </>
                  )}
                </span>
              </button>
              {interactive ? (
                <p className="mt-0.5 hidden text-xs font-medium text-tf-accent opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 sm:block sm:pl-[calc(6.5rem+1rem)]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    View responses
                    <IconChevronRight className="h-3.5 w-3.5" />
                  </span>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <footer className="mt-4 border-t border-tf-line-on-white pt-3">
        <LegendSwatches />
      </footer>
    </section>
  );
}