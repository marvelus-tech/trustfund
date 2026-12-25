/** Brand-facing all-in USDC amounts (shared with site marketing). */

export const PER_TESTER_USDC = 30;
export const STARTER_PACK_TESTERS = 5;
export const STARTER_PACK_USDC = 199;
export const GROWTH_PACK_TESTERS = 10;
export const GROWTH_PACK_USDC = 349;

export const FOUNDING_NOTE =
  "Founding launch pricing is available to the first 10 Solana teams on the waitlist.";

export function formatUsdc(amount: number): string {
  return `$${amount.toLocaleString("en-US")} USDC`;
}