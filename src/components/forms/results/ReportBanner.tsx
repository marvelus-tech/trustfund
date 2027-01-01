"use client";

import { REPORT_CARD } from "./report-styles";

function formatDateRange(earliest: string | null, latest: string | null) {
  if (!earliest && !latest) return "No responses yet";
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso));
  if (earliest && latest && earliest !== latest) return `${fmt(earliest)} to ${fmt(latest)}`;
  const one = earliest ?? latest!;
  return fmt(one);
}

export function ReportBanner({
  title,
  dateRange,
  responseCount,
  totalComplete,
  isFiltered,
  live,
}: {
  title: string;
  dateRange: { earliest: string | null; latest: string | null };
  responseCount: number;
  totalComplete: number;
  isFiltered: boolean;
  live: boolean;
}) {
  const rangeLabel = formatDateRange(dateRange.earliest, dateRange.latest);
  const countLabel = isFiltered && totalComplete > 0 ? `${responseCount} of ${totalComplete} responses` : `${responseCount} responses`;

  return (
    <header className={`report-halftone overflow-hidden ${REPORT_CARD} border-tf-accent/15 p-0`}>
      <div className="relative px-5 py-6 sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/70 via-white/40 to-transparent" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-tf-muted">Form results</p>
            <h1 className="text-2xl font-semibold tracking-tight text-tf-ink sm:text-3xl">{title}</h1>
            <p className="text-sm text-tf-muted">
              {rangeLabel}, {countLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                live
                  ? "border-tf-success/35 bg-tf-escrow-soft text-tf-escrow"
                  : "border-tf-line-on-white bg-tf-surface text-tf-muted"
              }`}
            >
              {live ? "Live" : "Closed"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}