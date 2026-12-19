import Link from "next/link";

import type { PayoutBreakdown } from "@/lib/payout-breakdown";
import { ExplorerLink } from "@/components/trust/ExplorerLink";
import { DevnetDemoBanner } from "@/components/trust/DevnetDemoBanner";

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
          Shown before you approve. Platform fee ({breakdown.feePercentLabel}%) is deducted
          on-chain from the gross vault transfer.
        </p>
      </div>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-tf-muted">Gross from study vault</dt>
          <dd className="font-medium tabular-nums">{breakdown.grossUsdc} USDC</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-tf-muted">
            Platform fee ({breakdown.platformFeeBps} bps)
          </dt>
          <dd className="tabular-nums text-tf-muted">− {breakdown.platformFeeUsdc} USDC</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-tf-border pt-2">
          <dt className="font-medium">Net to tester</dt>
          <dd className="font-semibold tabular-nums text-tf-success">
            {breakdown.netToTesterUsdc} USDC
          </dd>
        </div>
      </dl>
      <p className="text-xs">
        <Link href="/how-it-works#money-map" className="text-tf-accent hover:underline">
          How money moves on Trust Fund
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
      <DevnetDemoBanner />
    </div>
  );
}