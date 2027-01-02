"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

import { APP_WALLET_NETWORK, clusterHumanLabel, clusterLabel } from "@/lib/wallet-cluster";

type WalletConnectPanelProps = {
  variant?: "compact" | "full";
  className?: string;
};

function shortAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function WalletConnectPanel({ variant = "full", className = "" }: WalletConnectPanelProps) {
  const [clientReady, setClientReady] = useState(false);
  const { connecting, connected, publicKey, wallet, disconnect } = useWallet();

  useEffect(() => setClientReady(true), []);

  if (!clientReady) {
    return (
      <div className={className} aria-hidden>
        <div
          className={
            variant === "compact"
              ? "inline-flex h-9 w-[9.5rem] rounded-lg border border-tf-border bg-tf-subtle"
              : "h-11 w-full rounded-lg border border-tf-border bg-tf-subtle"
          }
        />
      </div>
    );
  }

  const adapterNetwork =
    wallet?.adapter && "network" in wallet.adapter
      ? (wallet.adapter as { network?: typeof APP_WALLET_NETWORK }).network
      : undefined;
  const wrongNetwork =
    connected &&
    adapterNetwork != null &&
    adapterNetwork !== APP_WALLET_NETWORK;

  const expectedLabel = clusterHumanLabel();

  if (connecting) {
    return (
      <div className={className} aria-live="polite">
        <button
          type="button"
          disabled
          className={
            variant === "compact"
              ? "inline-flex h-9 items-center rounded-lg border border-tf-border bg-tf-subtle px-3 text-sm text-tf-muted"
              : "tf-btn-primary w-full cursor-wait opacity-80"
          }
        >
          Connecting wallet…
        </button>
        <p className="mt-2 text-xs text-tf-muted">Approve the connection in your wallet extension.</p>
      </div>
    );
  }

  if (wrongNetwork) {
    return (
      <div className={className}>
        <div
          role="alert"
          className="rounded-lg border border-tf-warning/40 bg-tf-warning/10 p-4 text-sm text-tf-text"
        >
          <p className="font-medium text-tf-warning">Wrong network in your wallet</p>
          <p className="mt-2 text-pretty text-tf-muted">
            nTrust expects {expectedLabel}. Open Phantom or Solflare, switch to that network, then
            connect again.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void disconnect()}
              className="text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf rounded"
            >
              Disconnect and retry
            </button>
            <a
              href="https://phantom.app/download"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-tf-link hover:text-tf-accent-dim focus-tf rounded"
            >
              Get Phantom
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (connected && publicKey && variant === "compact") {
    return (
      <div className={`flex flex-col items-end gap-1 ${className}`}>
        <WalletMultiButton className="wallet-adapter-button-trigger !font-medium focus-tf" />
        <p className="text-xs text-tf-tertiary">
          Connected as{" "}
          <span className="font-mono text-tf-muted">{shortAddress(publicKey.toBase58())}</span>
        </p>
      </div>
    );
  }

  if (connected && publicKey && variant === "full") {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="tf-card-inset flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-tf-success">Wallet connected</p>
            <p className="font-mono text-sm text-tf-muted">{shortAddress(publicKey.toBase58())}</p>
          </div>
          <button
            type="button"
            onClick={() => void disconnect()}
            className="tf-btn-secondary text-xs focus-tf"
          >
            Disconnect
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <WalletMultiButton
        className={
          variant === "compact"
            ? "wallet-adapter-button-trigger !font-medium focus-tf"
            : "wallet-adapter-button-trigger !h-11 !w-full"
        }
      />
      {variant === "full" && (
        <p className="text-xs text-pretty text-tf-tertiary">
          No account email required.{" "}
          <Link href="https://phantom.app/download" className="text-tf-link hover:text-tf-accent-dim">
            Install Phantom
          </Link>{" "}
          or{" "}
          <Link
            href="https://solflare.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-tf-link hover:text-tf-accent-dim"
          >
            Solflare
          </Link>
          {(process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "mainnet-beta") !== "mainnet-beta"
            ? ` on Solana ${clusterLabel()}`
            : null}
          .
        </p>
      )}
    </div>
  );
}