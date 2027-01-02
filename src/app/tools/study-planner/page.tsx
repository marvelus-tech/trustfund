import type { Metadata } from "next";
import { Suspense } from "react";

import { JsonLd } from "@/components/seo/JsonLd";
import { StudyPlannerPanel } from "@/components/study-planner/StudyPlannerPanel";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { descriptions, pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Study planner",
  description: descriptions.studyPlannerTool,
  path: "/tools/study-planner",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "nTrust Study Planner",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Free study scoping and budget estimator",
  },
  url: `${SITE_URL}/tools/study-planner`,
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
};

export default function StudyPlannerPage() {
  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={jsonLd} />
      <LedgerFrame className="space-y-6 py-8">
        <header className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="ledger-display-h1 text-pretty">Study planner</h1>
        </header>
        <Suspense fallback={<div className="tf-panel-outer min-h-[320px] animate-pulse" />}>
          <StudyPlannerPanel />
        </Suspense>
      </LedgerFrame>
    </div>
  );
}