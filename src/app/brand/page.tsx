import type { Metadata } from "next";
import Link from "next/link";

import { PreLaunchPersonaBanner } from "@/components/marketing/PreLaunchPersonaBanner";
import { BrandFeeTable } from "@/components/marketing/BrandFeeTable";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PersonaConnectCta } from "@/components/marketing/PersonaConnectCta";
import { VaultIsolationDiagram } from "@/components/marketing/VaultIsolationDiagram";

import { brandPageCopy, monetizationCopy } from "@/lib/marketing/prelaunch-copy";
import { formatFeePercent, platformFeeBpsFromEnv } from "@/lib/monetization";
import { isWaitlistMode } from "@/lib/launch";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "For brands",
  description: descriptions.brand,
  path: "/brand",
});

const brandFaq = [
  {
    question: "Where does my USDC sit after I fund a study?",
    answer:
      "Each study has its own on-chain token account controlled by the Trust Fund program. Budgets are not pooled in a shared company wallet.",
  },
  {
    question: "When is the platform fee charged?",
    answer:
      `When you approve a recording. Testers keep 100% of the listed payout; the ${monetizationCopy.listFeePercent}% list fee is buyer-side on top (${monetizationCopy.perTesterExample}). Deposits fund payouts plus that fee reserve.`,
  },
  {
    question: "Can I get USDC back if a study underfills?",
    answer:
      "Unpaid vault balance remains in that study account until you approve submissions or close the study per program rules on your cluster.",
  },
  {
    question: "Do I need an email account?",
    answer:
      "No. You connect a Solana wallet, sign a login message, and act as the brand from the dashboard.",
  },
] as const;

export default function BrandMarketingPage() {
  const feePercent = formatFeePercent(platformFeeBpsFromEnv());
  const waitlist = isWaitlistMode();
  const copy = brandPageCopy;

  return (
    <article className="space-y-16 pb-4">
      <PreLaunchPersonaBanner />
      <header className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
        <div className="space-y-4">
          <p className="tf-section-label">{copy.kicker}</p>
          <h1 className="text-4xl font-medium leading-[1.1] tracking-tight text-tf-text sm:text-5xl">
            {copy.headline}
          </h1>
        </div>
        <p className="text-pretty text-lg text-tf-muted lg:pt-8">
          {waitlist ? copy.waitlistSubhead : copy.subhead}
        </p>
      </header>

      <section aria-labelledby="vault-narrative" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">{copy.vault.kicker}</p>
          <h2 id="vault-narrative" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.vault.heading}
          </h2>
          <p className="text-pretty text-tf-muted">{copy.vault.body}</p>
        </div>
        <VaultIsolationDiagram />
        <p className="text-sm text-tf-muted">
          <Link
            href="/money-map"
            className="rounded text-tf-link hover:text-tf-accent-dim focus-tf"
          >
            See the full money map
          </Link>
        </p>
      </section>

      <section aria-labelledby="fees-heading" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">{copy.pricing.kicker}</p>
          <h2 id="fees-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.pricing.heading}
          </h2>
          <p className="text-pretty text-tf-muted">{copy.pricing.body}</p>
        </div>
        <BrandFeeTable feePercent={feePercent} />
      </section>

      <section aria-labelledby="brand-faq" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">FAQ</p>
          <h2 id="brand-faq" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.faqHeading}
          </h2>
        </div>
        <FaqAccordion items={[...brandFaq]} />
      </section>

      <section aria-labelledby="brand-cta">
        <h2 id="brand-cta" className="sr-only">
          Connect wallet
        </h2>
        <PersonaConnectCta persona="brand" />
      </section>
    </article>
  );
}