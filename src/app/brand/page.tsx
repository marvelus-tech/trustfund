import type { Metadata } from "next";
import Link from "next/link";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { PreLaunchPersonaBanner } from "@/components/marketing/PreLaunchPersonaBanner";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PersonaConnectCta } from "@/components/marketing/PersonaConnectCta";
import { TeamBuyerPricing } from "@/components/marketing/TeamBuyerPricing";
import { TeamResearchWorkflow } from "@/components/marketing/TeamResearchWorkflow";
import { VaultIsolationDiagram } from "@/components/marketing/VaultIsolationDiagram";

import { brandPageCopy } from "@/lib/marketing/prelaunch-copy";
import { isWaitlistMode } from "@/lib/launch";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Run studies with Real Solana users",
  description: descriptions.brand,
  path: "/brand",
});

const brandFaq = [
  {
    question: "Where does USDC sit after I fund a study?",
    answer:
      "Each study has its own on-chain token account controlled by the nTrust program. Budgets are not pooled in a shared company wallet.",
  },
  {
    question: "When am I charged for a session?",
    answer:
      "You approve a recording first. Buyer pricing applies only to approved vetted tester sessions. Rejected or unfilled slots leave unused USDC in that study vault.",
  },
  {
    question: "Can I get USDC back if a study underfills?",
    answer:
      "Unpaid vault balance remains in that study account until you approve submissions or close the study per program rules on your cluster.",
  },
  {
    question: "Do I need an email account?",
    answer:
      "No. You connect a Solana wallet, sign a login message, and manage studies from the dashboard.",
  },
] as const;

const templateLinks = [
  { href: "/templates/wallet-onboarding-test-script", label: "Wallet onboarding script" },
  { href: "/templates/dex-swap-test-script", label: "DEX swap script" },
] as const;

export default function BrandMarketingPage() {
  const waitlist = isWaitlistMode();
  const copy = brandPageCopy;
  const outcomes = copy.outcomes;

  return (
    <LedgerFrame className="space-y-16 py-8 pb-4">
    <article className="space-y-16">
      <PreLaunchPersonaBanner />
      <header className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
        <div className="space-y-4">
          <p className="tf-section-label">{copy.kicker}</p>
          <h1 className="text-4xl font-medium leading-[1.1] tracking-tight text-tf-text sm:text-5xl">
            {copy.headline}
          </h1>
          <p className="text-pretty text-lg text-tf-muted lg:hidden">{copy.subhead}</p>
        </div>
        <p className="text-pretty text-lg text-tf-muted lg:pt-8">
          {waitlist ? copy.waitlistSubhead : copy.subhead}
        </p>
      </header>

      <section aria-labelledby="pain-heading" className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="space-y-3">
          <p className="tf-section-label">{outcomes.painHeading}</p>
          <h2 id="pain-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {outcomes.painBody}
          </h2>
          <p className="text-pretty text-tf-muted">{outcomes.nativeNote}</p>
        </div>
        <div className="space-y-3">
          <p className="tf-section-label">{outcomes.contrastHeading}</p>
          <p className="text-pretty text-lg text-tf-muted">{outcomes.contrastBody}</p>
        </div>
      </section>

      <TeamResearchWorkflow
        heading={outcomes.workflowHeading}
        intro={outcomes.workflowIntro}
        paymentNote={copy.paymentProtection}
      />

      <section aria-labelledby="planner-heading" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">Get started</p>
          <h2 id="planner-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {outcomes.plannerHeading}
          </h2>
          <p className="text-pretty text-tf-muted">{outcomes.plannerBody}</p>
        </div>
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <li>
            <Link href="/tools/study-planner" className="tf-btn-secondary focus-tf inline-flex">
              Open study planner
            </Link>
          </li>
          {templateLinks.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                className="inline-flex min-h-11 items-center rounded-lg border border-tf-border px-4 text-sm font-medium text-tf-text hover:bg-tf-subtle focus-tf"
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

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
          <Link href="/money-map" className="rounded text-tf-link hover:text-tf-accent-dim focus-tf">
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
        <TeamBuyerPricing />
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

      <section
        aria-labelledby="brand-waitlist-cta"
        className="rounded-2xl border border-tf-border bg-tf-subtle p-6 sm:p-8"
      >
        <h2 id="brand-waitlist-cta" className="text-xl font-medium text-tf-text">
          {waitlist ? "Join the brand waitlist" : "Post your first study"}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-pretty text-tf-muted">
          {waitlist
            ? "We will email you when vault funding opens for live studies on mainnet."
            : "Connect a wallet to fund a study vault and publish tasks to Real Solana testers."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {waitlist ? (
            <Link href="/?segment=brand#waitlist" className="tf-btn-primary focus-tf inline-flex">
              Join the brand waitlist
            </Link>
          ) : (
            <Link href="/brand/studies/new" className="tf-btn-primary focus-tf inline-flex">
              Create a study
            </Link>
          )}
          <Link href="/tools/study-planner" className="tf-btn-secondary focus-tf inline-flex">
            Plan with the study planner
          </Link>
        </div>
      </section>

      <section aria-labelledby="brand-cta">
        <h2 id="brand-cta" className="sr-only">
          Connect wallet
        </h2>
        <PersonaConnectCta persona="brand" />
      </section>

    </article>
    </LedgerFrame>
  );
}