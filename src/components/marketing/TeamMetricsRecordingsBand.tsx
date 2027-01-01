import Image from "next/image";

type TeamMetricsRecordingsBandProps = {
  eyebrow: string;
  headline: string;
};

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
            <div className="rounded-xl border border-tf-border bg-white/90 px-4 py-3 shadow-[var(--tf-shadow-1)] backdrop-blur-sm">
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.06em] text-tf-muted">
                Funnel view (example)
              </p>
              <p className="mt-1 text-sm font-medium text-tf-text">Wallet confirm</p>
              <ExampleFunnelBars />
              <p className="mt-2 text-xs text-tf-muted">Where sessions end without finishing a task</p>
            </div>
            <div className="rounded-xl border border-tf-border bg-white/90 px-4 py-3 shadow-[var(--tf-shadow-1)] backdrop-blur-sm">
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
            priority={false}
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

function ExampleFunnelBars() {
  const bars = [100, 78, 52, 34];
  return (
    <ul className="mt-3 flex items-end gap-1.5" aria-hidden>
      {bars.map((h, i) => (
        <li
          key={i}
          className="w-7 rounded-sm bg-tf-accent-soft"
          style={{ height: `${h * 0.28}px` }}
        />
      ))}
    </ul>
  );
}