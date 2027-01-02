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
      <LedgerFrame className="space-y-10 py-8 md:space-y-12 md:py-12">
        <header className="max-w-2xl space-y-3">
          <h1 className="guide-title">Guides for Solana teams</h1>
          <p className="guide-hub-intro text-pretty text-lg text-tf-ink-2">{GUIDES_HUB_META.intro}</p>
        </header>

        {featured ? (
          <section aria-labelledby="featured-guide" className="tf-panel-outer p-2.5">
            <div className="grid gap-2.5 lg:grid-cols-2">
              <div
                className="relative min-h-[14rem] overflow-hidden lg:min-h-[18rem]"
                style={{ borderRadius: "var(--tf-radius-card)" }}
              >
                <Image
                  src="/marketing/brand/stage-watch-sessions.jpg"
                  alt="Product lead reviewing Solana user testing session recordings on a desktop monitor"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 560px"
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
        a flow diagram, and a handoff into the study planner.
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
      <div className="tf-panel-outer p-2">
        <ul className="tf-panel-raised list-none divide-y divide-tf-line-on-white">
          {cards.map((card) => (
            <li key={card.href}>
              <GuideHubRow card={card} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function GuideHubRow({ card }: { card: (typeof GUIDE_HUB_CARDS)[number] }) {
  return (
    <Link href={card.href} className="tf-guide-row group block focus-tf">
      <GuideHubCard card={card} quietIcon variant="row" />
    </Link>
  );
}