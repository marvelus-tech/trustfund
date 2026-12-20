import { Decimal } from "@prisma/client/runtime/library";

import { DEFAULT_PLATFORM_FEE_BPS } from "@/lib/monetization-constants";

export {
  DEFAULT_PLATFORM_FEE_BPS,
  FOUNDING_PLATFORM_FEE_BPS,
  formatFeePercent,
} from "@/lib/monetization-constants";

export function platformFeeBpsFromEnv(): number {
  const raw = process.env.PLATFORM_FEE_BPS;
  const n = raw ? Number(raw) : DEFAULT_PLATFORM_FEE_BPS;
  return Number.isFinite(n) ? n : DEFAULT_PLATFORM_FEE_BPS;
}

/** Fee charged on top of the tester payout (buyer-side). */
export function buyerSideFeeUsdc(
  testerPayoutUsdc: Decimal | string | number,
  platformFeeBps: number,
): Decimal {
  return new Decimal(testerPayoutUsdc).mul(platformFeeBps).div(10_000);
}

/** Total USDC that leaves the study vault per approved tester (tester + fee). */
export function brandDebitPerTesterUsdc(
  testerPayoutUsdc: Decimal | string | number,
  platformFeeBps: number,
): Decimal {
  return new Decimal(testerPayoutUsdc).plus(
    buyerSideFeeUsdc(testerPayoutUsdc, platformFeeBps),
  );
}

export function computeRequiredDepositUsdc(
  totalSlots: number,
  payoutUsdcPerTester: Decimal | string | number,
  platformFeeBps: number = platformFeeBpsFromEnv(),
): Decimal {
  return brandDebitPerTesterUsdc(payoutUsdcPerTester, platformFeeBps).mul(totalSlots);
}