"use client";

import { WalletSignIn } from "@/components/auth/WalletSignIn";
import { WalletConnectPanel } from "@/components/wallet/WalletConnectPanel";
import { WalletSignEducation } from "@/components/wallet/WalletSignReassurance";

export function LandingCtaPanel() {
  return (
    <div className="tf-card-inset space-y-4 p-6">
      <div className="space-y-1">
        <h2 className="text-base font-medium text-tf-text">Connect wallet</h2>
        <p className="text-sm text-pretty text-tf-muted">
          Phantom or Solflare on Solana. Self-custody sign-in to post studies or record sessions.
        </p>
      </div>
      <ul className="grid gap-2 text-xs text-tf-muted sm:grid-cols-2">
        <li className="flex gap-2">
          <span className="text-tf-success" aria-hidden>
            ✓
          </span>
          We never hold pooled brand budgets
        </li>
        <li className="flex gap-2">
          <span className="text-tf-success" aria-hidden>
            ✓
          </span>
          Vault balances are explorer-verifiable
        </li>
      </ul>
      <WalletSignEducation context="sign-in" />
      <WalletConnectPanel variant="full" />
      <WalletSignIn />
    </div>
  );
}