"use client";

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
    <ul className="space-y-6">
      {blocks.map((row) => {
        const width = row.views > 0 ? Math.max(2, (row.views / maxViews) * 100) : 0;
        const dropPct = row.views > 0 ? Math.round(row.dropOffRate * 100) : 0;
        const showDrop = row.views >= 3 && dropPct > 0;
        const median = formatMs(blockCompletionTimes[row.blockKey]?.medianMs ?? null);

        return (
          <li key={row.blockKey}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-tf-ink">{row.title}</p>
              <p className="text-sm tabular-nums text-tf-muted">
                <span className="font-semibold text-tf-ink">{row.completions}</span>
                <span className="font-normal"> of {row.views} completed</span>
              </p>
            </div>
            <div
              className="relative h-3 w-full border-b border-tf-line-on-white bg-tf-subtle"
              aria-hidden
            >
              <span
                className="absolute bottom-0 left-0 top-0 bg-tf-accent"
                style={{ width: `${width}%` }}
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              {showDrop ? (
                <span className="font-medium tabular-nums text-tf-ink-2">Drop-off {dropPct}%</span>
              ) : (
                <span className="text-tf-muted"> </span>
              )}
              <span className="text-tf-muted">Median time {median}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}