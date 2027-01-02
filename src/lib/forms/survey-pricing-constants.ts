/** Survey pricing defaults (see docs/pricing/surveys.md). */

/** Own-audience free tier response cap after launch. */
export const FREE_OWN_AUDIENCE_RESPONSE_CAP = 100;

/** Founding accounts: higher own-audience cap. */
export const FOUNDING_OWN_AUDIENCE_RESPONSE_CAP = 250;

/** Founding perk: free panel responses on the account's first panel survey. */
export const FOUNDING_FREE_PANEL_RESPONSES = 10;

/** Default per-response reward range hint for panel surveys (USDC, tester receives full amount). */
export const PANEL_REWARD_USDC_DEFAULT = 0.5;

/** Minimum panel responses per funded panel survey. */
export const PANEL_MIN_RESPONSES = 5;

/** Buyer-side fee on panel deposits (same as studies; never shown to testers). */
export { DEFAULT_PLATFORM_FEE_BPS as SURVEY_PANEL_PLATFORM_FEE_BPS } from "@/lib/monetization-constants";