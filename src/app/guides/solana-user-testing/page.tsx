import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/JsonLd";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { descriptions, pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Solana user testing guide",
  description: descriptions.studyPlannerGuide,
  path: "/guides/solana-user-testing",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to run Solana user testing with nTrust",
  description: "Plan remote usability sessions with vetted Solana users and USDC-backed studies.",
  step: [
    {
      "@type": "HowToStep",
      name: "Scope the flow",
      text: "Pick the product surface, goal, and screener for vetted Solana users.",
    },
    {
      "@type": "HowToStep",
      name: "Draft tasks",
      text: "Write 5 to 7 observation tasks without leading wording or unsafe prompts.",
    },
    {
      "@type": "HowToStep",
      name: "Set sample size",
      text: "Start with 5 testers for one flow or 10 when comparing segments.",
    },
    {
      "@type": "HowToStep",
      name: "Launch on nTrust",
      text: "Join the brand waitlist with your scope pre-filled, then fund an isolated vault per study at launch.",
    },
  ],
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How many Solana testers do I need?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use 5 vetted Solana users for a first pass on one flow. Use 10 when comparing two flows or segments.",
      },
    },
    {
      "@type": "Question",
      name: "What should I record?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Run unmoderated desktop Chrome sessions with screen and microphone capture. Pin friction moments during review.",
      },
    },
  ],
};

export default function SolanaUserTestingGuidePage() {
  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={[jsonLd, faqJsonLd]} />
      <LedgerFrame className="prose-ledger max-w-3xl space-y-8 py-8">
        <header className="space-y-3">
          <h1 className="ledger-display-h1">How do I user test a Solana product?</h1>
          <p className="text-lg text-tf-ink-2">
            Run short remote sessions with vetted Solana users, record screen and voice in desktop Chrome, and review
            submissions before USDC moves from your study vault.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">What method works on chain products?</h2>
          <p className="text-tf-ink-2">
            Unmoderated remote tests fit wallet flows best. Give 5 to 7 tasks, cap risky funds, and ask testers to think
            aloud while they connect, sign, and confirm.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">How many testers should I book?</h2>
          <p className="text-tf-ink-2">
            Five vetted Solana users surface most issues on a single flow. Book ten when you compare onboarding versus
            retention paths or two UI variants.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">What belongs in the screener?</h2>
          <p className="text-tf-ink-2">
            Confirm recent on-chain activity, wallet comfort, and product familiarity. Match active traders for DEX and
            perps flows; allow devnet or capped amounts for newer users.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">Try the planner</h2>
          <p className="text-tf-ink-2">
            Use the{" "}
            <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
              study planner
            </Link>{" "}
            for tasks, sample size, and an all-in USDC estimate, or start from a{" "}
            <Link href="/templates/dex-swap-test-script" className="text-tf-accent-dim hover:underline focus-tf">
              template script
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">Join the brand waitlist</h2>
          <p className="text-tf-ink-2">
            Pre-launch teams can save a scoped study on the{" "}
            <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
              brand waitlist
            </Link>{" "}
            while vault funding is rolling out.
          </p>
        </section>
      </LedgerFrame>
    </div>
  );
}