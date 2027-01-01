import type { Metadata } from "next";
import Link from "next/link";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { GUIDES_HUB_PATH } from "@/lib/guides/catalog";
import { pageMeta } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { STUDY_TEMPLATE_SCRIPTS } from "@/lib/study-planner/template-scripts";

const GUIDE_PATH = "/guides/solana-user-testing";

const metaDescription =
  "How to user test a Solana wallet, dApp or DeFi product: pick a method, find real Solana users, write tasks and a screener, and read the results.";

export const metadata: Metadata = pageMeta({
  title: "How to User Test a Solana Product: A Practical Guide | nTrust",
  description: metaDescription,
  path: GUIDE_PATH,
  absoluteTitle: true,
});

const templateLinks = STUDY_TEMPLATE_SCRIPTS.map((t) => ({
  href: `/templates/${t.slug}`,
  label: t.title.replace(/ test script$/i, " script"),
}));

const faqItems = [
  {
    question: "What is solana user testing?",
    answer:
      "It is remote usability research where people who already use Solana wallets try your product on desktop Chrome, follow written tasks, and record their screen and voice. You review recordings before you treat feedback as ship-ready.",
  },
  {
    question: "How many users for usability testing on one flow?",
    answer:
      "Book five real Solana users for a single journey such as wallet connect, first swap, or one Blink action. Book ten when you study retention, compare two variants, or need DeFi power users for perps or advanced routing.",
  },
  {
    question: "How do I find beta testers who actually use Solana?",
    answer:
      "Use a short screener, clear time estimate, and a recruiting channel matched to your audience: ecosystem communities, partner Discords, creator lists, or a panel built for web3 user testing. Cold DMs without context convert poorly compared with a single post that explains the task and incentive.",
  },
  {
    question: "Should I run moderated or remote usability testing?",
    answer:
      "Remote unmoderated sessions scale better for wallet flows because people use their own extensions, saved addresses, and security habits. Save live calls for probing distrust after you already have baseline recordings.",
  },
  {
    question: "What belongs in a usability testing script?",
    answer:
      "Five to seven outcome-based tasks, a cap on risky actions, and a post-task question. Avoid leading language and jargon your marketing team uses but newcomers do not. Start from a template, then audit wording in the study planner.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "How do I user test a Solana product?",
  description: metaDescription,
  author: { "@type": "Organization", name: SITE_NAME },
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  },
  mainEntityOfPage: `${SITE_URL}${GUIDE_PATH}`,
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
      name: "How to user test a Solana product",
      item: `${SITE_URL}${GUIDE_PATH}`,
    },
  ],
};

