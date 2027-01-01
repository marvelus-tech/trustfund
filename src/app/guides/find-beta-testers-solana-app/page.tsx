import type { Metadata } from "next";
import Link from "next/link";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import {
  GuideArticleChrome,
  GuideInternalLinks,
  GuideTable,
} from "@/components/guides/GuideArticleChrome";
import { FIND_BETA_TESTERS_TOC } from "@/lib/guides/toc";
import { pageMeta } from "@/lib/seo";

const GUIDE_PATH = "/guides/find-beta-testers-solana-app";

const metaDescription =
  "How to find beta testers for a Solana app: recruiting channels, screening for real wallet users, and posts that beat cold DMs.";

export const metadata: Metadata = pageMeta({
  title: "How to Find Beta Testers for a Solana App | nTrust",
  description: metaDescription,
  path: GUIDE_PATH,
  absoluteTitle: true,
});

const faqItems = [
  {
    question: "How to find beta testers for an app on Solana?",
    answer:
      "Post one clear offer in a community your users already use, link a short screener, and cap the time commitment. Discord, Reddit, X, hackathons, your own waitlist, and specialist panels each trade speed against quality. Avoid hundreds of identical DMs with bare form links.",
  },
  {
    question: "Where do solana beta testers actually respond?",
    answer:
      "Threads that explain what you are building, what wallet actions are required, and what testers get for finishing beat untargeted outreach. Ecosystem Discords with mod approval, builder communities, and your product waitlist usually outperform random wallet lists.",
  },
  {
    question: "How do I recruit beta testers without paying everyone?",
    answer:
      "Unpaid volunteers can work for early access if respect their time: short sessions, devnet or capped actions, and visible credit. Unpaid community testers churn when tasks feel vague or feedback disappears into a void, so close the loop with what you changed.",
  },
  {
    question: "How do I screen web3 beta testers?",
    answer:
      "Ask wallet type, recent on-chain activity in plain language, and comfort signing transactions. Add one free-text prompt about their last swap or mint. Reject rushed answers and accounts that cannot complete a five minute wallet check on video.",
  },
  {
    question: "Should I use a paid tester panel?",
    answer:
      "Panels save time when you need screened participants on a deadline and cannot nurture your own list yet. Confirm the panel allows live wallet extensions in a desktop browser and supports screen recording through signer popups, not only marketing site clicks.",
  },
];

