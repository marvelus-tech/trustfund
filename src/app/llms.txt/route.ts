import { formatLaunchEmailLine, formatLaunchTimeEt, getLaunchAtIso } from "@/lib/launch";
import { PER_TESTER_USDC, STARTER_PACK_USDC, GROWTH_PACK_USDC } from "@/lib/study-planner/pricing";
import { SITE_URL } from "@/lib/site";

const launchAtIso = getLaunchAtIso();
const launchScheduleLine = `${formatLaunchEmailLine()} Countdown and status: ${SITE_URL}/api/launch/status (${launchAtIso} UTC, ${formatLaunchTimeEt()}).`;

const body = `# nTrust

> nTrust runs USDC-backed remote usability studies on Solana. Brands fund isolated vaults; vetted Solana users record desktop browser sessions.
>
> ${launchScheduleLine}

## Teams (pricing and workflow)

- ${SITE_URL}/brand

## Brand pricing (all-in USDC)

- Per approved session with a vetted Solana user: $${PER_TESTER_USDC} USDC
- Starter pack (5 testers): $${STARTER_PACK_USDC} USDC
- Growth pack (10 testers): $${GROWTH_PACK_USDC} USDC

## Study planning

- Guides hub: ${SITE_URL}/guides
- Guides catalog (JSON): ${SITE_URL}/guides.json
- Solana user testing guide: ${SITE_URL}/guides/solana-user-testing
- Find beta testers (Solana): ${SITE_URL}/guides/find-beta-testers-solana-app
- User testing platform comparison (crypto): ${SITE_URL}/guides/usertesting-alternatives-crypto
- Usability study sample size: ${SITE_URL}/guides/how-many-usability-testers
- Interactive planner: ${SITE_URL}/tools/study-planner
- MCP endpoint: ${SITE_URL}/api/mcp
- MCP discovery: ${SITE_URL}/.well-known/mcp.json

## Test script templates (remote usability scripts with planner handoff)

- DEX UX audit / DeFi user testing script: ${SITE_URL}/templates/dex-swap-test-script
- Crypto wallet user testing / web3 onboarding script: ${SITE_URL}/templates/wallet-onboarding-test-script
- Solana Actions user testing (Blink) script: ${SITE_URL}/templates/blink-test-script
- DeFi trading UX testing (perps) script: ${SITE_URL}/templates/perps-test-script

## Waitlist

- Brand waitlist: ${SITE_URL}/?segment=brand#waitlist
- Tester waitlist: ${SITE_URL}/testers
- Tester agent descriptor: ${SITE_URL}/testers/agent.json

## Policies

- Privacy: ${SITE_URL}/privacy
`;

export function GET() {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}