import type { Metadata } from "next";
import Link from "next/link";

import { ArchitectureDiagram } from "@/components/marketing/ArchitectureDiagram";
import { MoneyFlowDiagram } from "@/components/marketing/MoneyFlowDiagram";
import { VaultIsolationDiagram } from "@/components/marketing/VaultIsolationDiagram";

import { howItWorksCopy, monetizationCopy } from "@/lib/marketing/prelaunch-copy";
import { formatFeePercent, platformFeeBpsFromEnv } from "@/lib/monetization";
import { isWaitlistMode } from "@/lib/launch";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "How it works",
  description: descriptions.howItWorks,
  path: "/how-it-works",
});

function shortProgramId(programId: string): string {
  return `${programId.slice(0, 4)}…${programId.slice(-4)}`;
}

export default function HowItWorksPage() {
  const PLATFORM_FEE_BPS = platformFeeBpsFromEnv();
  const NEXT_PUBLIC_SOLANA_CLUSTER =
    process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "devnet";
  const NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID =
    process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID ??
    process.env.TRUSTFUND_PROGRAM_ID ??
    "HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ";

  const feePercent = formatFeePercent(PLATFORM_FEE_BPS);
  const clusterLabel =
    NEXT_PUBLIC_SOLANA_CLUSTER === "devnet"
      ? "Solana devnet (test USDC)"
      : NEXT_PUBLIC_SOLANA_CLUSTER === "mainnet-beta"
        ? "Solana mainnet"
        : NEXT_PUBLIC_SOLANA_CLUSTER;

  return (
    <article className="mx-auto max-w-3xl space-y-12">
      <header className="space-y-4">
        <h1 className="text-3xl font-medium tracking-tight text-tf-text md:text-4xl">
          {howItWorksCopy.title}
        </h1>
        <p className="text-lg text-tf-muted">{howItWorksCopy.intro}</p>
        {isWaitlistMode() ? (
          <p className="rounded-lg border border-tf-border bg-tf-subtle px-4 py-3 text-sm text-tf-muted">
            {howItWorksCopy.waitlistNote}
          </p>
        ) : null}
      </header>

      <section className="space-y-4" aria-labelledby="brands-heading">
        <h2 id="brands-heading" className="text-xl font-semibold text-tf-text">
          For brands
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-tf-muted">
          <li>
            Create a study in the app and connect a brand wallet (Phantom, Solflare, etc.).
          </li>
          <li>
            Fund the study: USDC moves from your wallet into a{" "}
            <strong className="font-medium text-tf-text">vault token account tied to that study</strong>
            . The vault is owned by a program address (PDA), not by Trust Fund staff.
          </li>
          <li>
            Testers submit recordings; you review in the brand dashboard and approve or reject.
          </li>
          <li>
            On <strong className="font-medium text-tf-text">approve</strong>, the program transfers
            the full listed payout to the tester plus a {feePercent}% buyer-side platform fee on top
            ({monetizationCopy.perTesterExample}). Rejections do not pay the tester.
          </li>
          <li>
            <strong className="font-medium text-tf-text">Unused balance:</strong> when a study wraps
            up, remaining USDC should return to your brand wallet. Refund flows are tracked in our
            payment ledger today; full on-chain refund instructions are on the roadmap. Deposits and
            approved payouts are already enforced by the deployed program (
            <code className="rounded bg-tf-grouped px-1.5 py-0.5 font-mono text-xs text-tf-text">
              {shortProgramId(NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID)}
            </code>
            ).
          </li>
        </ol>
        <div id="money-map" className="scroll-mt-20">
          <MoneyFlowDiagram feePercent={feePercent} />
        </div>
        <p className="text-sm">
          <Link href="/money-map" className="text-tf-link hover:text-tf-accent-dim">
            Full money map and pack pricing
          </Link>
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="testers-heading">
        <h2 id="testers-heading" className="text-xl font-semibold text-tf-text">
          For testers
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-muted">
          <li>Connect a Solana wallet and sign in (same address receives USDC).</li>
          <li>
            Use <strong className="font-medium text-tf-text">Chrome</strong> to record screen and
            microphone for an active study session.
          </li>
          <li>
            After the brand approves your submission, payout USDC is sent to your wallet per study
            rules. You can verify the transaction on a Solana explorer.
          </li>
        </ul>
        <p className="text-sm text-tf-muted">
          Tester view:{" "}
          <Link href="/tester" className="text-tf-link hover:text-tf-accent-dim">
            open tester hub
          </Link>{" "}
          (wallet required).
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="safety-heading">
        <h2 id="safety-heading" className="text-xl font-semibold text-tf-text">
          Why funds are not commingled
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-muted">
          <li>
            Each study gets its own USDC vault (SPL token account) with authority set to that
            study&apos;s PDA. See seeds{" "}
            <code className="rounded bg-tf-grouped px-1.5 py-0.5 font-mono text-xs">study + brand + id</code>{" "}
            in the money map.
          </li>
          <li>
            Only the <code className="font-mono text-xs">trustfund</code> program can move money out
            on defined instructions (e.g. fund study, approve payout), not arbitrary withdrawals by
            us.
          </li>
          <li>
            Buyer-side platform fee applies on <strong className="font-medium text-tf-text">approve</strong>
            only ({monetizationCopy.testerKeeps100}). {monetizationCopy.refundPolicy}
          </li>
          <li>
            Postgres stores payment intents (deposit, hold, payout, fee) with{" "}
            <code className="font-mono text-xs">tx_signature</code> for reconciliation; balances on
            chain are the authority for how much USDC is in a vault.
          </li>
        </ul>
        <VaultIsolationDiagram />
      </section>

      <section className="space-y-4" aria-labelledby="dont-heading">
        <h2 id="dont-heading" className="text-xl font-semibold text-tf-text">
          What we do not do
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-muted">
          <li>Custody your brand wallet or ask for seed phrases.</li>
          <li>Pool every study&apos;s budget in one operational hot wallet.</li>
          <li>Charge a platform fee when you merely fund a study.</li>
          <li>
            Store raw recordings on Solana. Sessions live in private object storage; the chain holds
            money and program state.
          </li>
          <li>Pay testers before a brand approves (no silent auto-payout from your vault).</li>
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="arch-heading">
        <h2 id="arch-heading" className="text-xl font-semibold text-tf-text">
          Where the pieces live
        </h2>
        <ArchitectureDiagram />
      </section>

      <section
        id="network"
        className="tf-card scroll-mt-24 space-y-3"
        aria-labelledby="network-heading"
      >
        <h2 id="network-heading" className="text-lg font-semibold text-tf-text">
          Network: {clusterLabel}
        </h2>
        <p className="text-sm text-tf-muted">
          This deployment targets <strong className="font-medium text-tf-text">{clusterLabel}</strong>
          .{" "}
          {NEXT_PUBLIC_SOLANA_CLUSTER === "mainnet-beta"
            ? "Mainnet USDC moves for real. Confirm mint addresses, program ID, and wallet cluster before you fund a vault."
            : "Test USDC on this cluster is not real dollar balances. Before mainnet, confirm mint addresses, program ID, and wallet cluster with your team."}
        </p>
        <p className="text-sm text-tf-muted">
          Program ID (verify on explorer):{" "}
          <code className="break-all font-mono text-xs text-tf-text">
            {NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID}
          </code>
        </p>
        <p className="text-sm">
          <Link href="/" className="text-tf-link hover:text-tf-accent-dim">
            Back to home
          </Link>
          <span className="mx-2 text-tf-border-strong">·</span>
          <Link href="/press" className="text-tf-link hover:text-tf-accent-dim">
            Press kit
          </Link>
        </p>
      </section>
    </article>
  );
}