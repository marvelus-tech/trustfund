import Image from "next/image";

type TeamMetricsRecordingsBandProps = {
  eyebrow: string;
  headline: string;
};

const CHIP_SURFACE =
  "rounded-xl border border-tf-border-strong bg-white px-4 py-3 shadow-[var(--tf-shadow-2)]";

/** Wide metrics + recordings band for /brand (illustrative UI chips, not customer results). */
export function TeamMetricsRecordingsBand({ eyebrow, headline }: TeamMetricsRecordingsBandProps) {
  return (
    <section
      aria-labelledby="pain-heading"
      className="overflow-hidden rounded-2xl border border-tf-border bg-tf-subtle"
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-stretch">
        <div className="relative flex flex-col justify-center px-6 py-10 sm:px-8 sm:py-12 lg:py-14">
          <p className="tf-section-label">{eyebrow}</p>
          <h2
            id="pain-heading"
            className="mt-3 max-w-xl text-pretty text-2xl font-medium leading-snug tracking-tight text-tf-text sm:text-3xl lg:text-[2rem]"
          >
            {headline}
          </h2>

          <div className="mt-8 flex flex-col gap-3 sm:max-w-md">
            <div className={CHIP_SURFACE}>
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.06em] text-tf-muted">
                Funnel view
              </p>
              <p className="mt-1 text-sm font-medium text-tf-text">Wallet confirm</p>
              <FunnelStepBars />
              <p className="mt-2 text-xs text-tf-muted">Where sessions end without finishing a task</p>
            </div>
            <div className={CHIP_SURFACE}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-tf-text">Session replay</p>
                <span className="font-mono text-[0.65rem] font-medium uppercase tracking-wide text-tf-danger">
                  Rec
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="font-mono text-xs tabular-nums text-tf-muted">00:42</span>
                <div className="h-1.5 flex-1 rounded-full bg-tf-border">
                  <div className="relative h-full w-[38%] rounded-full bg-tf-accent">
                    <span
                      className="absolute -top-0.5 right-0 h-2.5 w-0.5 rounded-full bg-tf-text"
                      aria-hidden
                    />
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-tf-muted">Pinned moment: hear what happened at the drop-off step</p>
            </div>
          </div>
        </div>

        <div className="relative min-h-[220px] lg:min-h-[360px]">
          <Image
            src="/marketing/brand/metrics-recordings.jpg"
            alt="Analyst reviewing charts beside a screen showing a recorded usability session"
            fill
            sizes="(max-width: 1024px) 100vw, 52vw"
            className="object-cover object-right"
            priority
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tf-subtle via-tf-subtle/40 to-transparent lg:via-transparent"
            aria-hidden
          />
        </div>
      </div>
    </section>
  );
}

const FUNNEL_STEPS = [
  { label: "Start", heightPx: 28, variant: "solid" as const },
  { label: "Task 2", heightPx: 22, variant: "hatched" as const },
  { label: "Task 3", heightPx: 16, variant: "hatched" as const },
  { label: "Drop-off", heightPx: 12, variant: "dropoff" as const },
];

function FunnelStepBars() {
  return (
    <ul className="mt-3 flex items-end gap-2" aria-hidden>
      {FUNNEL_STEPS.map((step) => (
        <li key={step.label} className="flex flex-col items-center gap-1">
          <div
            className={`w-8 ${step.variant === "solid" ? "bg-tf-accent" : ""} ${
              step.variant === "dropoff" ? "ring-2 ring-tf-danger ring-offset-1" : ""
            }`}
            style={{
              height: step.heightPx,
              ...(step.variant === "hatched"
                ? {
                    background:
                      "repeating-linear-gradient(-45deg, var(--tf-accent-soft), var(--tf-accent-soft) 3px, #d4e4f7 3px, #d4e4f7 6px)",
                  }
                : step.variant === "dropoff"
                  ? {
                      background:
                        "repeating-linear-gradient(-45deg, #e8eef5, #e8eef5 3px, #cfd9e6 3px, #cfd9e6 6px)",
                    }
                  : {}),
            }}
          />
          {step.variant === "dropoff" ? (
            <span className="text-[0.6rem] font-medium uppercase tracking-wide text-tf-danger">
              Drop-off
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}