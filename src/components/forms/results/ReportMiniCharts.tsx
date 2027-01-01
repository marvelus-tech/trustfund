"use client";

export function Sparkline({ values, className = "" }: { values: number[]; className?: string }) {
  const w = 120;
  const h = 36;
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const points = values
    .map((v, i) => {
      const x = i * step;
      const y = h - (v / max) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={`h-9 w-[7.5rem] text-tf-accent ${className}`}
      aria-hidden
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="square"
        points={points}
      />
    </svg>
  );
}

export function MiniStackBar({
  complete,
  partial,
}: {
  complete: number;
  partial: number;
}) {
  const total = Math.max(complete + partial, 1);
  const completePct = (complete / total) * 100;
  return (
    <div className="flex h-9 w-full max-w-[7.5rem] flex-col justify-end gap-1" aria-hidden>
      <div className="flex h-3 w-full overflow-hidden bg-tf-subtle">
        <span className="h-full bg-tf-accent" style={{ width: `${completePct}%` }} />
        <span className="h-full report-bar-hatch flex-1" />
      </div>
      <div className="flex gap-1.5 text-[10px] text-tf-muted">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 bg-tf-accent" aria-hidden />
          Complete
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 report-bar-hatch" aria-hidden />
          Partial
        </span>
      </div>
    </div>
  );
}

export function DurationMiniChart({ buckets }: { buckets: [number, number, number] }) {
  const [fast, mid, slow] = buckets;
  const total = Math.max(fast + mid + slow, 1);
  const heights = [fast, mid, slow].map((n) => Math.max(4, (n / total) * 100));
  const labels = ["Under 15s", "15 to 60s", "Over 60s"];
  return (
    <div className="flex h-9 w-full max-w-[7.5rem] items-end justify-between gap-1" aria-hidden>
      {heights.map((pct, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <span className="w-full bg-tf-accent-bar-muted" style={{ height: `${pct}%`, minHeight: 4 }} />
          <span className="sr-only">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}