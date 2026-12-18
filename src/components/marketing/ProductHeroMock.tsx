/** Stripe-style product mock: study card, vault rail, wallet status. */
export function ProductHeroMock() {
  return (
    <div
      className="landing-reveal relative w-full max-w-lg justify-self-end"
      aria-hidden
    >
      <div
        className="rounded-2xl border border-tf-border bg-tf-surface p-1"
        style={{ boxShadow: "var(--tf-shadow-elevated)" }}
      >
        <div className="rounded-xl border border-tf-border bg-tf-subtle px-4 py-3">
          <MockChrome />
          <MockHeader />
        </div>
        <div className="space-y-3 p-4">
          <StudyCard />
          <VaultRail />
          <WalletRow />
        </div>
      </div>
    </div>
  );
}

function MockChrome() {
  return (
    <div className="mb-3 flex items-center gap-2 border-b border-tf-border pb-3">
      <span className="h-2.5 w-2.5 rounded-full bg-tf-danger/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-tf-warning/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-tf-success/80" />
      <span className="ml-auto font-mono text-[10px] text-tf-tertiary">app.trustfund</span>
    </div>
  );
}

function MockHeader() {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-medium text-tf-text">Post study</p>
      <span className="rounded-full border border-tf-badge/30 bg-tf-badge/10 px-2 py-0.5 text-[10px] font-medium text-tf-badge">
        Solana
      </span>
    </div>
  );
}

function StudyCard() {
  return (
    <div className="rounded-xl border border-tf-border bg-tf-surface p-4">
      <p className="tf-section-label">Open study</p>
      <h3 className="mt-2 text-base font-medium text-tf-text">Wallet onboarding flow</h3>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-tf-tertiary">Slots</dt>
          <dd className="font-mono text-sm font-medium text-tf-text">8</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-tf-tertiary">Payout</dt>
          <dd className="font-mono text-sm font-medium text-tf-success">$45</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-tf-tertiary">Time</dt>
          <dd className="font-mono text-sm font-medium text-tf-text">20m</dd>
        </div>
      </dl>
    </div>
  );
}

function VaultRail() {
  return (
    <div className="rounded-xl border border-tf-accent/25 bg-tf-accent/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-tf-accent">Study vault</p>
          <p className="mt-1 font-mono text-xs text-tf-muted">7xKp…4Vm9 · PDA</p>
        </div>
        <p className="text-right font-mono text-lg font-medium text-tf-text">
          360<span className="text-sm text-tf-muted"> USDC</span>
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-tf-border">
        <div
          className="landing-vault-cell h-full w-[68%] rounded-full bg-tf-accent"
          aria-hidden
        />
      </div>
      <p className="mt-2 text-[11px] text-tf-muted">Funded from brand wallet · explorer-verifiable</p>
    </div>
  );
}

function WalletRow() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-tf-border-strong bg-tf-grouped px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-tf-accent text-xs font-semibold text-white">
          Φ
        </span>
        <div>
          <p className="text-xs font-medium text-tf-text">Phantom connected</p>
          <p className="font-mono text-[10px] text-tf-tertiary">8k2…9Fq1</p>
        </div>
      </div>
      <span className="rounded-lg bg-tf-accent px-3 py-1.5 text-xs font-medium text-white">
        Record
      </span>
    </div>
  );
}