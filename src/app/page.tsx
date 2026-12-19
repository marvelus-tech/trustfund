import type { Metadata } from "next";
import Link from "next/link";

import { HonestSocialProof } from "@/components/marketing/HonestSocialProof";
import { IllustrativeQuote } from "@/components/marketing/IllustrativeQuote";
import { LandingCtaPanel } from "@/components/marketing/LandingCtaPanel";
import { ProductHeroMock } from "@/components/marketing/ProductHeroMock";
import { VaultIsolationDiagram } from "@/components/marketing/VaultIsolationDiagram";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Trust Fund | USDC usability studies on Solana",
  description: descriptions.home,
  path: "/",
  absoluteTitle: true,
});

const steps = [
  {
    index: "01",
    title: "Fund",
    body: "Post tasks and move USDC from your wallet into that study's on-chain vault. No pooled treasury.",
  },
  {
    index: "02",
    title: "Record",
    body: "Testers connect a wallet, share screen and microphone, and walk through your prototype or live URL.",
  },
  {
    index: "03",
    title: "Approve",
    body: "Review recordings in the app. Approved submissions release USDC from the vault to the tester. Fee on payout only.",
  },
] as const;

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

export default function HomePage() {
  return (
    <div className="landing-page space-y-20 pb-4 sm:space-y-24">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
        <div className="landing-reveal min-w-0 space-y-6">
          <p className="tf-section-label">
            Solana-native · USDC · Per-study vaults
          </p>
          <h1 className="max-w-xl text-balance text-4xl font-medium leading-[1.1] tracking-tight text-tf-text sm:text-5xl">
            User research money that stays in its lane.
          </h1>
          <p className="max-w-lg text-pretty text-lg text-tf-muted">
            Trust Fund is a two-sided market for unmoderated remote tests. Brands lock study
            budgets in isolated vaults. Testers ship screen and mic recordings and earn USDC when
            you approve.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/brand/studies/new" className="tf-btn-primary focus-tf">
              Post a study
            </Link>
            <Link href="/tester" className="tf-btn-secondary focus-tf">
              Explore studies
            </Link>
            <Link
              href="/how-it-works"
              className="rounded px-1 text-sm text-tf-link hover:text-tf-accent-dim focus-tf"
            >
              How it works
            </Link>
          </div>
        </div>
        <div className="landing-reveal landing-reveal-delay space-y-5">
          <ProductHeroMock />
          <LandingCtaPanel />
        </div>
      </section>

      <FullBleedSection className="bg-tf-subtle py-16 sm:py-20">
        <SectionReveal>
          <div className="space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="tf-section-label">Audience</p>
              <h2 id="audiences-heading" className="text-2xl font-medium tracking-tight text-tf-text">
                Built for brands and testers
              </h2>
              <p className="text-pretty text-tf-muted">
                Same chain, same USDC rails, different jobs. Pick the path that matches your wallet.
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <article className="tf-card-elevated flex min-h-[280px] flex-col gap-4 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-tf-accent/20 bg-tf-accent/5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M4 18h16M6 14l3-8h6l3 8M9 10h6"
                      stroke="var(--tf-accent)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-tf-text">For brands</h3>
                <ul className="list-disc space-y-2 pl-5 text-sm text-tf-muted">
                  <li>Fund each usability study into its own vault, not a shared slush fund.</li>
                  <li>Review screen and microphone recordings before any payout.</li>
                  <li>Transparent platform fee charged on payout, not on deposit.</li>
                </ul>
                <div className="mt-auto pt-2">
                  <Link href="/brand" className="tf-btn-secondary focus-tf inline-flex">
                    For brands
                  </Link>
                </div>
              </article>
              <article className="tf-card-elevated flex min-h-[280px] flex-col gap-4 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-tf-accent/20 bg-tf-accent/5">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <rect
                      x="5"
                      y="3"
                      width="14"
                      height="18"
                      rx="2"
                      stroke="var(--tf-accent)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M9 8h6M9 12h4"
                      stroke="var(--tf-accent)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-tf-text">For testers</h3>
                <ul className="list-disc space-y-2 pl-5 text-sm text-tf-muted">
                  <li>Connect a Solana wallet and browse open studies.</li>
                  <li>Record desktop sessions with browser screen and mic capture.</li>
                  <li>Receive USDC when the brand approves your submission.</li>
                </ul>
                <div className="mt-auto pt-2">
                  <Link href="/tester" className="tf-btn-secondary focus-tf inline-flex">
                    For testers
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </SectionReveal>
      </FullBleedSection>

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
                href="/how-it-works#money-map"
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
