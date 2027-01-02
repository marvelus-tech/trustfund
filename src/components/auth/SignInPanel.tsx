"use client";

import { WalletSignIn } from "@/components/auth/WalletSignIn";
import { WalletConnectPanel } from "@/components/wallet/WalletConnectPanel";

export function SignInPanel({ nextPath }: { nextPath?: string }) {
  return (
    <div className="tf-card-inset space-y-4 bg-tf-surface p-6">
      <WalletConnectPanel variant="full" />
      <WalletSignIn nextPath={nextPath} />
    </div>
  );
}