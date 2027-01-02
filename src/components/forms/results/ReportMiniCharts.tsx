"use client";

export function Sparkline({ values, className = "" }: { values: number[]; className?: string }) {
  const w = 140;
  const h = 44;
  const pad = 4;
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0;
  const coords = values.map((v, i) => {
    const x = pad + i * step;
    const y = h - pad - (v / max) * (h - pad * 2);
    return { x, y, v };
  });
  const line = coords.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${pad},${h - pad} ${line} ${coords[coords.length - 1]!.x},${h - pad}`;
  const last = coords[coords.length - 1]!;

  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-11 w-[8.75rem] shrink-0 text-tf-accent" aria-hidden>
        <polygon points={area} fill="currentColor" fillOpacity="0.14" stroke="none" />
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="square"
          points={line}
        />
        <circle cx={last.x} cy={last.y} r="2.5" fill="currentColor" />
      </svg>
      <span className="pb-0.5 font-mono text-[10px] tabular-nums text-tf-muted">
        {last.v} latest
      </span>
    </div>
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
  const partialPct = 100 - completePct;
  return (
    <div className="w-full max-w-[9.5rem]" aria-hidden>
      <div className="flex h-4 w-full overflow-hidden bg-tf-subtle">
        <span className="h-full bg-tf-accent" style={{ width: `${completePct}%` }} title="Complete" />
        <span className="h-full report-bar-hatch" style={{ width: `${partialPct}%` }} title="Partial" />
      </div>
      <div className="mt-1.5 flex justify-between gap-1 text-[10px] leading-tight text-tf-muted">
        <span>
          <span className="font-mono tabular-nums text-tf-ink-2">{complete}</span> complete
        </span>
        <span>
          <span className="font-mono tabular-nums text-tf-ink-2">{partial}</span> partial
        </span>
      </div>
    </div>
  );
}

const DURATION_LABELS = ["Under 15s", "15 to 60s", "Over 60s"] as const;

export function DurationMiniChart({ buckets }: { buckets: [number, number, number] }) {
  const total = Math.max(buckets[0] + buckets[1] + buckets[2], 1);
  const max = Math.max(...buckets, 1);
  const barH = 40;

  return (
    <div className="w-full max-w-[9.5rem]" aria-hidden>
      <div className="flex h-[2.5rem] items-end justify-between gap-1.5">
        {buckets.map((n, i) => {
          const h = Math.max(6, (n / max) * barH);
          return (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="font-mono text-[9px] tabular-nums text-tf-muted">{n}</span>
              <span className="w-full bg-tf-accent-bar-muted" style={{ height: h }} />
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between gap-0.5 text-[8px] leading-tight text-tf-muted">
        {DURATION_LABELS.map((label) => (
          <span key={label} className="max-w-[2.5rem] text-center">
            {label}
          </span>
        ))}
      </div>
      <p className="sr-only">{total} responses in duration buckets</p>
    </div>
  );
}