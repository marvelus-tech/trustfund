type NTrustWordmarkProps = {
  className?: string;
  /** Slightly muted `n` for footer / secondary placements. */
  mutedN?: boolean;
};

/** Typographic wordmark: restrained Geist Mono `n` + Instrument Sans `Trust`. */
export function NTrustWordmark({ className, mutedN = false }: NTrustWordmarkProps) {
  const root = ["inline-flex items-baseline tracking-tight", className].filter(Boolean).join(" ");
  const nClass = mutedN
    ? "font-mono text-[0.9em] font-normal text-tf-ink-3"
    : "font-mono text-[0.9em] font-normal text-tf-ink-2";

  return (
    <span className={root}>
      <span className={nClass}>n</span>
      <span>Trust</span>
    </span>
  );
}