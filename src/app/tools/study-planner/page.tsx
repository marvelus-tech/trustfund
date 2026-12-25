import type { Metadata } from "next";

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
        <header className="max-w-2xl space-y-3">
          <h1 className="ledger-display-h1 text-pretty">Study planner</h1>
          <p className="text-lg text-tf-ink-2">
            Scope a remote usability study with vetted Solana users and see all-in USDC options before you join the
            brand waitlist.
          </p>
        </header>
        <StudyPlannerPanel />
      </LedgerFrame>
    </div>
  );
}