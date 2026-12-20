import { Decimal } from "@prisma/client/runtime/library";

import { computeRequiredDepositUsdc as depositWithFee } from "@/lib/monetization";

const USDC_DECIMALS = 6;

export function usdcToBaseUnits(amount: Decimal | string | number): bigint {
  const d = new Decimal(amount);
  const scaled = d.mul(new Decimal(10).pow(USDC_DECIMALS));
  return BigInt(scaled.toFixed(0));
}

export function baseUnitsToUsdc(amount: bigint): Decimal {
  const asNumber = Number(amount) / 10 ** USDC_DECIMALS;
  return new Decimal(asNumber.toFixed(USDC_DECIMALS));
}

export function computeRequiredDepositUsdc(
  totalSlots: number,
  payoutUsdcPerTester: Decimal,
  platformFeeBps: number,
): Decimal {
  return depositWithFee(totalSlots, payoutUsdcPerTester, platformFeeBps);
}

export { USDC_DECIMALS };