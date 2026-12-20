import type { Metadata } from "next";
import Link from "next/link";

import { PreLaunchPersonaBanner } from "@/components/marketing/PreLaunchPersonaBanner";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { PersonaConnectCta } from "@/components/marketing/PersonaConnectCta";
import { TrustChecklist } from "@/components/marketing/TrustChecklist";

import { isWaitlistMode } from "@/lib/launch";
import { testerPageCopy } from "@/lib/marketing/prelaunch-copy";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "For testers",
  description: descriptions.tester,
  path: "/tester",
});

const testerFaq = [
  {
    question: "How much can I earn?",
    answer:
      "Each study lists its USDC payout before you accept. You keep 100% of that amount when the brand approves; the platform fee is buyer-side and is not taken from your payout.",
  },
  {
    question: "What do I need to record?",
    answer:
      "Desktop Google Chrome, a Solana wallet, screen share, and microphone access for the session you accept.",
  },
  {
    question: "Who sees my recording?",
    answer:
      "The brand that posted the study and Trust Fund operators for support and quality. We do not sell recordings to third parties.",
  },
  {
    question: "When is USDC sent to my wallet?",
    answer:
      "After the brand approves your submission. Until then, funds stay in the study vault on-chain.",
  },
] as const;

const recordingRequirements = [
  {
    title: "Google Chrome on desktop",
    body: "Screen capture APIs we use are tuned for current Chrome desktop builds. Mobile browsers are not supported yet.",
  },
  {
    title: "Screen share permission",
    body: "Choose the display or window with the prototype or live app. Close unrelated tabs if they may show sensitive data.",
  },
  {
    title: "Microphone permission",
    body: "We capture your voice while you think aloud. Use a quiet space and mute other apps that might leak audio.",
  },
  {
    title: "Stable connection",
    body: "Upload happens after you stop recording. A dropped connection may require a retake; save locally until upload finishes.",
  },
] as const;

export default function TesterMarketingPage() {
  const waitlist = isWaitlistMode();
  const copy = testerPageCopy;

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

      <section
        aria-labelledby="earnings-heading"
        className="rounded-2xl border border-tf-border bg-tf-subtle p-6 sm:p-8"
      >
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">{copy.earnings.kicker}</p>
          <h2 id="earnings-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.earnings.heading}
          </h2>
          <p className="text-pretty text-tf-muted">
            {waitlist ? copy.earnings.bodyWaitlist : copy.earnings.bodyLive}
          </p>
          {!waitlist ? (
            <p className="text-sm text-tf-muted">
              Ready to browse live studies?{" "}
              <Link href="/tester/feed" className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
                Open the tester feed
              </Link>{" "}
              after you connect and sign in.
            </p>
          ) : (
            <p className="text-sm text-tf-muted">
              <Link href="/#waitlist" className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
                Join the waitlist
              </Link>{" "}
              on the home page for launch email.
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="recording-heading" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">Recording</p>
          <h2 id="recording-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.recordingHeading}
          </h2>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {recordingRequirements.map((item) => (
            <li key={item.title} className="tf-card-elevated space-y-2 p-5">
              <h3 className="font-medium text-tf-text">{item.title}</h3>
              <p className="text-sm text-pretty text-tf-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="privacy-heading" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">Privacy</p>
          <h2 id="privacy-heading" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.privacy.heading}
          </h2>
          <p className="text-pretty text-tf-muted">{copy.privacy.body}</p>
        </div>
      </section>

      <TrustChecklist heading="Participate with confidence" />

      <section aria-labelledby="tester-faq" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="tf-section-label">FAQ</p>
          <h2 id="tester-faq" className="text-2xl font-medium tracking-tight text-tf-text">
            {copy.faqHeading}
          </h2>
        </div>
        <FaqAccordion items={[...testerFaq]} />
      </section>

      <section aria-labelledby="tester-cta">
        <h2 id="tester-cta" className="sr-only">
          Connect wallet
        </h2>
        <PersonaConnectCta persona="tester" />
      </section>
    </article>
  );
}