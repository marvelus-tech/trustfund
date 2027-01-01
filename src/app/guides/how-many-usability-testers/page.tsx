import type { Metadata } from "next";
import Link from "next/link";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import {
  GuideArticleChrome,
  GuideInternalLinks,
  GuideTable,
} from "@/components/guides/GuideArticleChrome";
import { SAMPLE_SIZE_TOC } from "@/lib/guides/toc";
import { pageMeta } from "@/lib/seo";

const GUIDE_PATH = "/guides/how-many-usability-testers";

const metaDescription =
  "How many users for usability testing: why five participants often suffice, when Solana and DeFi studies need ten, and how to schedule follow-up rounds.";

export const metadata: Metadata = pageMeta({
  title: "How Many Testers Do You Need for a Usability Study? | nTrust",
  description: metaDescription,
  path: GUIDE_PATH,
  absoluteTitle: true,
});

const faqItems = [
  {
    question: "How many users for usability testing on one flow?",
    answer:
      "Five participants usually find most usability problems on a single path, per Nielsen Norman Group research. Use ten when you study retention, compare variants, or recruit DeFi power users for complex trading flows on Solana.",
  },
  {
    question: "What is the usability testing sample size for crypto wallets?",
    answer:
      "Start with five real Solana users for wallet connect, first swap, or one Blink journey. Add five more when you test separate segments such as newcomers versus active traders, or when tasks span multiple devices or wallets.",
  },
  {
    question: "Should I run one big study or several small rounds?",
    answer:
      "Several rounds of five beat one round of fifteen for shipping speed. Fix blockers, redeploy, and recruit a fresh quintet so you are not watching repeat users who already learned your quirks.",
  },
  {
    question: "Does the nTrust study planner pick sample size?",
    answer:
      "Yes. The planner suggests five testers by default and ten when the goal is retention or the segment is DeFi power users, matching the recommendedSampleSize helper in the study planner templates library.",
  },
  {
    question: "When is five not enough?",
    answer:
      "Book more when you compare two live designs, measure retention over multiple sessions, need statistical confidence on survey scores, or must cover several countries with different wallet brands.",
  },
];

