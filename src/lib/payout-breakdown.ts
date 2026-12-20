import { Decimal } from "@prisma/client/runtime/library";

import {
  brandDebitPerTesterUsdc,
  buyerSideFeeUsdc,
  formatFeePercent,
} from "@/lib/monetization";

export type PayoutBreakdown = {
  /** Tester receives this full amount (listed study payout). */
  testerPayoutUsdc: string;
  platformFeeBps: number;
  platformFeeUsdc: string;
  /** Total debit from study vault (tester + buyer-side fee). */
  brandDebitUsdc: string;
  feePercentLabel: string;
};

/** Buyer-side fee: testers keep 100%; brand pays fee on top. */
export function computePayoutBreakdown(
  testerPayoutUsdc: Decimal | string | number,
  platformFeeBps: number,
): PayoutBreakdown {
  const tester = new Decimal(testerPayoutUsdc);
  const fee = buyerSideFeeUsdc(tester, platformFeeBps);
  const debit = brandDebitPerTesterUsdc(tester, platformFeeBps);
  const fmt = (d: Decimal) => d.toFixed(6).replace(/\.?0+$/, "") || "0";
  return {
    testerPayoutUsdc: fmt(tester),
    platformFeeBps,
    platformFeeUsdc: fmt(fee),
    brandDebitUsdc: fmt(debit),
    feePercentLabel: formatFeePercent(platformFeeBps),
  };
}