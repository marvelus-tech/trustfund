import type { Metadata } from "next";

import { MarketplaceHome } from "@/components/marketing/MarketplaceHome";
import { PreLaunchHome } from "@/components/marketing/PreLaunchHome";
import { isLiveMode } from "@/lib/launch";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "nTrust | USDC usability studies on Solana",
  description: descriptions.home,
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  if (isLiveMode()) {
    return <MarketplaceHome />;
  }
  return <PreLaunchHome />;
}