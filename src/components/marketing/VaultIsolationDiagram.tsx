/** Compare omnibus custody vs per-study PDA vaults (what we built). */
export function VaultIsolationDiagram() {
  const canvas = "var(--tf-subtle)";
  const panel = "var(--tf-surface)";
  const muted = "var(--tf-muted)";
  const accent = "var(--tf-accent)";
  const danger = "var(--tf-danger)";

  return (
    <figure className="tf-card-elevated overflow-hidden p-0">
      <svg
        viewBox="0 0 720 200"
        className="h-auto w-full"
        role="img"
        aria-labelledby="vault-title vault-desc"
      >
        <title id="vault-title">Per-study vault isolation</title>
        <desc id="vault-desc">
          Trust Fund does not pool study budgets in a single platform wallet. Each study has a
          program-controlled vault; only approved payouts and configured refunds can move funds out.
        </desc>
        <rect width="720" height="200" fill={canvas} />

        <text x="180" y="32" textAnchor="middle" fill={danger} fontSize="12" fontWeight="600">
          What we avoid
        </text>
        <rect x="48" y="48" width="264" height="88" rx="12" fill={panel} stroke={danger} strokeOpacity="0.45" />
        <rect x="72" y="72" width="72" height="40" rx="8" fill="var(--tf-grouped)" />
        <rect x="152" y="72" width="72" height="40" rx="8" fill="var(--tf-grouped)" />
        <rect x="232" y="72" width="56" height="40" rx="8" fill="var(--tf-grouped)" />
        <text x="180" y="152" textAnchor="middle" fill={muted} fontSize="10">
          One shared “treasury” holding every brand’s budget
        </text>

        <text x="540" y="32" textAnchor="middle" fill={accent} fontSize="12" fontWeight="600">
          Trust Fund
        </text>
        <rect x="408" y="48" width="264" height="88" rx="12" fill={panel} stroke={accent} strokeOpacity="0.55" />
        <rect x="432" y="68" width="64" height="48" rx="8" fill="var(--tf-grouped)" stroke={accent} />
        <rect x="508" y="68" width="64" height="48" rx="8" fill="var(--tf-grouped)" stroke={accent} />
        <rect x="584" y="68" width="64" height="48" rx="8" fill="var(--tf-grouped)" stroke={accent} />
        <text x="464" y="98" textAnchor="middle" fill={muted} fontSize="9">
          Study A
        </text>
        <text x="540" y="98" textAnchor="middle" fill={muted} fontSize="9">
          Study B
        </text>
        <text x="616" y="98" textAnchor="middle" fill={muted} fontSize="9">
          Study C
        </text>
        <text x="540" y="152" textAnchor="middle" fill={muted} fontSize="10">
          Separate vault token account per study (PDA authority)
        </text>

        <path d="M336 92 H372" stroke={muted} strokeWidth="1.5" markerEnd="url(#vi-arrow)" />
        <text x="354" y="84" textAnchor="middle" fill={muted} fontSize="9">
          vs
        </text>
        <defs>
          <marker id="vi-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill={muted} />
          </marker>
        </defs>
      </svg>
      <figcaption className="border-t border-tf-border px-4 py-3 text-sm text-tf-muted">
        Study money is identifiable on-chain: you can point a block explorer at the vault for your
        study and see the USDC sitting there until you approve payouts.
      </figcaption>
    </figure>
  );
}