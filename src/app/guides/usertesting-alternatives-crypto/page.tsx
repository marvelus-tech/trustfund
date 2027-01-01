import type { Metadata } from "next";
import Link from "next/link";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import {
  GuideArticleChrome,
  GuideComparisonTable,
  GuideInternalLinks,
} from "@/components/guides/GuideArticleChrome";
import { ALTERNATIVES_TOC } from "@/lib/guides/toc";
import { pageMeta } from "@/lib/seo";

const GUIDE_PATH = "/guides/usertesting-alternatives-crypto";

const metaDescription =
  "UserTesting, Maze, Lyssna, Userbrain, BetaTesting and nTrust compared for web3 teams that need wallet flows, recordings, and screened crypto users.";

export const metadata: Metadata = pageMeta({
  title: "UserTesting and Maze Alternatives for Crypto Teams | nTrust",
  description: metaDescription,
  path: GUIDE_PATH,
  absoluteTitle: true,
});

const faqItems = [
  {
    question: "What are UserTesting alternatives for crypto products?",
    answer:
      "Web2 panels such as UserTesting, Maze, Lyssna, and Userbrain excel at websites, prototypes, and surveys with large consumer pools. Crypto teams often add specialist recruiting or a Solana-focused panel when tasks require browser wallet extensions, transaction signing, and desktop screen recording through those popups.",
  },
  {
    question: "Can Maze or UserTesting test a wallet connect flow?",
    answer:
      "Their public sites describe live website and app testing with screen and voice capture. Neither publishes a ready-made Solana wallet participant pool on marketing pages today. You may bring your own testers or use screeners, but verify extension capture works before you buy.",
  },
  {
    question: "Is BetaTesting good for fintech?",
    answer:
      "BetaTesting lists fintech and payments among its test types and emphasizes ID-verified participants. That helps regulated flows, yet public copy does not promise crypto wallet panels. Treat on-chain tasks as a custom scoping conversation.",
  },
  {
    question: "When does nTrust fit?",
    answer:
      "nTrust targets remote usability studies where vetted Solana users record desktop browser sessions on your live product, think aloud through wallet approvals, and teams review before payouts move. It complements web2 tools when the bottleneck is participant fit, not slide prototypes.",
  },
  {
    question: "Do I still need surveys?",
    answer:
      "Yes. Pair session recordings with short confidence and comprehension questions. General platforms include surveys; nTrust focuses on recorded tasks plus brand review. Choose based on whether signatures are in scope.",
  },
];

