"use client";

import Link from "next/link";

import { WalletSignIn } from "@/components/auth/WalletSignIn";
import { WalletConnectPanel } from "@/components/wallet/WalletConnectPanel";
import { WalletSignEducation } from "@/components/wallet/WalletSignReassurance";
import { isWaitlistMode } from "@/lib/launch";
import { mainnetPayoutDisclosure } from "@/lib/marketing/payout-honesty";

type PersonaConnectCtaProps = {
  persona: "brand" | "tester";
};

export function PersonaConnectCta({ persona }: PersonaConnectCtaProps) {
  const waitlist = isWaitlistMode();
  const disclosure = mainnetPayoutDisclosure();
  const dashboardHref = persona === "brand" ? "/brand/dashboard" : "/tester/feed";
  const dashboardLabel = persona === "brand" ? "Open brand dashboard" : "Open tester feed";

  return (
    <div className="tf-card-inset space-y-4 p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-xl font-medium text-tf-text">
          {waitlist ? "Try the devnet demo" : "Connect wallet to continue"}
        </h2>
        <p className="text-sm text-pretty text-tf-muted">
          {waitlist
            ? persona === "brand"
              ? "Wallet sign-in works for engineering demos on devnet. Join the home waitlist for mainnet launch access."
              : "The feed and recordings are devnet demos with test USDC. Join the home waitlist for paid mainnet studies at launch."
            : persona === "brand"
              ? "Fund study vaults from your wallet, then manage studies from the brand dashboard."
              : "Browse open studies, record sessions, and receive USDC when brands approve."}
        </p>
        {disclosure ? <p className="text-xs text-tf-tertiary">{disclosure}</p> : null}
      </div>
      <WalletSignEducation context="sign-in" />
      <WalletConnectPanel variant="full" />
      <WalletSignIn />
      <p className="text-center text-xs text-tf-tertiary">
        Already signed in?{" "}
        <Link href={dashboardHref} className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
          {dashboardLabel}
        </Link>
      </p>
    </div>
  );
}