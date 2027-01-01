import Link from "next/link";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/seo/JsonLd";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { GUIDES_HUB_PATH } from "@/lib/guides/catalog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type FaqItem = { question: string; answer: string };

export type GuideTocItem = { id: string; label: string };

type Props = {
  guidePath: string;
  breadcrumbLabel: string;
  breadcrumbJsonName: string;
  headline: string;
  metaDescription: string;
  directAnswer: ReactNode;
  faqItems: FaqItem[];
  tocItems?: GuideTocItem[];
  children: ReactNode;
};

export function GuideSection({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`guide-section scroll-mt-28 ${className}`.trim()}>
      <h2 className="guide-h2">{title}</h2>
      <div className="guide-section-body">{children}</div>
    </section>
  );
}

export function GuideP({ children }: { children: ReactNode }) {
  return <p className="guide-p">{children}</p>;
}

export function GuideArticleChrome({
  guidePath,
  breadcrumbLabel,
  breadcrumbJsonName,
  headline,
  metaDescription,
  directAnswer,
  faqItems,
  tocItems,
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

  const showToc = tocItems && tocItems.length > 2;

  return (
    <div className="prelaunch-ledger -mx-0 pb-12 md:pb-16">
      <JsonLd data={[articleJsonLd, breadcrumbJsonLd, faqJsonLd]} />
      <LedgerFrame className="py-8 md:py-12">
        <div
          className={
            showToc
              ? "mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-14 xl:gap-16"
              : "mx-auto max-w-[68ch]"
          }
        >
          <article className="guide-editorial min-w-0 w-full max-w-[68ch]">
            <nav aria-label="Breadcrumb" className="guide-crumb">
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

            <header className="guide-header">
              <h1 className="guide-title">{headline}</h1>
              <p className="guide-lede">{directAnswer}</p>
            </header>

            <div className="guide-article-body">{children}</div>
          </article>

          {showToc ? (
            <aside className="hidden shrink-0 lg:block lg:w-[10.5rem] xl:w-48" aria-label="On this page">
              <nav className="guide-toc sticky top-24">
                <p className="guide-toc-label">On this page</p>
                <ol className="guide-toc-list">
                  {tocItems!.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="guide-toc-link focus-tf">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          ) : null}
        </div>
      </LedgerFrame>
    </div>
  );
}

export function GuideTable({ children }: { children: ReactNode }) {
  return (
    <div className="guide-table-wrap">
      <table className="guide-table">{children}</table>
    </div>
  );
}

/** Wide comparison table: sticky first column on small screens, optional nTrust row highlight via class on tr. */
export function GuideComparisonTable({ children }: { children: ReactNode }) {
  return (
    <div className="guide-comparison-scroll -mx-1 px-1 sm:mx-0 sm:px-0">
      <table className="guide-table guide-table-comparison">{children}</table>
    </div>
  );
}

export function GuideInternalLinks() {
  return (
    <GuideP>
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
    </GuideP>
  );
}