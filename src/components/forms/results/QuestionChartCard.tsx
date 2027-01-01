"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";
import { barFillWidthPercent } from "@/lib/forms/analytics/bar-chart-ui";

import { IconChevronRight } from "./icons";
import { REPORT_CARD } from "./report-styles";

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

function peopleLabel(count: number) {
  return count === 1 ? "1 person" : `${count} people`;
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

  const metaLines: string[] = [];
  if (isFilterQuestion) metaLines.push("Active filter uses this question.");
  if (question.kind === "choice" && question.multiSelectNote) {
    metaLines.push("Respondents could pick more than one option.");
  }
  if (question.kind === "scale" && question.average != null) {
    const scale =
      `Average ${question.average}` + (question.npsScore != null ? `, NPS ${question.npsScore}` : "");
    metaLines.push(scale);
  }

  return (
    <section id={id} className={`${REPORT_CARD} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-tf-ink">{question.title}</h3>
        <span className="font-mono text-xs text-tf-muted">{question.answeredCount} answered</span>
      </div>

      {metaLines.length > 0 ? (
        <div className="mt-2 space-y-0.5">
          {metaLines.map((line) => (
            <p
              key={line}
              className={`text-xs leading-relaxed ${
                line.startsWith("Active filter") ? "font-medium text-tf-accent" : "text-tf-muted"
              }`}
            >
              {line}
            </p>
          ))}
        </div>
      ) : null}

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
                      className="absolute bottom-0 top-0 w-px bg-tf-muted/40"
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
                </span>

                <span className="flex min-w-[4.5rem] flex-col items-end text-right">
                  {showCountsFirst ? (
                    <>
                      <span className="font-serif text-2xl tabular-nums leading-none text-tf-ink">{bar.count}</span>
                      <span className="mt-0.5 font-mono text-xs text-tf-muted">{bar.percent}%</span>
                    </>
                  ) : (
                    <>
                      <span className="font-serif text-2xl tabular-nums leading-none text-tf-ink">{bar.percent}%</span>
                      <span className="mt-0.5 font-mono text-xs text-tf-muted">{peopleLabel(bar.count)}</span>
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