export default function HowManyUsabilityTestersGuidePage() {
  return (
    <GuideArticleChrome
      guidePath={GUIDE_PATH}
      breadcrumbLabel="Sample size"
      breadcrumbJsonName="How many testers do you need for a usability study?"
      headline="How many testers do you need for a usability study?"
      metaDescription={metaDescription}
      directAnswer={
        <>
          For most single-flow usability studies, five participants is enough to surface the majority of
          serious issues. Increase to ten when you study retention, target DeFi power users, or compare
          two experiences. Schedule multiple rounds of five after you ship fixes instead of one oversized
          batch.
        </>
      }
      faqItems={faqItems}
      tocItems={SAMPLE_SIZE_TOC}
    >
      <section id="five-users" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">The classic five-user guidance</h2>
        <p className="text-tf-ink-2">
          Jakob Nielsen summarized years of evidence in{" "}
          <a
            href="https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/"
            className="text-tf-accent-dim hover:underline focus-tf"
            rel="noopener noreferrer"
          >
            Why You Only Need to Test with 5 Users
          </a>{" "}
          on Nielsen Norman Group. The curve of discovered usability problems rises steeply with the
          first few people and flattens after roughly five. You are not proving statistical significance;
          you are finding the defects that block completion.
        </p>
        <p className="text-tf-ink-2">
          That guidance assumes one coherent persona and one primary task path. It still applies to
          Solana onboarding when everyone attempts the same connect, fund, and first sign sequence.
          Document which flow you scoped so stakeholders do not ask for twenty testers out of habit.
        </p>
        <p className="text-tf-ink-2">
          Treat that article as the default for discovery work; the exceptions below are when your study
          goal or audience pushes you to ten.
        </p>
      </section>

      <section id="more-than-five" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">When crypto products need more than five</h2>
        <p className="text-tf-ink-2">
          DeFi power-user flows add risk labels, routing, and position management that newcomers never
          touch. Retention studies ask people to return after a day or a week, which is closer to
          longitudinal research than a single task test. Multiple wallets or devices multiply variants:
          Phantom in a desktop browser today, Solflare tomorrow, mobile wallet deep links next sprint.
        </p>
        <p className="text-tf-ink-2">
          Separate segments should not share one sample of five. If half your testers are newcomers and
          half are active swappers, you effectively have two studies with two and a half users each,
          which is too thin. Split the budget into two quintets instead.
        </p>
        <p className="text-tf-ink-2">
          The nTrust study planner encodes this split: recommendedSampleSize returns ten when the goal
          is retention or the user segment is DeFi power users, otherwise five. Open the{" "}
          <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
            study planner
          </Link>{" "}
          with your actual goal instead of guessing.
        </p>
      </section>

      <section id="decision-table" className="space-y-4">
        <h2 className="text-2xl font-medium text-tf-ink">Decision table</h2>
        <GuideTable>
          <thead>
            <tr className="border-b border-tf-line bg-tf-band">
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Situation
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Suggested testers
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Why
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tf-line">
            <tr>
              <td className="px-4 py-3">One wallet connect and first transaction</td>
              <td className="px-4 py-3 font-medium text-tf-ink">5</td>
              <td className="px-4 py-3">Single path, classic NN/g curve</td>
            </tr>
            <tr>
              <td className="px-4 py-3">DEX swap or Blink with capped amounts</td>
              <td className="px-4 py-3 font-medium text-tf-ink">5</td>
              <td className="px-4 py-3">One primary task script</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Retention or second-session tasks</td>
              <td className="px-4 py-3 font-medium text-tf-ink">10</td>
              <td className="px-4 py-3">Matches retention goal in study planner</td>
            </tr>
            <tr>
              <td className="px-4 py-3">DeFi power users on perps or routing</td>
              <td className="px-4 py-3 font-medium text-tf-ink">10</td>
              <td className="px-4 py-3">Matches defi_power_user segment rule</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Two UI variants in one release</td>
              <td className="px-4 py-3 font-medium text-tf-ink">5 per variant</td>
              <td className="px-4 py-3">Do not split one quintet across designs</td>
            </tr>
            <tr>
              <td className="px-4 py-3">Post-fix verification after blockers shipped</td>
              <td className="px-4 py-3 font-medium text-tf-ink">5 new users</td>
              <td className="px-4 py-3">Fresh eyes, new round</td>
            </tr>
          </tbody>
        </GuideTable>
      </section>

      <section id="discovery" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Discovery versus confidence studies</h2>
        <p className="text-tf-ink-2">
          The usability testing sample size debate mixes two goals. Discovery studies hunt for blockers
          and only need a handful of users. Confidence studies try to measure how common an issue is or
          compare metrics between variants, which needs larger samples and survey rigor. Nielsen five-user
          guidance targets discovery. Do not use it to justify skipping analytics after launch.
        </p>
        <p className="text-tf-ink-2">
          Solana teams often run discovery on wallet flows weekly and reserve larger surveys for messaging
          tests where percentages matter to marketing.
        </p>
      </section>

      <section id="examples" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Examples by product surface</h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>NFT mint landing without wallet: five users on copy and layout.</li>
          <li>First mobile deeplink into Phantom: five per wallet brand if budgets allow.</li>
          <li>Perps workspace with margin labels: ten DeFi power users.</li>
          <li>Return visit notification settings: ten with retention goal in planner.</li>
          <li>Blink action from X post: five focused on trust and outcome verification.</li>
        </ul>
      </section>

      <section id="time-budget" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Budget time, not just headcount</h2>
        <p className="text-tf-ink-2">
          Five sessions at twenty five minutes each still need review time, tagging, and tickets. Plan at
          least one working day for synthesis after five recordings. Ten sessions need two days or a
          dedicated reviewer. Smaller rounds keep engineering cycles tight.
        </p>
      </section>

      <section id="rounds" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Recruit for rounds, not one mega batch</h2>
        <p className="text-tf-ink-2">
          Fifteen testers in one week sound thorough but produce fifteen similar videos before engineers
          merge fixes. Instead, run five testers, fix the top blockers, deploy, and recruit five new
          people. Each round takes less calendar time than debating priorities without recordings.
        </p>
        <p className="text-tf-ink-2">
          Keep scripts stable within a round. If you change tasks mid-recruit, split the data and label
          rounds in your research log. The{" "}
          <Link href="/guides/solana-user-testing" className="text-tf-accent-dim hover:underline focus-tf">
            Solana user testing guide
          </Link>{" "}
          walks through reading results between rounds.
        </p>
      </section>

      <section id="quality" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Pair sample size with recruiting quality</h2>
        <p className="text-tf-ink-2">
          Ten random signups who never used Solana will teach you less than five screened swappers.
          Sample size does not fix bad recruiting. See{" "}
          <Link
            href="/guides/find-beta-testers-solana-app"
            className="text-tf-accent-dim hover:underline focus-tf"
          >
            find beta testers for a Solana app
          </Link>{" "}
          for channel choice and screeners.
        </p>
        <p className="text-tf-ink-2">
          When you need a panel vendor, compare platforms in{" "}
          <Link
            href="/guides/usertesting-alternatives-crypto"
            className="text-tf-accent-dim hover:underline focus-tf"
          >
            UserTesting and Maze alternatives for crypto teams
          </Link>
          .
        </p>
      </section>

      <section id="stakeholders" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Stakeholder questions you can answer with five users</h2>
        <p className="text-tf-ink-2">
          Product leads often ask whether five is statistically valid. Frame the answer in risk reduction:
          you will learn whether real people can finish the first transaction, where they hesitate, and
          which copy they mistrust. You will not learn exact conversion lift. That distinction keeps
          leadership aligned on what to expect from qualitative sample sizes.
        </p>
        <p className="text-tf-ink-2">
          Share a highlight reel of three clips plus a ranked issue list. Stakeholders remember video
          better than a spreadsheet of severity scores from a single afternoon of review.
        </p>
      </section>

      <section id="international" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">International and accessibility considerations</h2>
        <p className="text-tf-ink-2">
          If you serve multiple locales, five users per language cluster is safer than five total. Wallet
          Wallet UI differs by region, and support docs may not translate signer warnings. Accessibility
          studies for keyboard navigation and screen readers also deserve their own quintet instead of a
          token participant who happens to use a keyboard once.
        </p>
      </section>

      <section id="analytics" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">When analytics and usability work together</h2>
        <p className="text-tf-ink-2">
          Analytics show where drops happen; recordings show why. Use five users when the funnel flags a
          cliff but tickets lack narrative. Use ten when retention goals need stories from second sessions,
          not only first-click mysteries.
        </p>
        <p className="text-tf-ink-2">
          After each round, log which issues you expected from data versus which surprised you. Over time
          your team calibrates when to trust dashboards alone and when to book testers immediately.
        </p>
      </section>

      <section id="reporting" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Reporting sample size to leadership</h2>
        <p className="text-tf-ink-2">
          Put the number in the study title: Five-user discovery, swap flow, week twelve. Note the segment
          and environment such as devnet with capped amounts. When you escalate to ten users, explain the
          retention or DeFi power user reason from the planner so finance and product agree before
          recruiting starts.
        </p>
        <p className="text-tf-ink-2">
          Attach the decision table row you used so the next team running a similar study inherits the
          rationale instead of relitigating headcount from scratch.
        </p>
        <p className="text-tf-ink-2">
          If leadership still wants a bigger number, propose two structured rounds of five with a build in
          between. That usually costs less than a single unfocused dozen and ships fixes sooner.
        </p>
        <p className="text-tf-ink-2">
          Record the planner goal and segment in your brief so sample size stays tied to evidence instead
          of habit.
        </p>
      </section>

      <section id="plan" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Plan the study</h2>
        <p className="text-tf-ink-2">
          Lock tasks, segment, and count in the study planner, then save scope on the{" "}
          <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
            brand waitlist
          </Link>{" "}
          when you want nTrust to run recruitment and review after launch.
        </p>
        <GuideInternalLinks />
      </section>

      <section id="faq" className="space-y-4">
        <h2 className="text-2xl font-medium text-tf-ink">FAQ</h2>
        <FaqAccordion items={faqItems} />
      </section>
    </GuideArticleChrome>
  );
}