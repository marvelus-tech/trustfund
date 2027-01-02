"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

import { WalletSignIn } from "@/components/auth/WalletSignIn";
import {
  WalletConnectReassurance,
  WalletSignExplainer,
} from "@/components/wallet/WalletSignReassurance";
import { APP_WALLET_NETWORK, clusterHumanLabel } from "@/lib/wallet-cluster";

function shortAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

function WalletInstallHint() {
  return (
    <p className="text-center text-xs text-tf-tertiary">
      <Link
        href="https://phantom.app/download"
        className="text-tf-link hover:text-tf-accent-dim focus-tf rounded"
      >
        Install Phantom
      </Link>
      {" or "}
      <Link
        href="https://solflare.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-tf-link hover:text-tf-accent-dim focus-tf rounded"
      >
        Solflare
      </Link>
    </p>
  );
}

export function SignInPanel({ nextPath }: { nextPath?: string }) {
  const [clientReady, setClientReady] = useState(false);
  const { setVisible } = useWalletModal();
  const { connecting, connected, publicKey, wallet, disconnect } = useWallet();

  useEffect(() => setClientReady(true), []);

  const adapterNetwork =
    wallet?.adapter && "network" in wallet.adapter
      ? (wallet.adapter as { network?: typeof APP_WALLET_NETWORK }).network
      : undefined;
  const wrongNetwork =
    connected &&
    adapterNetwork != null &&
    adapterNetwork !== APP_WALLET_NETWORK;

  if (!clientReady) {
    return (
      <SignInCard aria-hidden>
        <div className="mx-auto h-7 w-48 rounded bg-tf-subtle" />
        <div className="mx-auto mt-3 h-4 w-64 max-w-full rounded bg-tf-subtle" />
        <div className="mt-8 h-12 w-full rounded-[10px] bg-tf-subtle" />
      </SignInCard>
    );
  }

  return (
    <SignInCard>
      <header className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-tf-ink">Sign in with your wallet</h1>
        <p className="text-sm text-tf-muted">One message to prove ownership. No on-chain transaction.</p>
      </header>

      <WalletSignExplainer layout="rows" className="mt-8" />

      <div className="mt-6">
        <WalletConnectReassurance className="text-left" />
      </div>

      <div className="mt-8 space-y-3">
        {wrongNetwork ? (
          <div
            role="alert"
            className="rounded-lg border border-tf-warning/40 bg-tf-warning/10 p-4 text-left text-sm text-tf-text"
          >
            <p className="font-medium text-tf-warning">Wrong network in your wallet</p>
            <p className="mt-2 text-pretty text-tf-muted">
              nTrust expects {clusterHumanLabel()}. Switch network in your wallet, then connect again.
            </p>
            <button
              type="button"
              onClick={() => void disconnect()}
              className="mt-3 text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf rounded"
            >
              Disconnect and retry
            </button>
          </div>
        ) : connecting ? (
          <button
            type="button"
            disabled
            className="ledger-btn-ink focus-tf w-full cursor-wait opacity-80"
          >
            Connecting wallet…
          </button>
        ) : connected && publicKey ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-[10px] border border-tf-border bg-tf-subtle/80 px-4 py-3 text-left text-sm">
              <div>
                <p className="font-medium text-tf-success">Wallet connected</p>
                <p className="font-mono text-tf-muted">{shortAddress(publicKey.toBase58())}</p>
              </div>
              <button
                type="button"
                onClick={() => void disconnect()}
                className="shrink-0 text-xs font-medium text-tf-link hover:text-tf-accent-dim focus-tf rounded"
              >
                Change
              </button>
            </div>
            <WalletSignIn nextPath={nextPath} connectUi="none" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setVisible(true)}
            className="ledger-btn-ink focus-tf w-full"
          >
            Connect wallet
          </button>
        )}
      </div>

      <div className="mt-6">
        <WalletInstallHint />
      </div>
    </SignInCard>
  );
}

function SignInCard({
  children,
  ...rest
}: {
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className="w-full max-w-[26rem] rounded-2xl border border-tf-border bg-tf-surface px-6 py-8 shadow-[var(--tf-shadow-2)] sm:px-8"
      {...rest}
    >
      {children}
    </div>
  );
}