import type { Metadata } from "next";
import Link from "next/link";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: descriptions.privacy,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <LedgerFrame className="max-w-3xl space-y-8 py-8 text-tf-ink-2">
        <header className="space-y-3">
          <h1 className="ledger-display-h1 text-tf-ink">Privacy</h1>
          <p>Last updated: 25 December 2026</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Who we are</h2>
          <p>nTrust (ntrust.ing) runs USDC usability studies on Solana for brands and vetted Solana testers.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Waitlist and handoff data</h2>
          <p>
            When you join the segmented waitlist we store your email, optional name or company fields, what you want to
            test, referral metadata for testers, and optional study planner handoff fields (product type, goal, tester
            count, pack, scope ID). UTM parameters such as <code className="font-mono text-sm">utm_source</code> are
            saved with brand signups so we can measure ChatGPT and partner referrals.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Study Planner MCP tools</h2>
          <p>
            The public Study Planner tools (MCP, JSON agent endpoints, and browser planner) accept study configuration
            only. We do not ask for email, wallet addresses, or credentials inside tool calls, and we do not persist
            your draft scripts or free-text notes on the server.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Minimal telemetry</h2>
          <p>
            Each tool call may log the tool name, latency, whether defaults were applied, outcome, and an hour-rounded
            timestamp. We do not log script text, prompt text, IP addresses, or personal identifiers in this telemetry.
            Logs are used for reliability and product improvement.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Retention and controls</h2>
          <p>
            Waitlist rows are kept until launch outreach completes or you ask us to delete them. You can request access
            or deletion by contacting the team through the site once support channels are published.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-medium text-tf-ink">Related pages</h2>
          <p>
            <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
              Study planner
            </Link>
            ,{" "}
            <Link href="/guides/solana-user-testing" className="text-tf-accent-dim hover:underline focus-tf">
              Solana user testing guide
            </Link>
            .
          </p>
        </section>
      </LedgerFrame>
    </div>
  );
}