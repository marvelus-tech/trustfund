import Link from "next/link";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/seo/JsonLd";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { GUIDES_HUB_PATH } from "@/lib/guides/catalog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type FaqItem = { question: string; answer: string };

type Props = {
  guidePath: string;
  breadcrumbLabel: string;
  breadcrumbJsonName: string;
  headline: string;
  metaDescription: string;
  directAnswer: ReactNode;
  faqItems: FaqItem[];
  children: ReactNode;
};

export function GuideArticleChrome({
  guidePath,
  breadcrumbLabel,
  breadcrumbJsonName,
  headline,
  metaDescription,
  directAnswer,
  faqItems,
  children,
}: Props) {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description: metaDescription,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}${guidePath}`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Guides",
        item: `${SITE_URL}${GUIDES_HUB_PATH}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbJsonName,
        item: `${SITE_URL}${guidePath}`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={[articleJsonLd, breadcrumbJsonLd, faqJsonLd]} />
      <LedgerFrame className="prose-ledger max-w-3xl space-y-10 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-tf-ink-3">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={GUIDES_HUB_PATH} className="text-tf-accent-dim hover:underline focus-tf">
                Guides
              </Link>
            </li>
            <li aria-hidden className="text-tf-ink-3">
              /
            </li>
            <li className="text-tf-ink-2">{breadcrumbLabel}</li>
          </ol>
        </nav>

        <header className="space-y-4">
          <h1 className="ledger-display-h1">{headline}</h1>
          <p className="text-lg leading-relaxed text-tf-ink-2">{directAnswer}</p>
        </header>

        {children}
      </LedgerFrame>
    </div>
  );
}

export function GuideTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-tf-line-on-white bg-tf-paper">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-tf-ink-2">
        {children}
      </table>
    </div>
  );
}

export function GuideInternalLinks() {
  return (
    <p className="text-tf-ink-2">
      Related:{" "}
      <Link href="/guides/solana-user-testing" className="text-tf-accent-dim hover:underline focus-tf">
        Solana user testing guide
      </Link>
      ,{" "}
      <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
        study planner
      </Link>
      , and{" "}
      <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
        brand waitlist
      </Link>
      .
    </p>
  );
}