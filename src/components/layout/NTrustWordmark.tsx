/** Approved brand wordmark SVG aspect (viewBox width / height). */
const WORDMARK_ASPECT = 923.16 / 257.59;

const WORDMARK_SRC = {
  primary: "/marketing/brand/ntrust-wordmark-primary.svg",
  reversed: "/marketing/brand/ntrust-wordmark-reversed-on-ink.svg",
  mono: "/marketing/brand/ntrust-wordmark-mono-black.svg",
} as const;

type WordmarkVariant = keyof typeof WORDMARK_SRC;

type NTrustWordmarkProps = {
  className?: string;
  /** Slightly softer contrast for footer / secondary placements. */
  mutedN?: boolean;
  /** Visual height in px; defaults to header-sized. */
  height?: number;
  variant?: WordmarkVariant;
};

/** Inline wordmark for buttons and tight lockups (no SVG background rect). */
export function NTrustWordmarkText({
  className,
  /** White type on ink / primary buttons. */
  onInk = false,
}: {
  className?: string;
  onInk?: boolean;
}) {
  const tone = onInk ? "text-white" : "text-tf-ink";
  return (
    <span className={["inline-flex items-baseline gap-0 font-semibold tracking-[-0.02em]", tone, className].filter(Boolean).join(" ")}>
      <span className="font-serif text-[1.05em] font-medium italic leading-none">n</span>
      <span className="font-sans leading-none">Trust</span>
    </span>
  );
}

/** nTrust wordmark from brand kit SVG (serif italic n + sans Trust). */
export function NTrustWordmark({
  className,
  mutedN = false,
  height = 28,
  variant = "primary",
}: NTrustWordmarkProps) {
  const width = Math.round(height * WORDMARK_ASPECT);
  const root = [
    "inline-block shrink-0 align-middle leading-none",
    mutedN ? "opacity-[0.82]" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    // eslint-disable-next-line @next/next/no-img-element -- brand SVG served as static asset
    <img
      src={WORDMARK_SRC[variant]}
      alt="nTrust"
      width={width}
      height={height}
      className={root}
      style={{ height, width: "auto", maxWidth: "100%" }}
      decoding="async"
    />
  );
}