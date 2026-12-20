import { isWaitlistMode } from "@/lib/launch";
import { isMainnet } from "@/lib/site";

/** True when UI must not imply mainnet-dollar USDC payouts. */
export function impliesTestUsdcOnly(): boolean {
  return !isMainnet() || isWaitlistMode();
}

export function mainnetPayoutDisclosure(): string | null {
  if (isMainnet() && !isWaitlistMode()) return null;
  if (isWaitlistMode() && isMainnet()) {
    return "Pre-launch: payouts are not live yet. Demos may use test USDC.";
  }
  if (!isMainnet()) {
    return "Devnet demo: vaults and payouts use test USDC, not mainnet dollars.";
  }
  return null;
}