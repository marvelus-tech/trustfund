import { Decimal } from "@prisma/client/runtime/library";

export type PayoutBreakdown = {
  grossUsdc: string;
  platformFeeBps: number;
  platformFeeUsdc: string;
  netToTesterUsdc: string;
  feePercentLabel: string;
};

export function formatFeePercent(platformFeeBps: number): string {
  const pct = platformFeeBps / 100;
  return pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(2);
}

/** Fee is taken from gross tester payout (matches on-chain approve_payout). */
export function computePayoutBreakdown(
  grossUsdc: Decimal | string | number,
  platformFeeBps: number,
): PayoutBreakdown {
  const gross = new Decimal(grossUsdc);
  const fee = gross.mul(platformFeeBps).div(10_000);
  const net = gross.minus(fee);
  return {
    grossUsdc: gross.toFixed(6).replace(/\.?0+$/, "") || "0",
    platformFeeBps,
    platformFeeUsdc: fee.toFixed(6).replace(/\.?0+$/, "") || "0",
    netToTesterUsdc: net.toFixed(6).replace(/\.?0+$/, "") || "0",
    feePercentLabel: formatFeePercent(platformFeeBps),
  };
}