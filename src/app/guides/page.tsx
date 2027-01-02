import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { GuideHubCard } from "@/components/guides/GuideHubCard";
import { TemplateHubCard } from "@/components/guides/TemplateHubCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { BrandIconTile } from "@/components/ui/BrandIconTile";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { GUIDE_HUB_CARDS, GUIDES_HUB_META, GUIDES_HUB_PATH } from "@/lib/guides/catalog";
import { pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { BookOpen } from "lucide-react";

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

const FEATURED_HREF = "/guides/solana-user-testing";

export default function GuidesHubPage() {
  const featured = GUIDE_HUB_CARDS.find((c) => c.href === FEATURED_HREF);
  const guides = GUIDE_HUB_CARDS.filter((c) => c.kind === "guide" && c.href !== FEATURED_HREF);
  const tools = GUIDE_HUB_CARDS.filter((c) => c.kind === "tool");
  const templates = GUIDE_HUB_CARDS.filter((c) => c.kind === "template");

  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={jsonLd} />
      <LedgerFrame className="space-y-12 py-8 md:py-12">
        <header className="mx-auto max-w-[68ch] space-y-3">
          <h1 className="guide-title">Guides for Solana teams</h1>
          <p className="guide-hub-intro text-pretty text-lg text-tf-ink-2">{GUIDES_HUB_META.intro}</p>
        </header>

        {featured ? (
          <section aria-labelledby="featured-guide" className="tf-panel-outer">
            <div className="grid gap-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <div className="relative min-h-[12rem] overflow-hidden bg-tf-band" style={{ borderRadius: "var(--tf-radius-card)" }}>
                <Image
                  src="/marketing/brand/stage-watch-sessions.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 560px"
                />
              </div>
              <div className="tf-panel-raised flex flex-col justify-center gap-4 p-6 md:p-8">
                <BrandIconTile icon={BookOpen} size="md" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-tf-ink-2">Featured guide</p>
                  <h2 id="featured-guide" className="text-2xl font-medium tracking-[-0.02em] text-tf-ink">
                    {featured.title}
                  </h2>
                  <p className="text-[0.9375rem] leading-relaxed text-tf-ink-2">{featured.description}</p>
                </div>
                <Link href={featured.href} className="tf-btn-primary w-fit px-5">
                  Read guide
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <GuideSection title="Guides" cards={guides} />
        <GuideSection title="Tools" cards={tools} />
        <TemplateSection cards={templates} />
      </LedgerFrame>
    </div>
  );
}

function TemplateSection({ cards }: { cards: typeof GUIDE_HUB_CARDS }) {
  if (cards.length === 0) return null;
  return (
    <section id="script-templates" className="space-y-4 scroll-mt-20">
      <h2 className="text-xl font-medium tracking-[-0.02em] text-tf-ink">Script templates</h2>
      <p className="max-w-[68ch] text-pretty text-[0.9375rem] leading-relaxed text-tf-ink-2">
        Copy-ready remote scripts for high-risk Solana flows. Each page includes recruitment guidance, task watch points,
        an overview diagram, and a handoff into the study planner.
      </p>
      <ul className="grid list-none gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.href}>
            <TemplateHubCard card={card} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function GuideSection({
  title,
  cards,
}: {
  title: string;
  cards: typeof GUIDE_HUB_CARDS;
}) {
  if (cards.length === 0) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-medium tracking-[-0.02em] text-tf-ink">{title}</h2>
      <ul className="grid list-none gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.href}>
            <GuideHubCard card={card} quietIcon />
          </li>
        ))}
      </ul>
    </section>
  );
}