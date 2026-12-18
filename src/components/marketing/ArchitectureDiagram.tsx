/** High-level: browser app, API/DB, Solana program — recordings off-chain. */
export function ArchitectureDiagram() {
  const canvas = "var(--tf-subtle)";
  const panel = "var(--tf-surface)";
  const stroke = "var(--tf-border)";
  const muted = "var(--tf-muted)";
  const text = "var(--tf-text)";
  const accent = "var(--tf-accent)";
  const badge = "var(--tf-badge)";

  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    lines: string[],
    boxStroke = stroke,
  ) => (
    <g key={title}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={panel} stroke={boxStroke} />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" fill={text} fontSize="13" fontWeight="600">
        {title}
      </text>
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + w / 2}
          y={y + 48 + i * 16}
          textAnchor="middle"
          fill={muted}
          fontSize="10"
        >
          {line}
        </text>
      ))}
    </g>
  );

  return (
    <figure className="tf-card-elevated overflow-hidden p-0">
      <svg
        viewBox="0 0 720 280"
        className="h-auto w-full"
        role="img"
        aria-labelledby="arch-title arch-desc"
      >
        <title id="arch-title">Trust Fund architecture</title>
        <desc id="arch-desc">
          Chrome browser connects wallet and uploads recordings to app storage. The app database
          tracks study state and transaction signatures. USDC moves only via the Trust Fund Solana
          program.
        </desc>
        <rect width="720" height="280" fill={canvas} />
        <defs>
          <marker id="arch-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill={muted} />
          </marker>
        </defs>
        {box(32, 48, 200, 100, "Your browser", [
          "Wallet sign-in",
          "Chrome recording",
          "Review & approve UI",
        ])}
        {box(260, 48, 200, 100, "Trust Fund app", [
          "API + Postgres",
          "Payment ledger rows",
          "Recording storage",
        ], accent)}
        {box(488, 48, 200, 100, "Solana", [
          "trustfund program",
          "Per-study vault PDAs",
          "Public USDC transfers",
        ], badge)}

        <path d="M232 98 H252" stroke={muted} strokeWidth="1.5" markerEnd="url(#arch-arrow)" />
        <path d="M460 98 H480" stroke={muted} strokeWidth="1.5" markerEnd="url(#arch-arrow)" />
        <text x="360" y="88" textAnchor="middle" fill={muted} fontSize="9">
          signed txs + tx signatures back
        </text>

        <rect x="120" y="188" width="480" height="72" rx="12" fill={panel} stroke={stroke} />
        <text x="360" y="214" textAnchor="middle" fill={text} fontSize="12" fontWeight="600">
          Source of truth split (by design)
        </text>
        <text x="360" y="234" textAnchor="middle" fill={muted} fontSize="10">
          USDC balances → on-chain vault accounts · recordings → encrypted object storage
        </text>
        <text x="360" y="250" textAnchor="middle" fill={muted} fontSize="10">
          App DB mirrors intent (hold / payout) and links each row to an explorer-visible signature
        </text>
      </svg>
      <figcaption className="border-t border-tf-border px-4 py-3 text-sm text-tf-muted">
        We never ask brands to hand over private keys. Your wallet signs deposits and approvals;
        the program enforces where USDC can go.
      </figcaption>
    </figure>
  );
}