/** Stylized study-flow graphic for the guides hub (no stock tester photography). */
export function FeaturedGuideStudyFlow() {
  const steps = [
    { n: 1, title: "Scope", detail: "Tasks, screener, segment" },
    { n: 2, title: "Record", detail: "Desktop browser + voice" },
    { n: 3, title: "Review", detail: "Friction clips you approve" },
  ];

  return (
    <div
      className="tf-panel-inset flex h-full min-h-[14rem] flex-col justify-center gap-4 p-5 sm:p-6"
      aria-hidden
    >
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-tf-ink-3">Remote study flow</p>
      <ol className="list-none space-y-3">
        {steps.map((step) => (
          <li
            key={step.n}
            className="flex items-start gap-3 border border-tf-line-on-white bg-white p-3"
            style={{ borderRadius: "var(--tf-radius-card)" }}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center bg-tf-accent-soft font-mono text-sm font-medium text-tf-accent-dim"
              style={{ borderRadius: "var(--tf-radius-card)" }}
            >
              {step.n}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-tf-ink">{step.title}</span>
              <span className="block text-sm leading-snug text-tf-ink-2">{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="border-t border-tf-line-on-white pt-3 text-sm leading-snug text-tf-ink-2">
        Vetted Solana users · USDC escrow · You approve before payout
      </p>
    </div>
  );
}