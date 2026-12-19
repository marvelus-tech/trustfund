import { ogContentType, ogSize, renderOgImage } from "@/lib/og-frame";

export const alt = "Trust Fund: USDC usability studies on Solana";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgImage({
    kicker: "USDC  ·  Solana  ·  Per-study vaults",
    headline: "User research money that stays in its lane.",
    sub: "Isolated vaults. Fee on payout. Wallet sign-in.",
  });
}
