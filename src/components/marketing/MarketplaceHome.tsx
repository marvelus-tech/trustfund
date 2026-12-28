import Link from "next/link";

import { HonestSocialProof } from "@/components/marketing/HonestSocialProof";
import { IllustrativeQuote } from "@/components/marketing/IllustrativeQuote";
import { EditorialHomeHero } from "@/components/marketing/EditorialHomeHero";
import { ForTeamsBand } from "@/components/marketing/ledger/ForTeamsBand";
import { ForTestersBand } from "@/components/marketing/ledger/ForTestersBand";
import { VaultIsolationDiagram } from "@/components/marketing/VaultIsolationDiagram";
import { SectionReveal } from "@/components/motion/SectionReveal";
import {
  teamPlannerTeaser,
  teamSolanaPanelContrast,
} from "@/lib/marketing/team-outcomes-copy";

const steps = [
  {
    index: "01",
    title: "Set your tasks",
    body: "Describe what Real Solana users should try. Use a script template or write your own study brief.",
  },
  {
    index: "02",
    title: "Watch recordings",
    body: "Testers capture screen and voice on desktop while they connect wallets, swap, or deposit.",
  },
  {
    index: "03",
    title: "Review and approve",
    body: "Pin where users got stuck, then approve only the sessions that helped. USDC moves after you approve.",
  },
] as const;

function MarketplaceStartPitch() {
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
      <div className="space-y-3">
        <p className="tf-section-label">For product teams</p>
        <h2 className="text-2xl font-medium tracking-tight text-tf-text">
          {teamSolanaPanelContrast}
        </h2>
        <p className="text-pretty text-tf-muted">{teamPlannerTeaser}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/tools/study-planner" className="tf-btn-secondary focus-tf inline-flex">
            Study planner
          </Link>
          <Link
            href="/templates/wallet-onboarding-test-script"
            className="inline-flex min-h-11 items-center text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf"
          >
            Wallet onboarding template →
          </Link>
        </div>
      </div>
      <div className="space-y-3">
        <p className="tf-section-label">Pricing and vaults</p>
        <p className="text-pretty text-lg text-tf-muted">
          Buyer pricing and study packs live on the team page. Each study keeps its own USDC vault on
          Solana until you approve payouts.
        </p>
        <Link href="/brand" className="tf-btn-primary focus-tf inline-flex">
          Team pricing and workflow
        </Link>
      </div>
    </div>
  );
}

function FullBleedSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4">{children}</div>
    </section>
  );
}

/** Live-mode home (marketplace landing). */
export function MarketplaceHome() {
  return (
    <div className="landing-page -mt-10 space-y-20 pb-4 sm:-mt-12 sm:space-y-24">
      <EditorialHomeHero />

      <FullBleedSection className="bg-tf-subtle py-16 sm:py-20">
        <SectionReveal>
          <MarketplaceStartPitch />
        </SectionReveal>
      </FullBleedSection>

      <div className="prelaunch-ledger -mx-0 space-y-0 pb-0">
        <ForTestersBand />
        <ForTeamsBand />
      </div>

      <section aria-labelledby="steps-heading" className="space-y-10">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="tf-section-label">Process</p>
            <h2 id="steps-heading" className="text-2xl font-medium tracking-tight text-tf-text">
              How a study runs
            </h2>
          </div>
        </SectionReveal>
        <ol className="grid list-none gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.index}>
              <SectionReveal delayMs={i * 60}>
                <div className="tf-card-elevated flex flex-col gap-3 p-6">
                  <span className="font-mono text-sm font-medium text-tf-accent">{step.index}</span>
                  <h3 className="text-lg font-medium text-tf-text">{step.title}</h3>
                  <p className="text-sm text-pretty text-tf-muted">{step.body}</p>
                </div>
              </SectionReveal>
            </li>
          ))}
        </ol>
      </section>

      <FullBleedSection className="border-y border-tf-border bg-tf-bg py-16 sm:py-20">
        <SectionReveal>
          <div className="space-y-6">
            <div className="max-w-2xl space-y-3">
              <p className="tf-section-label">Safety</p>
              <h2 id="vault-heading" className="text-2xl font-medium tracking-tight text-tf-text">
                Vault safety, not vibes
              </h2>
              <p className="text-pretty text-tf-muted">
                Study budgets sit in program-controlled token accounts you can verify on a Solana
                explorer. We do not commingle brand deposits in an omnibus hot wallet.
              </p>
            </div>
            <VaultIsolationDiagram />
            <p className="text-sm text-tf-muted">
              <Link
                href="/money-map"
                className="rounded text-tf-link hover:text-tf-accent-dim focus-tf"
              >
                Read the full money map
              </Link>
            </p>
          </div>
        </SectionReveal>
      </FullBleedSection>

      <FullBleedSection className="bg-tf-subtle py-16 sm:py-20">
        <SectionReveal>
          <IllustrativeQuote />
        </SectionReveal>
      </FullBleedSection>

      <section aria-labelledby="trust-heading">
        <SectionReveal>
          <HonestSocialProof />
        </SectionReveal>
      </section>
    </div>
  );
}