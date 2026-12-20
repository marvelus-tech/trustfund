import Link from "next/link";

import type { PayoutBreakdown } from "@/lib/payout-breakdown";
import { ExplorerLink } from "@/components/trust/ExplorerLink";

type Props = {
  breakdown: PayoutBreakdown;
  vaultAta?: string | null;
  payoutTxSignature?: string | null;
};

export function PayoutTransparency({
  breakdown,
  vaultAta,
  payoutTxSignature,
}: Props) {
  return (
    <div className="tf-card-inset space-y-3">
      <div>
        <h3 className="text-sm font-semibold">Payout breakdown</h3>
        <p className="text-xs text-tf-muted">
          Shown before you approve. Testers keep 100% of the listed payout; the{" "}
          {breakdown.feePercentLabel}% platform fee is buyer-side on top.
        </p>
      </div>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-tf-muted">Tester receives</dt>
          <dd className="font-medium tabular-nums text-tf-success">
            {breakdown.testerPayoutUsdc} USDC
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-tf-muted">
            Platform fee ({breakdown.platformFeeBps} bps, buyer-side)
          </dt>
          <dd className="tabular-nums text-tf-muted">+ {breakdown.platformFeeUsdc} USDC</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-tf-border pt-2">
          <dt className="font-medium">Total from study vault</dt>
          <dd className="font-semibold tabular-nums text-tf-text">
            {breakdown.brandDebitUsdc} USDC
          </dd>
        </div>
      </dl>
      <p className="text-xs">
        <Link href="/money-map" className="text-tf-accent hover:underline">
          Money map and pricing
        </Link>
      </p>
      {vaultAta ? (
        <ExplorerLink kind="account" address={vaultAta} label="View study vault on explorer" />
      ) : (
        <p className="text-xs text-tf-muted">
          No on-chain vault ATA stored for this study yet.
        </p>
      )}
      {payoutTxSignature ? (
        <ExplorerLink
          kind="tx"
          signature={payoutTxSignature}
          label="View payout transaction on explorer"
        />
      ) : null}
    </div>
  );
}