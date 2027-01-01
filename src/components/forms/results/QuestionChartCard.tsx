"use client";

import type { QuestionSummary } from "@/lib/forms/analytics/aggregate";

export function QuestionChartCard({
  question,
  showCountsFirst,
  onBarClick,
  id,
}: {
  question: QuestionSummary;
  showCountsFirst: boolean;
  onBarClick: (blockKey: string, optionId: string, label: string) => void;
  id?: string;
}) {
  const maxCount = Math.max(...question.bars.map((b) => b.count), 1);
  const topCount = Math.max(...question.bars.map((b) => b.count));

  return (
    <section id={id} className="rounded-xl border border-tf-line bg-tf-surface p-4 sm:p-5">
      <h3 className="text-base font-medium text-tf-ink">{question.title}</h3>
      <p className="mt-1 text-sm text-tf-muted">
        {question.answeredCount} answered
        {question.kind === "scale" && question.average != null ? (
          <span>
            {" "}
            · Average {question.average}
            {question.npsScore != null ? ` · NPS ${question.npsScore}` : null}
          </span>
        ) : null}
      </p>
      {question.kind === "choice" && question.multiSelectNote ? (
        <p className="mt-1 text-xs text-tf-muted">{question.multiSelectNote}</p>
      ) : null}

      <ul className="mt-4 space-y-3">
        {question.bars.map((bar) => {
          const width = bar.count ? Math.max(6, Math.round((bar.count / maxCount) * 100)) : 0;
          const isLeader = bar.count > 0 && bar.count === topCount;
          return (
            <li key={bar.optionId}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <span className="text-tf-ink">{bar.label}</span>
                <span className="shrink-0 font-mono text-xs text-tf-muted">
                  {showCountsFirst ? `${bar.count}` : `${bar.percent}%`}
                  <span className="text-tf-muted"> · {bar.count}</span>
                </span>
              </div>
              <button
                type="button"
                disabled={bar.count === 0}
                onClick={() => onBarClick(question.blockKey, bar.optionId, bar.label)}
                className="group flex w-full items-center rounded-lg text-left focus-tf disabled:cursor-default"
                aria-label={`View responses that chose ${bar.label}`}
              >
                <span className="relative h-8 w-full overflow-hidden rounded-full bg-tf-subtle">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width] ${
                      isLeader ? "bg-tf-accent" : "bg-tf-accent/40 group-hover:bg-tf-accent/55"
                    } ${bar.count ? "group-hover:brightness-95" : ""}`}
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