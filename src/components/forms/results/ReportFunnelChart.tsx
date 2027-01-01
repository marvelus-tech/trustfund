"use client";

import { REPORT_CHIP, REPORT_INSET } from "./report-styles";

type FunnelBlock = {
  blockKey: string;
  title: string;
  views: number;
  completions: number;
  dropOffRate: number;
};

export function ReportFunnelChart({
  blocks,
  blockCompletionTimes,
  formatMs,
}: {
  blocks: FunnelBlock[];
  blockCompletionTimes: Record<string, { medianMs: number | null }>;
  formatMs: (ms: number | null) => string;
}) {
  const maxViews = Math.max(...blocks.map((b) => b.views), 1);

  return (
    <ul className="space-y-5">
      {blocks.map((row) => {
        const trackWidth = row.views > 0 ? Math.max(2, (row.views / maxViews) * 100) : 0;
        const fillWidth = row.views > 0 ? Math.max(2, (row.completions / maxViews) * 100) : 0;
        const dropPct = row.views > 0 ? Math.round(row.dropOffRate * 100) : 0;
        const showDrop = row.views >= 3 && dropPct > 0;
        const median = formatMs(blockCompletionTimes[row.blockKey]?.medianMs ?? null);

        return (
          <li key={row.blockKey} className={`${REPORT_INSET} space-y-2`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-tf-ink">{row.title}</p>
              <p className="font-mono text-xs text-tf-muted">
                <span className="font-semibold text-tf-ink">{row.completions}</span> of {row.views}
              </p>
            </div>
            <span className="relative block h-4 w-full bg-tf-subtle" aria-hidden>
              <span
                className="absolute inset-y-0 left-0 bg-tf-band"
                style={{ width: `${trackWidth}%` }}
              />
              <span
                className="absolute inset-y-0 left-0 bg-tf-accent"
                style={{ width: `${fillWidth}%` }}
              />
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {showDrop ? (
                <span className={`${REPORT_CHIP} bg-tf-pending-soft font-mono text-tf-pending`}>
                  Drop-off {dropPct}%
                </span>
              ) : (
                <span />
              )}
              <span className="text-tf-muted">Median {median}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}