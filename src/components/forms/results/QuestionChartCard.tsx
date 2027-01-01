"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import { barFillWidthPercent } from "@/lib/forms/analytics/bar-chart-ui";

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
            {", average "}
            {question.average}
            {question.npsScore != null ? `, NPS ${question.npsScore}` : null}
          </span>
        ) : (
          ""
        )}
        {question.kind === "choice" && question.multiSelectNote ? (
          <span>
            {". Respondents "}
            {"could pick more than one option."}
          </span>
        ) : (
          "."
        )}
      </p>

      <ul className="mt-4 space-y-3">
        {question.bars.map((bar) => {
          const width = barFillWidthPercent(bar.percent);
          const isLeader = bar.count > 0 && bar.count === topCount;
          const interactive = bar.count > 0;

          return (
            <li key={bar.optionId}>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => onBarClick(question.blockKey, bar.optionId, bar.label, question.title)}
                className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 text-left focus-tf disabled:cursor-default sm:grid-cols-[minmax(5rem,7.5rem)_minmax(0,1fr)_auto] sm:gap-x-4 sm:gap-y-0"
                aria-label={interactive ? `View responses that chose ${bar.label}` : bar.label}
              >
                <span className="col-start-1 row-start-1 text-sm font-normal text-tf-ink sm:pr-1">{bar.label}</span>

                <span className="col-start-2 row-start-1 flex shrink-0 items-baseline gap-2 tabular-nums sm:col-start-3 sm:row-start-1">
                  {showCountsFirst ? (
                    <span className="text-lg font-semibold text-tf-ink sm:text-xl">{bar.count}</span>
                  ) : (
                    <>
                      <span className="text-lg font-semibold text-tf-ink sm:text-xl">{bar.percent}%</span>
                      <span className="text-sm font-normal text-tf-muted">{bar.count}</span>
                    </>
                  )}
                </span>

                <div className="col-span-2 row-start-2 flex min-w-0 items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <span className="relative h-3.5 min-w-0 flex-1 bg-tf-subtle" aria-hidden>
                    {width > 0 ? (
                      <span
                        className={`absolute inset-y-0 left-0 ${
                          isLeader
                            ? "bg-tf-accent"
                            : interactive
                              ? "bg-tf-accent-bar-muted group-hover:bg-tf-accent-bar-hover"
                              : "bg-transparent"
                        }`}
                        style={{ width: `${width}%` }}
                        data-testid="bar-fill"
                        data-percent={bar.percent}
                      />
                    ) : null}
                  </span>
                  {interactive ? (
                    <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-tf-accent opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 lg:inline-flex">
                      <span>View responses</span>
                      <IconChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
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