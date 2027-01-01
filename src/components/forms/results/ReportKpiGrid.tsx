"use client";

import { DurationMiniChart, MiniStackBar, Sparkline } from "./ReportMiniCharts";
import { REPORT_CARD, REPORT_CHIP } from "./report-styles";

function HeroMetric({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
      <span className="font-serif text-4xl font-medium tabular-nums tracking-tight text-tf-ink sm:text-[2.75rem]">
        {value}
      </span>
      <span className="text-sm text-tf-muted">{unit}</span>
    </div>
  );
}

function KpiCard({
  label,
  hero,
  chip,
  visual,
}: {
  label: string;
  hero: React.ReactNode;
  chip?: React.ReactNode;
  visual: React.ReactNode;
}) {
  return (
    <article className={`${REPORT_CARD} flex flex-col gap-3 p-4 sm:p-5`}>
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-tf-muted">{label}</p>
      {hero}
      {chip}
      <div className="mt-auto pt-1">{visual}</div>
    </article>
  );
}

export function ReportKpiGrid({
  responseCount,
  totalComplete,
  isFiltered,
  completionRate,
  complete,
  partial,
  medianDurationMs,
  sparkline,
  durationBuckets,
}: {
  responseCount: number;
  totalComplete: number;
  isFiltered: boolean;
  completionRate: number;
  complete: number;
  partial: number;
  medianDurationMs: number | null;
  sparkline: number[];
  durationBuckets: [number, number, number];
}) {
  const formatMs = (ms: number | null) => {
    if (ms == null) return "—";
    if (ms < 1000) return `${ms}ms`;
    return `${Math.round(ms / 1000)}s`;
  };

  const excluded = isFiltered && totalComplete > responseCount ? totalComplete - responseCount : 0;
  const responseHero =
    isFiltered && totalComplete > 0 ? (
      <HeroMetric value={String(responseCount)} unit={`of ${totalComplete} complete`} />
    ) : (
      <HeroMetric value={String(responseCount)} unit="complete responses" />
    );

  const pct = Math.round(completionRate * 100);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <KpiCard
        label="Responses"
        hero={responseHero}
        chip={
          excluded > 0 ? (
            <span className={`${REPORT_CHIP} bg-tf-band text-tf-ink-2`}>{excluded} outside filter</span>
          ) : sparkline.some((n) => n > 0) ? (
            <span className={`${REPORT_CHIP} bg-tf-band text-tf-ink-2`}>Last 14 days</span>
          ) : null
        }
        visual={<Sparkline values={sparkline.length ? sparkline : [0]} />}
      />
      <KpiCard
        label="Completion rate"
        hero={<HeroMetric value={`${pct}%`} unit="finished after starting" />}
        chip={
          partial > 0 ? (
            <span className={`${REPORT_CHIP} bg-tf-pending-soft text-tf-pending`}>{partial} partial</span>
          ) : null
        }
        visual={<MiniStackBar complete={complete} partial={partial} />}
      />
      <KpiCard
        label="Median time"
        hero={<HeroMetric value={formatMs(medianDurationMs)} unit="to complete" />}
        chip={
          durationBuckets[0] + durationBuckets[1] + durationBuckets[2] > 0 ? (
            <span className={`${REPORT_CHIP} bg-tf-band text-tf-ink-2`}>Duration mix</span>
          ) : null
        }
        visual={<DurationMiniChart buckets={durationBuckets} />}
      />
    </div>
  );
}