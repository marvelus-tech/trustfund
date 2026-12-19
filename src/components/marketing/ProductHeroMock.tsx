type ProductHeroMockProps = {
  variant?: "default" | "onDark";
};

/** Stripe-style product mock: study card, vault rail, wallet status. */
export function ProductHeroMock({ variant = "default" }: ProductHeroMockProps) {
  const shell =
    variant === "onDark"
      ? "rounded-2xl border border-white/12 bg-white/[0.06] p-1 backdrop-blur-md"
      : "rounded-2xl border border-tf-border bg-tf-surface p-1";
  const chrome =
    variant === "onDark"
      ? "rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
      : "rounded-xl border border-tf-border bg-tf-subtle px-4 py-3";
  const shadowStyle =
    variant === "onDark"
      ? { boxShadow: "0 24px 64px rgba(0, 0, 0, 0.45)" }
      : { boxShadow: "var(--tf-shadow-elevated)" };

  return (
    <div
      className="relative w-full max-w-lg justify-self-end"
      aria-hidden
    >
      <div className={shell} style={shadowStyle}>
        <div className={chrome}>
          <MockChrome onDark={variant === "onDark"} />
          <MockHeader onDark={variant === "onDark"} />
        </div>
        <div className="space-y-3 p-4">
          <StudyCard onDark={variant === "onDark"} />
          <VaultRail onDark={variant === "onDark"} />
          <WalletRow onDark={variant === "onDark"} />
        </div>
      </div>
    </div>
  );
}

function MockChrome({ onDark }: { onDark?: boolean }) {
  return (
    <div
      className={`mb-3 flex items-center gap-2 border-b pb-3 ${onDark ? "border-white/10" : "border-tf-border"}`}
    >
      <span className="h-2.5 w-2.5 rounded-full bg-tf-danger/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-tf-warning/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-tf-success/80" />
      <span
        className={`ml-auto font-mono text-[10px] ${onDark ? "text-white/40" : "text-tf-tertiary"}`}
      >
        app.trustfund
      </span>
    </div>
  );
}

function MockHeader({ onDark }: { onDark?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className={`text-xs font-medium ${onDark ? "text-white/90" : "text-tf-text"}`}>
        Post study
      </p>
      <span className="rounded-full border border-tf-badge/30 bg-tf-badge/10 px-2 py-0.5 text-[10px] font-medium text-tf-badge">
        Solana
      </span>
    </div>
  );
}

function StudyCard({ onDark }: { onDark?: boolean }) {
  const card = onDark
    ? "rounded-xl border border-white/10 bg-white/[0.05] p-4"
    : "rounded-xl border border-tf-border bg-tf-surface p-4";
  const label = onDark ? "text-[10px] font-medium uppercase tracking-[0.14em] text-white/45" : "tf-section-label";
  const text = onDark ? "text-white/90" : "text-tf-text";
  const tertiary = onDark ? "text-white/40" : "text-tf-tertiary";
  return (
    <div className={card}>
      <p className={label}>Open study</p>
      <h3 className={`mt-2 text-base font-medium ${text}`}>Wallet onboarding flow</h3>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className={`text-[10px] uppercase tracking-wide ${tertiary}`}>Slots</dt>
          <dd className={`font-mono text-sm font-medium ${text}`}>8</dd>
        </div>
        <div>
          <dt className={`text-[10px] uppercase tracking-wide ${tertiary}`}>Payout</dt>
          <dd className="font-mono text-sm font-medium text-tf-success">$45</dd>
        </div>
        <div>
          <dt className={`text-[10px] uppercase tracking-wide ${tertiary}`}>Time</dt>
          <dd className={`font-mono text-sm font-medium ${text}`}>20m</dd>
        </div>
      </dl>
    </div>
  );
}

function VaultRail({ onDark }: { onDark?: boolean }) {
  const box = onDark
    ? "rounded-xl border border-[#2775ca]/35 bg-[#2775ca]/12 p-4"
    : "rounded-xl border border-tf-accent/25 bg-tf-accent/5 p-4";
  const muted = onDark ? "text-white/55" : "text-tf-muted";
  const text = onDark ? "text-white/90" : "text-tf-text";
  return (
    <div className={box}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-tf-accent">Study vault</p>
          <p className={`mt-1 font-mono text-xs ${muted}`}>7xKp…4Vm9 · PDA</p>
        </div>
        <p className={`text-right font-mono text-lg font-medium ${text}`}>
          360<span className={`text-sm ${muted}`}> USDC</span>
        </p>
      </div>
      <div
        className={`mt-3 h-1.5 overflow-hidden rounded-full ${onDark ? "bg-white/15" : "bg-tf-border"}`}
      >
        <div
          className="landing-vault-cell h-full w-[68%] rounded-full bg-tf-accent"
          aria-hidden
        />
      </div>
      <p className={`mt-2 text-[11px] ${muted}`}>Funded from brand wallet · explorer-verifiable</p>
    </div>
  );
}

function WalletRow({ onDark }: { onDark?: boolean }) {
  const row = onDark
    ? "flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.06] px-4 py-3"
    : "flex items-center justify-between gap-3 rounded-xl border border-tf-border-strong bg-tf-grouped px-4 py-3";
  const text = onDark ? "text-white/90" : "text-tf-text";
  const tertiary = onDark ? "text-white/40" : "text-tf-tertiary";
  return (
    <div className={row}>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-tf-accent text-xs font-semibold text-white">
          Φ
        </span>
        <div>
          <p className={`text-xs font-medium ${text}`}>Phantom connected</p>
          <p className={`font-mono text-[10px] ${tertiary}`}>8k2…9Fq1</p>
        </div>
      </div>
      <span className="rounded-lg bg-tf-accent px-3 py-1.5 text-xs font-medium text-white">
        Record
      </span>
    </div>
  );
}