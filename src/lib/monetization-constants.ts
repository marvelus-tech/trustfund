/** List price buyer-side platform fee (20%). */
export const DEFAULT_PLATFORM_FEE_BPS = 2000;

/** Founding-10 promo: 10% buyer-side fee (marketing only until productized). */
export const FOUNDING_PLATFORM_FEE_BPS = 1000;

export function formatFeePercent(platformFeeBps: number): string {
  const pct = platformFeeBps / 100;
  return pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(2);
}

/** Buyer-side fee in USDC (number math for client components). */
export function buyerSideFeeAmount(
  testerPayout: number,
  platformFeeBps: number,
): number {
  return (testerPayout * platformFeeBps) / 10_000;
}

export function brandDebitPerTesterAmount(
  testerPayout: number,
  platformFeeBps: number,
): number {
  return testerPayout + buyerSideFeeAmount(testerPayout, platformFeeBps);
}

export function requiredDepositAmount(
  totalSlots: number,
  payoutUsdcPerTester: number,
  platformFeeBps: number = DEFAULT_PLATFORM_FEE_BPS,
): number {
  return brandDebitPerTesterAmount(payoutUsdcPerTester, platformFeeBps) * totalSlots;
}