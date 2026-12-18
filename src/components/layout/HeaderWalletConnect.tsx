"use client";

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

/** Compact connect control for marketing nav. */
export function HeaderWalletConnect() {
  return (
    <WalletMultiButton className="wallet-adapter-button-trigger !font-medium focus-tf" />
  );
}