export default function UsertestingAlternativesCryptoGuidePage() {
  return (
    <GuideArticleChrome
      guidePath={GUIDE_PATH}
      breadcrumbLabel="Platform comparison"
      breadcrumbJsonName="UserTesting and Maze alternatives for crypto teams"
      headline="UserTesting and Maze alternatives for crypto teams"
      metaDescription={metaDescription}
      directAnswer={
        <>
          Crypto teams evaluating UserTesting alternatives usually need the same recording and survey
          features plus participants who will install a browser wallet, sign transactions, and narrate
          risk. Web2 platforms cover websites and prototypes well; wallet-native studies need screening,
          extension-friendly capture, and incentives that fit on-chain products.
        </>
      }
      faqItems={faqItems}
      tocItems={ALTERNATIVES_TOC}
    >
      <section id="web2-struggle" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Why web2 panels struggle with wallet flows</h2>
        <p className="text-tf-ink-2">
          Consumer panels optimize for shopping sites, mobile banking layouts, and Figma prototypes.
          Wallet products break those assumptions: multi-step approvals, network switches, custom RPC
          errors, and security warnings that never appear in static mocks. A tester who clicks through a
          marketing page is not the same person who will connect Phantom on a new domain.
        </p>
        <p className="text-tf-ink-2">
          Web3 user testing also needs capture through signer popups. If recording stops when the
          extension opens, you lose the most important moments. Ask any vendor to run a pilot where the
          participant signs a devnet transaction while thinking aloud.
        </p>
        <p className="text-tf-ink-2">
          Fair comparison means separating method (unmoderated video, surveys, interviews) from audience
          (general consumers versus active Solana users). This guide focuses on publicly listed features
          on each vendor site as of early 2027, without quoting competitor prices.
        </p>
      </section>

      <section id="comparison" className="space-y-4">
        <h2 className="text-2xl font-medium text-tf-ink">Platform comparison for crypto teams</h2>
        <p className="text-tf-ink-2">
          Facts below come from each company marketing site. Where crypto wallets are not mentioned,
          the table says not listed. Best fit is editorial guidance for Solana dApps, not a ranking.
        </p>
        <GuideComparisonTable>
          <thead>
            <tr>
              <th scope="col">Platform</th>
              <th scope="col">Tester pool / crypto wallets</th>
              <th scope="col">On-chain tasks</th>
              <th scope="col">Session recording</th>
              <th scope="col">Surveys</th>
              <th scope="col">Payout method</th>
              <th scope="col">Best fit for crypto teams</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>UserTesting</td>
              <td>Broad panels; crypto wallets not listed</td>
              <td>Live digital experiences; on-chain not listed</td>
              <td>Video-based feedback, highlight reels</td>
              <td>Listed (surveys among methods)</td>
              <td>Not listed on marketing pages</td>
              <td>Marketing sites and apps before wallet connect</td>
            </tr>
            <tr>
              <td>Maze</td>
              <td>Maze panel; crypto wallets not listed</td>
              <td>Live website testing; on-chain not listed</td>
              <td>Unmoderated think-out-loud, clips, transcripts</td>
              <td>Listed</td>
              <td>Not listed on marketing pages</td>
              <td>Prototype and website iteration with panel recruiting</td>
            </tr>
            <tr>
              <td>Lyssna</td>
              <td>10M+ panelists; crypto wallets not listed</td>
              <td>Usability on real flows; on-chain not listed</td>
              <td>Usability tests and interviews listed</td>
              <td>Listed</td>
              <td>Not listed on marketing pages</td>
              <td>SaaS teams needing fast panel surveys plus tests</td>
            </tr>
            <tr>
              <td>Userbrain</td>
              <td>180k+ participants; crypto wallets not listed</td>
              <td>Websites, apps, prototypes by link; on-chain not listed</td>
              <td>Unmoderated think-out-loud with AI summaries</td>
              <td>Not listed as primary method</td>
              <td>Not listed on marketing pages</td>
              <td>Fast unmoderated website tests with consumer panel</td>
            </tr>
            <tr>
              <td>BetaTesting</td>
              <td>Large beta pool; ID verified; crypto wallets not listed</td>
              <td>Fintech and payments test type listed</td>
              <td>Multi-day real-world tests listed</td>
              <td>User research projects listed</td>
              <td>Not listed on marketing pages</td>
              <td>Beta programs needing long-running app installs</td>
            </tr>
            <tr className="guide-row-ntrust">
              <td>nTrust</td>
              <td>Vetted Solana users for usability studies</td>
              <td>Live wallet connect, sign, and product flows</td>
              <td>Desktop browser screen and microphone capture</td>
              <td>Study tasks plus post-task questions</td>
              <td>On approval after brand review (on-chain vault model)</td>
              <td>Solana dApps, DeFi, and wallet onboarding recordings</td>
            </tr>
          </tbody>
        </GuideComparisonTable>
        <p className="text-sm text-tf-ink-3">
          Sources: usertesting.com/platform, maze.co/platform, lyssna.com, userbrain.com, betatesting.com,
          and ntrust.ing product pages. Re-check before procurement.
        </p>
      </section>

      <section id="usertesting" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">UserTesting in crypto contexts</h2>
        <p className="text-tf-ink-2">
          UserTesting markets video-based feedback across websites, apps, and campaigns with panel
          recruiting and flexible methods including live conversations. Public pages emphasize speed to
          insight and enterprise sharing workflows. For crypto, treat it as a strong choice when your
          questions happen before connect wallet, such as landing clarity, category explanation, and trust
          copy. Validate extension capture separately.
        </p>
      </section>

      <section id="maze" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Maze as a maze alternative workflow</h2>
        <p className="text-tf-ink-2">
          Maze bundles recruiting, unmoderated think-out-loud studies, prototypes, live websites, and
          surveys with AI summaries and an MCP server for AI assistants. Teams that already design in Figma
          often keep Maze for prototype clicks, then add a second wave on a live devnet build. The maze
          alternative question for crypto is usually about audience, not absence of features.
        </p>
      </section>

      <section id="others" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Lyssna, Userbrain, and BetaTesting notes</h2>
        <p className="text-tf-ink-2">
          Lyssna highlights a large panel, usability tests, interviews, and templates for ecommerce and
          navigation studies. Userbrain focuses on unmoderated tests with fast turnaround and AI pattern
          detection across websites, apps, and prototypes. BetaTesting stresses multi-day real-world tests,
          ID-verified testers, and verticals including fintech and payments. All three can inform
          marketing and onboarding copy; none publicly market Solana-native wallet panels on their home
          pages today.
        </p>
      </section>

      <section id="hybrid" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Hybrid stack many teams use</h2>
        <p className="text-tf-ink-2">
          A practical user testing platforms comparison for web3 often ends with two lanes: web2 tool for
          pre-wallet UX, Solana panel for connect and sign. Share highlight reels across tools so design,
          product, and engineering see the same moments. Keep task wording aligned so insights stack
          instead of conflicting.
        </p>
        <p className="text-tf-ink-2">
          Document which studies ran on which platform in a single research log. Future you will forget
          why session seven never showed MetaMask popups.
        </p>
      </section>

      <section id="keep-general" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">When to keep a general platform</h2>
        <p className="text-tf-ink-2">
          Stay with UserTesting, Maze, Lyssna, or Userbrain when you test landing copy, pricing pages
          without checkout, or onboarding mockups that do not touch a signer. Their templates, panel
          scale, and analysis AI reduce time on classic UX questions.
        </p>
        <p className="text-tf-ink-2">
          Lyssna and Userbrain highlight speed from study launch to results. Maze advertises MCP
          connections for AI tools. UserTesting emphasizes video synthesis and enterprise workflows.
          Those strengths still matter for non-wallet surfaces.
        </p>
      </section>

      <section id="crypto-native" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">When to add a crypto-native panel</h2>
        <p className="text-tf-ink-2">
          Add specialist recruiting when tasks include connecting a wallet, approving spending limits,
          confirming swaps, or closing perps positions. Bring your own testers through any platform if
          you already nurtured a list, but budget time to verify recordings capture extensions.
        </p>
        <p className="text-tf-ink-2">
          nTrust is built for that latter case on Solana: remote sessions, screened participants, and
          brand review of recordings. It does not replace Figma prototype tests; it complements them once
          the product runs on chain.
        </p>
      </section>

      <section id="checklist" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Evaluation checklist</h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>Run one pilot study with a wallet connect task before annual contracts.</li>
          <li>Confirm screen recording includes browser extension UI.</li>
          <li>Ask how screeners handle self-reported on-chain activity.</li>
          <li>Check whether participants can use their own mainnet or devnet wallets safely.</li>
          <li>Define who reviews sessions before incentives release.</li>
          <li>Align sample size with the study planner defaults for your goal.</li>
        </ul>
      </section>

      <section id="security" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Security and compliance questions to ask vendors</h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-ink-2">
          <li>Where are recordings stored and who can download them?</li>
          <li>Can testers use testnets or must they use mainnet balances?</li>
          <li>How do you handle personal data in screen recordings?</li>
          <li>Can we delete sessions after review for wallet privacy?</li>
          <li>Do you support single sign-on for our dashboard reviewers?</li>
        </ul>
        <p className="text-tf-ink-2">
          Lyssna advertises SOC 2 and GDPR compliance on its site. Enterprise vendors in this list make
          similar claims; collect the packet your security team needs before you send live URLs.
        </p>
      </section>

      <section id="shortlist" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Building your shortlist</h2>
        <p className="text-tf-ink-2">
          Start with the question you must answer this month. If it is Does anyone understand our staking
          copy, a general panel may be enough. If it is Can strangers sign this transaction without help,
          prioritize wallet-savvy participants and extension-friendly capture. Score each vendor on that
          single task before you compare feature matrices.
        </p>
        <p className="text-tf-ink-2">
          Revisit the comparison quarterly. Product pages change, and panels add panels. A fair write-up
          matters for internal trust even when you already have a favorite tool.
        </p>
      </section>

      <section id="next" className="space-y-3">
        <h2 className="text-2xl font-medium text-tf-ink">Next steps</h2>
        <p className="text-tf-ink-2">
          Draft tasks in the{" "}
          <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
            study planner
          </Link>
          , then read the{" "}
          <Link href="/guides/solana-user-testing" className="text-tf-accent-dim hover:underline focus-tf">
            Solana user testing guide
          </Link>{" "}
          for method and analysis. Join the{" "}
          <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
            brand waitlist
          </Link>{" "}
          if you want nTrust to host recruiting and review when launch opens.
        </p>
        <p className="text-tf-ink-2">
          If recruiting is the blocker, see{" "}
          <Link
            href="/guides/find-beta-testers-solana-app"
            className="text-tf-accent-dim hover:underline focus-tf"
          >
            how to find beta testers for a Solana app
          </Link>
          .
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