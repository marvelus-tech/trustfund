"use client";

import Link from "next/link";

import { WalletSignIn } from "@/components/auth/WalletSignIn";
import { WalletConnectPanel } from "@/components/wallet/WalletConnectPanel";

type PersonaConnectCtaProps = {
  persona: "brand" | "tester";
};

export function PersonaConnectCta({ persona }: PersonaConnectCtaProps) {
  const dashboardHref = persona === "brand" ? "/brand/dashboard" : "/tester/feed";
  const dashboardLabel = persona === "brand" ? "Open brand dashboard" : "Open tester feed";

  return (
    <div className="tf-card-inset space-y-4 p-6 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-xl font-medium text-tf-text">Connect wallet to continue</h2>
        <p className="text-sm text-pretty text-tf-muted">
          {persona === "brand"
            ? "Fund study vaults from your wallet, then manage studies from the brand dashboard."
            : "Browse open studies, record sessions, and receive USDC when brands approve."}
        </p>
      </div>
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