export default function SolanaUserTestingGuidePage() {
  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={[articleJsonLd, breadcrumbJsonLd, faqJsonLd]} />
      <LedgerFrame className="prose-ledger max-w-3xl space-y-10 py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-tf-ink-3">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={GUIDES_HUB_PATH} className="text-tf-accent-dim hover:underline focus-tf">
                Guides
              </Link>
            </li>
            <li aria-hidden className="text-tf-ink-3">
              /
            </li>
            <li className="text-tf-ink-2">Solana user testing</li>
          </ol>
        </nav>

        <header className="space-y-4">
          <h1 className="ledger-display-h1">How do I user test a Solana product?</h1>
          <p className="text-lg leading-relaxed text-tf-ink-2">
            Solana user testing means watching real users connect a wallet, read risk, sign transactions,
            and recover from errors before you ship. This guide covers method choice, recruitment, task
            design, and how to read recordings for dapp usability testing without guessing in internal
            dogfooding alone.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">
            Why Solana products need testing with real users
          </h2>
          <p className="text-tf-ink-2">
            Teams often ask whether anyone outside the office has tried the build. Internal wallets are
            pre-funded, extensions are pre-installed, and everyone knows where the devnet faucet lives.
            That hides onboarding bugs that show up the first time a user must install an extension, approve
            a new site, or interpret slippage on a live router.
          </p>
          <p className="text-tf-ink-2">
            Crypto user testing also catches trust problems: unclear custody, surprise sign popups, and
            labels that mix L1, token, and app state. A feedback button that only appears after wallet
            connect will never hear from people who bounced on step one. Skipping structured sessions
            usually costs weeks of reactive fixes in support channels and public threads.
          </p>
          <p className="text-tf-ink-2">
            Web3 user testing does not require a research lab. Short remote recordings from people who
            match your target segment beat another round of opinion in Slack.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">Choose a testing method</h2>
          <p className="text-tf-ink-2">
            For most Solana dApps, remote usability testing is the default. Send a link, ask testers to
            use their own desktop Chrome profile, and capture screen plus microphone while they think
            aloud. They keep familiar wallet settings, which matters when you test autofill, hardware
            wallet flows, or password managers.
          </p>
          <p className="text-tf-ink-2">
            Moderated sessions help when you explore a new mental model, such as portfolio netting or
            cross-program permissions. Run them after unmoderated baselines so you know which screens
            already confuse people. Hallway tests with coworkers are useful for copy typos, not for
            wallet onboarding testing with fresh accounts.
          </p>
          <p className="text-tf-ink-2">
            Pair qualitative tasks with a few survey questions on confidence and likelihood to return.
            Numbers alone will not explain why someone refused to sign, but they help prioritize fixes
            after you tag recording moments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">
            Where to find real Solana users to test
          </h2>
          <p className="text-tf-ink-2">
            Recruiting is the bottleneck. Posts that explain the time box, device requirement, and what
            you will ask them to do outperform hundreds of cold DMs that only contain a form link. Teams
            report sending two hundred messages and seeing a handful of signups when the offer lacks
            context or looks like spam.
          </p>
          <p className="text-tf-ink-2">
            Good channels include ecosystem communities aligned with your product, partner project
            Discords with mod approval, newsletters that reach active swappers, and creators whose
            audience already trades on chain. For how to find beta testers with the right activity level,
            write a screener that asks about recent transactions, wallet type, and comfort with devnet or
            small capped mainnet actions.
          </p>
          <p className="text-tf-ink-2">
            Enterprise usability panels built for marketing sites often miss wallet users or assume annual
            contracts meant for SaaS landing pages. Look for recruiting that understands on-chain
            products, or run your own panel with clear documentation and a simple completion reward.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">How many testers to book</h2>
          <p className="text-tf-ink-2">
            For one critical flow, book five real Solana users. That sample size surfaces most
            usability issues on a single path, such as connect, fund, swap, or confirm a Blink. The
            same rule appears in the nTrust study planner logic: five unless the goal is retention or
            the segment is DeFi power users.
          </p>
          <p className="text-tf-ink-2">
            Book ten testers when you compare onboarding versus retention journeys, run an A/B layout,
            or need experienced perps and routing users who will stress risk labels. If you are unsure,
            open the{" "}
            <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
              study planner
            </Link>{" "}
            and align product type, goal, and segment; the suggested count follows that ruleset.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">
            Write tasks testers can follow
          </h2>
          <p className="text-tf-ink-2">
            A usability testing script should read like instructions a friend could follow without you
            in the room. Use five to seven tasks, each ending with an observable outcome: connected
            wallet, submitted swap, opened position, or completed KYC-free onboarding step. Tell people
            what they may spend or simulate, and forbid seed phrases on camera.
          </p>
          <p className="text-tf-ink-2">
            Start from a template, then edit names, tokens, and risk copy to match your app:
          </p>
          <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
            {templateLinks.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="text-tf-accent-dim hover:underline focus-tf">
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-tf-ink-2">
            Avoid leading tasks such as “Click the obvious green button.” Ask what they expected at each
            confirmation step instead. Audit wording in the study planner before you publish the final
            script to testers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">Screen for the right testers</h2>
          <p className="text-tf-ink-2">
            Match the screener to the surface you are testing. DEX and perps studies need people who
            swapped or traded recently and who recognize price impact, margin, and liquidation language.
            Wallet onboarding tests should include newcomers and returnees who have not used your brand
            before.
          </p>
          <p className="text-tf-ink-2">
            Ask about wallet type, browser, and geography if latency matters. Filter bots and farmers with
            a short free-text question about their last on-chain action. Keep the screener under two
            minutes so completion stays high.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">
            Test onboarding and the first transaction
          </h2>
          <p className="text-tf-ink-2">
            The first session is where products win or lose. Record from landing through first successful
            transaction, even if your long-term value is analytics or social features. Note every wallet
            popup, rejected signature, and retry. Wallet onboarding testing should include a user who
            has not pre-approved your domain in Phantom or Solflare.
          </p>
          <p className="text-tf-ink-2">
            For Blinks and Actions, capture the moment someone opens an external link, predicts what
            will happen on chain, and verifies the outcome in their wallet history. For DeFi, include
            reading risk labels aloud before sign. Those steps reveal copy that experts skim.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">
            Read results and decide what to fix
          </h2>
          <p className="text-tf-ink-2">
            Review recordings in one sitting per study. Tag timestamps when someone hesitates, misclicks,
            or voices distrust. Cluster issues by severity: blockers that prevent the first transaction,
            speed bumps that add friction, and polish items.
          </p>
          <p className="text-tf-ink-2">
            Ship blockers before you chase aesthetic debates. If three of five testers miss the same fee
            line, treat it as a design problem, not user error. Bring short clips to engineering standup
            so debates reference behavior, not assumptions.
          </p>
          <p className="text-tf-ink-2">
            Write a one-page summary with the top three fixes, links to timestamps, and owners. That habit
            keeps dapp usability testing from ending as a folder of videos no one revisits.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink">Plan your study</h2>
          <p className="text-tf-ink-2">
            Turn this outline into a scoped study with tasks, sample size, and a handoff for your team.
            The{" "}
            <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
              study planner
            </Link>{" "}
            drafts scope text you can paste into a brief. When you are ready to run on nTrust, save the
            plan on the{" "}
            <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
              brand waitlist
            </Link>{" "}
            so recruiting and recordings stay tied to the same checklist.
          </p>
          <p className="text-tf-ink-2">
            Browse the{" "}
            <Link href={GUIDES_HUB_PATH} className="text-tf-accent-dim hover:underline focus-tf">
              guides hub
            </Link>{" "}
            for script templates and the planner entry point in one place.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-medium text-tf-ink">FAQ</h2>
          <FaqAccordion items={faqItems} />
        </section>
      </LedgerFrame>
    </div>
  );
}