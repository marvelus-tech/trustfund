import type { Metadata } from "next";

import { GuideHubCard } from "@/components/guides/GuideHubCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { GUIDE_HUB_CARDS, GUIDES_HUB_META, GUIDES_HUB_PATH } from "@/lib/guides/catalog";
import { pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: GUIDES_HUB_META.title,
  description: GUIDES_HUB_META.description,
  path: GUIDES_HUB_PATH,
  absoluteTitle: true,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: GUIDES_HUB_META.title,
  description: GUIDES_HUB_META.description,
  url: `${SITE_URL}${GUIDES_HUB_PATH}`,
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  hasPart: GUIDE_HUB_CARDS.filter((c) => c.kind === "guide").map((c) => ({
    "@type": "Article",
    name: c.title,
    url: `${SITE_URL}${c.href}`,
  })),
};

export default function GuidesHubPage() {
  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={jsonLd} />
      <LedgerFrame className="space-y-10 py-8 md:py-12">
        <header className="mx-auto max-w-[68ch] space-y-4">
          <p className="tf-section-label">Resources</p>
          <h1 className="guide-title">Guides for Solana teams</h1>
          <p className="guide-hub-intro">{GUIDES_HUB_META.intro}</p>
        </header>

        <ul className="mx-auto grid max-w-5xl list-none gap-4 sm:grid-cols-2">
          {GUIDE_HUB_CARDS.map((card) => (
            <li key={card.href}>
              <GuideHubCard card={card} />
            </li>
          ))}
        </ul>
      </LedgerFrame>
    </div>
  );
}