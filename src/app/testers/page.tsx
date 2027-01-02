import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PreLaunchCountdown } from "@/components/marketing/PreLaunchCountdown";
import { TestersWebMcp } from "@/components/marketing/TestersWebMcp";
import { TestersSteps } from "@/components/marketing/testers/TestersSteps";
import { TestersTrustGrid } from "@/components/marketing/testers/TestersTrustGrid";
import { WaitlistForm } from "@/components/marketing/WaitlistForm";
import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLaunchAtIso } from "@/lib/launch";
import { testersLandingJsonLdForPage } from "@/lib/marketing/testers-agent-descriptor";
import {
  testersLandingCopy,
  testersLandingFaq,
  testersLandingMeta,
} from "@/lib/marketing/testers-landing-copy";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: testersLandingMeta.title,
  description: testersLandingMeta.description,
  path: "/testers",
  absoluteTitle: true,
});

export default function TestersLandingPage() {
  const launchAtIso = getLaunchAtIso();
  const copy = testersLandingCopy;

  return (
    <div className="prelaunch-ledger -mx-0 pb-12">
      <JsonLd data={testersLandingJsonLdForPage()} />
      <TestersWebMcp />

      <section className="border-t-0 py-8 md:py-10" aria-labelledby="testers-hero-heading">
        <LedgerFrame className="grid gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-12">
          <div className="flex min-w-0 flex-col gap-5 lg:max-w-[36rem] lg:py-1">
            <div aria-label="Launch countdown">
              <PreLaunchCountdown launchAtIso={launchAtIso} compact />
            </div>
            <LedgerEyebrow>{copy.hero.eyebrow}</LedgerEyebrow>
            <h1 id="testers-hero-heading" className="ledger-display-h1 text-pretty">
              {copy.hero.headline}
            </h1>
            <p className="text-lg leading-relaxed text-tf-ink-2">{copy.hero.subhead}</p>
            <Suspense
              fallback={
                <div className="ledger-waitlist-card max-w-[36rem] min-h-[12rem] animate-pulse rounded-[1.125rem] bg-tf-band" />
              }
            >
              <WaitlistForm variant="testers" waitlistTitle={copy.hero.waitlistTitle} />
            </Suspense>
          </div>
          <div className="relative flex min-w-0 flex-col max-lg:min-h-0 lg:h-full">
            <div
              className="relative aspect-[16/10] w-full min-h-[13rem] overflow-hidden border border-tf-line bg-tf-band sm:min-h-[16rem] lg:min-h-0 lg:flex-1 lg:aspect-auto"
              style={{ borderRadius: "var(--tf-radius-card)" }}
            >
              <Image
                src="/images/tester-recording.png"
                alt="A tester wearing headphones while testing a Solana web app on a laptop"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </LedgerFrame>
      </section>

      <section className="ledger-section border-t border-tf-line bg-tf-paper py-14 md:py-16" aria-labelledby="testers-trust-heading">
        <LedgerFrame className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <LedgerEyebrow>{copy.trust.eyebrow}</LedgerEyebrow>
            <h2 id="testers-trust-heading" className="ledger-display-h2 text-pretty">
              {copy.trust.heading}
            </h2>
            <p className="text-lg text-tf-ink-2">{copy.trust.intro}</p>
          </div>
          <TestersTrustGrid items={copy.trust.items} />
        </LedgerFrame>
      </section>

      <section className="ledger-section py-14 md:py-16" aria-labelledby="testers-steps-heading">
        <LedgerFrame className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <LedgerEyebrow>{copy.steps.eyebrow}</LedgerEyebrow>
            <h2 id="testers-steps-heading" className="ledger-display-h2 text-pretty">
              {copy.steps.heading}
            </h2>
          </div>
          <TestersSteps items={copy.steps.items} />
        </LedgerFrame>
      </section>

      <section
        className="ledger-section border-t border-tf-line bg-tf-band py-14 md:py-16"
        aria-labelledby="testers-what-heading"
      >
        <LedgerFrame className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
          <div className="space-y-3">
            <LedgerEyebrow>{copy.whatYouTest.eyebrow}</LedgerEyebrow>
            <h2 id="testers-what-heading" className="ledger-display-h2 text-pretty">
              {copy.whatYouTest.heading}
            </h2>
            <p className="text-lg text-tf-ink-2">{copy.whatYouTest.body}</p>
          </div>
          <div className="tf-panel-raised divide-y divide-tf-line-on-white">
            <ul className="list-none">
              {copy.whatYouTest.categories.map((cat) => (
                <li key={cat.title} className="p-5 sm:p-6">
                  <h3 className="text-base font-medium text-tf-ink">{cat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-tf-ink-2">{cat.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </LedgerFrame>
      </section>

      <section className="ledger-section py-14 md:py-16" aria-labelledby="testers-who-heading">
        <LedgerFrame className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div
            className="relative aspect-[3/4] min-h-[18rem] overflow-hidden border border-tf-line bg-tf-band sm:aspect-[4/3] sm:min-h-0"
            style={{ borderRadius: "var(--tf-radius-card)" }}
          >
            <Image
              src="/marketing/brand/stage-watch-sessions.jpg"
              alt="Tester recording a desktop session with microphone and screen capture at a wooden desk"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
              style={{ objectPosition: "38% center" }}
            />
          </div>
          <div className="space-y-5">
            <LedgerEyebrow>{copy.who.eyebrow}</LedgerEyebrow>
            <h2 id="testers-who-heading" className="ledger-display-h2 text-pretty">
              {copy.who.heading}
            </h2>
            <p className="text-lg text-tf-ink-2">{copy.who.body}</p>
            <ul className="space-y-3">
              {copy.who.traits.map((trait) => (
                <li key={trait} className="flex gap-3 text-[0.97rem] leading-6 text-tf-ink">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-tf-accent-dim" aria-hidden />
                  {trait}
                </li>
              ))}
            </ul>
          </div>
        </LedgerFrame>
      </section>

      <section className="ledger-section border-t border-tf-line bg-tf-paper py-14 md:py-16" aria-labelledby="testers-faq-heading">
        <LedgerFrame className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <LedgerEyebrow>FAQ</LedgerEyebrow>
            <h2 id="testers-faq-heading" className="ledger-display-h2 text-pretty">
              {copy.faqHeading}
            </h2>
          </div>
          <FaqAccordion items={[...testersLandingFaq]} />
        </LedgerFrame>
      </section>

      <section className="ledger-section py-14 md:py-16" aria-labelledby="testers-final-cta">
        <LedgerFrame className="ledger-card mx-auto max-w-3xl space-y-6 p-8 text-center sm:p-10">
          <h2 id="testers-final-cta" className="ledger-display-h2 text-pretty">
            {copy.finalCta.heading}
          </h2>
          <p className="mx-auto max-w-xl text-lg text-tf-ink-2">{copy.finalCta.body}</p>
          <Link
            href="#waitlist"
            className="tf-btn-primary mx-auto inline-flex w-auto max-w-full px-8 focus-tf"
          >
            {copy.hero.waitlistTitle}
          </Link>
        </LedgerFrame>
      </section>
    </div>
  );
}