export default function FindBetaTestersSolanaAppGuidePage() {
  return (
    <GuideArticleChrome
      guidePath={GUIDE_PATH}
      breadcrumbLabel="Find beta testers"
      breadcrumbJsonName="How to find beta testers for a Solana app"
      headline="How to find beta testers for a Solana app"
      metaDescription={metaDescription}
      directAnswer={
        <>
          To find beta testers for a Solana app, publish one recruiting post with a screener link
          instead of sending hundreds of cold DMs. Target channels where real Solana users already
          talk about wallets and swaps, verify wallet activity, and reward completion with respect,
          access, or a panel payout so feedback stays specific.
        </>
      }
      faqItems={faqItems}
      tocItems={FIND_BETA_TESTERS_TOC}
    >
      <section id="cold-dms" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Why cold DMs fail for Solana apps</h2>
        <p className="text-tf-ink-2">
          Founders often report sending two hundred plus messages and seeing only a handful of
          signups. The message usually lacks context: no product summary, no time estimate, no
          explanation of wallet risk, and a generic Typeform link. Recipients assume spam or farming.
        </p>
        <p className="text-tf-ink-2">
          Teams also say they would rather get real users on the product than keep polishing in
          isolation. Internal demos miss extension installs, blocked popups, and the fear users feel
          at their first signature. You need people outside the team who match your segment and will
          narrate confusion on camera.
        </p>
        <p className="text-tf-ink-2">
          Another common thread: builders want real users to tell them what sucks before launch. That
          only happens when recruiting respects their time and you ask for concrete wallet tasks, not
          vague opinions in a group chat.
        </p>
      </section>

      <section id="channels" className="space-y-4">
        <h2 className="text-2xl font-medium text-tf-ink">Compare recruiting channels</h2>
        <p className="text-tf-ink-2">
          Use this table to choose how you will recruit beta testers for app studies this week. Scores
          are practical ratings for Solana wallet products, not universal truths.
        </p>
        <GuideTable>
          <thead>
            <tr className="border-b border-tf-line bg-tf-band">
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Channel
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Speed
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Tester quality
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Screening
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-tf-ink">
                Your time cost
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tf-line">
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">Discord (ecosystem or partner)</td>
              <td className="px-4 py-3">Medium</td>
              <td className="px-4 py-3">High if topic fits</td>
              <td className="px-4 py-3">Good with mod rules + screener</td>
              <td className="px-4 py-3">High (relationship + follow-up)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">Reddit (focused subs)</td>
              <td className="px-4 py-3">Medium</td>
              <td className="px-4 py-3">Mixed</td>
              <td className="px-4 py-3">Moderate</td>
              <td className="px-4 py-3">Medium (watch rules)</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">X / creators</td>
              <td className="px-4 py-3">Fast burst</td>
              <td className="px-4 py-3">Mixed</td>
              <td className="px-4 py-3">Weak unless screener</td>
              <td className="px-4 py-3">Low post, high moderation</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">Hackathons and builder groups</td>
              <td className="px-4 py-3">Slow cycle</td>
              <td className="px-4 py-3">High technical depth</td>
              <td className="px-4 py-3">Good in person or Slack</td>
              <td className="px-4 py-3">High events cost</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">Your waitlist</td>
              <td className="px-4 py-3">Depends on list size</td>
              <td className="px-4 py-3">High intent</td>
              <td className="px-4 py-3">Excellent</td>
              <td className="px-4 py-3">Low per send</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-tf-ink">Paid tester panel</td>
              <td className="px-4 py-3">Fast</td>
              <td className="px-4 py-3">High if panel fits web3</td>
              <td className="px-4 py-3">Built-in screeners</td>
              <td className="px-4 py-3">Low ops, budget line</td>
            </tr>
          </tbody>
        </GuideTable>
      </section>

      <section id="unpaid-churn" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Why unpaid community testers churn</h2>
        <p className="text-tf-ink-2">
          Volunteers leave when the task is unclear, the build breaks silently, or their notes vanish.
          Shallow feedback like looks fine without a recording gives you nothing to prioritize.
          Unpaid programs work when you publish a narrow scope, keep sessions under thirty minutes,
          and show a changelog of fixes credited to testers.
        </p>
        <p className="text-tf-ink-2">
          Rotate slots instead of reusing the same five friends. Fresh eyes catch onboarding bugs
          power users no longer see. Pair community recruiting with a{" "}
          <Link href="/guides/solana-user-testing" className="text-tf-accent-dim hover:underline focus-tf">
            structured usability study
          </Link>{" "}
          so feedback is comparable session to session.
        </p>
      </section>

      <section id="screening" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Screen for real Solana users</h2>
        <p className="text-tf-ink-2">
          Self-reported usage plus light wallet history beats trusting a checkbox that says active
          degen. Ask which wallet they use daily, whether they traded or swapped in the last thirty
          days, and which network they expect (mainnet, devnet, or both). For DeFi surfaces, ask them
          to name one protocol they used recently and what went wrong.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>Reject one-word answers on the free-text activity question.</li>
          <li>Match traders for swap and perps tests; include newcomers for wallet onboarding.</li>
          <li>Require a desktop browser if your study records screen and mic through the wallet flow.</li>
          <li>Run a five minute pilot with two screened users before you blast a large list.</li>
        </ul>
      </section>

      <section id="discord-reddit" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Discord and Reddit playbooks</h2>
        <p className="text-tf-ink-2">
          On Discord, ask moderators before you post in a main channel. Offer a short summary they can
          paste, not a wall of hype. Schedule office hours in voice optional: many testers prefer async
          recordings anyway. Pin eligibility rules so you do not debate wallet screenshots in public.
        </p>
        <p className="text-tf-ink-2">
          On Reddit, read sub rules about self promotion and research recruitment. Post in comments only
          when the thread asks for testers. Give value first: explain what you learned from your last build
          cycle, then invite five people to a screener. Delete posts that read like token pitches; they
          attract the wrong applicants and get removed.
        </p>
        <p className="text-tf-ink-2">
          On X, one thread beats fifty DMs. Show a fifteen second screen capture of the flow, state the
          incentive, and link the screener once. Quote tweet updates when slots fill so followers see you
          respect capacity.
        </p>
      </section>

      <section id="waitlist" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Hackathons, builders, and your waitlist</h2>
        <p className="text-tf-ink-2">
          Hackathon teams give sharp technical feedback but may not match your retail persona. Use them
          for protocol edge cases, not for measuring first-time wallet fear. Builder communities excel when
          you need someone who has used ten Solana programs before lunch.
        </p>
        <p className="text-tf-ink-2">
          Your waitlist is the highest intent channel once it exists. Email in batches of twenty with a
          hard deadline. Tell applicants how many slots exist so scarcity is honest. Sync fields with your
          screener so you do not ask the same wallet questions twice.
        </p>
      </section>

      <section id="panels" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Paid panels and RFP questions</h2>
        <p className="text-tf-ink-2">
          When you recruit beta testers through a paid panel, send vendors the same task script you would
          give community users. Ask whether participants may install browser extensions, sign devnet
          transactions, and record signer popups. Ask turnover rate and how they detect professional survey
          takers.
        </p>
        <p className="text-tf-ink-2">
          Compare time to first completed session, not just time to first applicant. A panel that delivers
          eight completes in forty eight hours beats one that sends fifty unscreened clicks.
        </p>
      </section>

      <section id="metrics" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Metrics and anti-patterns checklist</h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>Track screener start rate, completion rate, and qualified rate separately.</li>
          <li>Measure time from invite to uploaded recording, not just signup.</li>
          <li>Do not leak private keys, seed phrases, or full wallet addresses in public threads.</li>
          <li>Do not promise token allocations in exchange for vague feedback without compliance review.</li>
          <li>Do not recycle the same friends for every round; freshness matters.</li>
          <li>Do not argue with testers in Discord; thank them and fix reproducible bugs.</li>
        </ul>
      </section>

      <section id="recruiting-post" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Write the recruiting post</h2>
        <p className="text-tf-ink-2">
          Lead with what you need verified, not your fundraising headline. Include product one liner,
          time box, device and browser, wallet actions, incentive, and screener link. Example structure:
        </p>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>Headline: twenty minute recorded wallet test for early swap UI</li>
          <li>Who: people who swapped on Solana in the last month</li>
          <li>What: connect wallet, complete one capped swap on devnet, think aloud</li>
          <li>When: sessions accepted this week only</li>
          <li>How: apply via screener, we email five slots</li>
        </ul>
        <p className="text-tf-ink-2">
          Pin the post, reply to questions publicly, and close the loop when slots fill. That transparency
          converts better than DMing strangers who never opted in.
        </p>
      </section>

      <section id="follow-up" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Follow-up loops that keep testers helping</h2>
        <p className="text-tf-ink-2">
          Send a short thank-you with what you fixed based on their clip. Invite top contributors to the
          next round before you post publicly. That loop turns one-off web3 beta testers into a trusted
          panel without spamming everyone who once clicked your screener.
        </p>
        <p className="text-tf-ink-2">
          When you cannot ship a fix quickly, say so and give a date. Silence trains people to give shallow
          feedback because they assume you are not listening.
        </p>
      </section>

      <section id="next-study" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Turn signups into a study</h2>
        <p className="text-tf-ink-2">
          Once you have eight to twelve qualified applicants for a five person study, use the{" "}
          <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
            study planner
          </Link>{" "}
          to finalize tasks and sample size. Save recruiting notes on the{" "}
          <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
            brand waitlist
          </Link>{" "}
          handoff if you plan to run sessions on nTrust when launch opens.
        </p>
        <p className="text-tf-ink-2">
          Read{" "}
          <Link
            href="/guides/how-many-usability-testers"
            className="text-tf-accent-dim hover:underline focus-tf"
          >
            how many testers you need
          </Link>{" "}
          before you over-recruit and drown in videos.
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