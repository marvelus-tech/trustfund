/** USDC path: brand wallet → per-study vault → tester + buyer-side platform fee on approve. */
type Props = {
  feePercent?: string;
};

export function MoneyFlowDiagram({ feePercent = "20" }: Props) {
  const canvas = "var(--tf-subtle)";
  const panel = "var(--tf-surface)";
  const stroke = "var(--tf-border)";
  const muted = "var(--tf-muted)";
  const text = "var(--tf-text)";
  const accent = "var(--tf-accent)";
  const success = "var(--tf-success)";

  return (
    <figure className="tf-card-elevated overflow-hidden p-0">
      <svg
        viewBox="0 0 720 220"
        className="h-auto w-full"
        role="img"
        aria-labelledby="money-flow-title money-flow-desc"
      >
        <title id="money-flow-title">Study USDC money flow</title>
        <desc id="money-flow-desc">
          Brand deposits USDC into a study-specific vault covering tester payouts plus a buyer-side
          fee reserve. On approval, testers receive 100% of the listed payout and the platform fee
          moves separately; unused USDC can return to the brand with zero fee on refund.
        </desc>
        <defs>
          <linearGradient id="mf-accent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.12" />
            <stop offset="100%" stopColor={success} stopOpacity="0.1" />
          </linearGradient>
          <marker
            id="mf-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill={muted} />
          </marker>
        </defs>
        <rect width="720" height="220" fill={canvas} />
        <rect x="24" y="72" width="140" height="76" rx="12" fill={panel} stroke={stroke} />
        <text x="94" y="104" textAnchor="middle" fill={text} fontSize="13" fontWeight="600">
          Brand wallet
        </text>
        <text x="94" y="126" textAnchor="middle" fill={muted} fontSize="11">
          funds study
        </text>

        <rect x="220" y="56" width="160" height="108" rx="12" fill={panel} stroke={accent} strokeWidth="1.5" />
        <text x="300" y="96" textAnchor="middle" fill={text} fontSize="13" fontWeight="600">
          Study vault
        </text>
        <text x="300" y="118" textAnchor="middle" fill={muted} fontSize="11">
          PDA-owned USDC
        </text>
        <text x="300" y="138" textAnchor="middle" fill={muted} fontSize="10">
          payout + fee reserve
        </text>

        <rect x="436" y="40" width="124" height="64" rx="12" fill={panel} stroke={success} strokeWidth="1.2" />
        <text x="498" y="72" textAnchor="middle" fill={text} fontSize="12" fontWeight="600">
          Tester
        </text>
        <text x="498" y="90" textAnchor="middle" fill={muted} fontSize="10">
          100% of payout
        </text>

        <rect x="436" y="116" width="124" height="64" rx="12" fill={panel} stroke={stroke} />
        <text x="498" y="148" textAnchor="middle" fill={text} fontSize="12" fontWeight="600">
          Platform fee
        </text>
        <text x="498" y="166" textAnchor="middle" fill={muted} fontSize="10">
          {feePercent}% buyer-side
        </text>

        <path
          d="M164 110 H210"
          stroke={muted}
          strokeWidth="1.5"
          fill="none"
          markerEnd="url(#mf-arrow)"
        />
        <text x="187" y="98" textAnchor="middle" fill={muted} fontSize="9">
          deposit
        </text>

        <path
          d="M380 90 L420 72"
          stroke={muted}
          strokeWidth="1.5"
          fill="none"
          markerEnd="url(#mf-arrow)"
        />
        <text x="404" y="68" textAnchor="middle" fill={success} fontSize="9">
          approve
        </text>

        <path
          d="M380 130 L420 148"
          stroke={muted}
          strokeWidth="1.5"
          fill="none"
          markerEnd="url(#mf-arrow)"
        />

        <rect x="588" y="72" width="108" height="76" rx="12" fill={panel} stroke={stroke} strokeDasharray="4 3" />
        <text x="642" y="104" textAnchor="middle" fill={text} fontSize="12" fontWeight="600">
          Refund
        </text>
        <text x="642" y="126" textAnchor="middle" fill={muted} fontSize="10">
          zero fee
        </text>

        <path
          d="M300 164 C300 190 642 190 642 148"
          stroke={muted}
          strokeWidth="1"
          fill="none"
          strokeDasharray="5 4"
          markerEnd="url(#mf-arrow)"
        />
        <text x="470" y="198" textAnchor="middle" fill={muted} fontSize="9">
          unused USDC to brand
        </text>

        <rect x="24" y="16" width="672" height="28" rx="6" fill="url(#mf-accent)" />
        <text x="360" y="34" textAnchor="middle" fill={text} fontSize="11">
          Plain USDC. Testers keep the listed payout; fee is on top when you approve.
        </text>
      </svg>
      <figcaption className="border-t border-tf-border px-4 py-3 text-sm text-tf-muted">
        Example at list price: $25 to the tester plus a {feePercent}% buyer-side fee ($5) = $30
        leaves the vault per approved session. Rejected or unfilled slots refund unused USDC with no
        platform fee.
      </figcaption>
    </figure>
  );
}