"use client";

import { WalletConnectPanel } from "@/components/wallet/WalletConnectPanel";

type HeaderWalletConnectProps = {
  onDarkHome?: boolean;
};

/** Compact connect control for marketing nav with plain-language states. */
export function HeaderWalletConnect({ onDarkHome }: HeaderWalletConnectProps) {
  return (
    <div className={onDarkHome ? "header-wallet-dark" : undefined}>
      <WalletConnectPanel variant="compact" />
    </div>
  );
}