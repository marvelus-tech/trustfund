"use client";

import { useCallback, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import bs58 from "bs58";

import { WalletSignExplainer } from "@/components/wallet/WalletSignReassurance";
import { validateNextPath } from "@/lib/sign-in";

type WalletSignInProps = {
  onSignedIn?: () => void;
  /** Post-verify redirect path (same-origin). Defaults to /dashboard. */
  nextPath?: string;
  /** Sign-in page uses SignInPanel for connect; marketing blocks keep the multi button. */
  connectUi?: "multi-button" | "none";
};

export function WalletSignIn({
  onSignedIn,
  nextPath: nextPathProp,
  connectUi = "multi-button",
}: WalletSignInProps) {
  const redirectPath = validateNextPath(nextPathProp);
  const { publicKey, signMessage, connected } = useWallet();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => setClientReady(true), []);

  const signIn = useCallback(async () => {
    if (!publicKey || !signMessage) {
      setError("Connect a wallet first. Phantom and Solflare both support message sign-in.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const wallet = publicKey.toBase58();
      const nonceRes = await fetch(`/api/auth/nonce?wallet=${wallet}`);
      if (!nonceRes.ok) throw new Error("We could not start sign-in. Refresh and try again.");
      const { message } = (await nonceRes.json()) as { message: string };
      const encoded = new TextEncoder().encode(message);
      const sig = await signMessage(encoded);
      const verifyRes = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet,
          message,
          signature: bs58.encode(sig),
        }),
      });
      if (!verifyRes.ok) {
        const body = (await verifyRes.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Sign-in failed. Check that you approved the message in your wallet.");
      }
      onSignedIn?.();
      window.location.href = redirectPath;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Sign-in failed.";
      if (message.toLowerCase().includes("user rejected")) {
        setError("You declined the signature request. Try again when you are ready.");
      } else {
        setError(message);
      }
    } finally {
      setPending(false);
    }
  }, [onSignedIn, publicKey, redirectPath, signMessage]);

  if (!clientReady) {
    return (
      <div className="flex flex-col gap-3" aria-hidden>
        <div className="h-11 w-full rounded-lg border border-tf-border bg-tf-subtle" />
      </div>
    );
  }

  const showConnect = connectUi === "multi-button";

  return (
    <div className="flex flex-col gap-3">
      {showConnect ? (
        <WalletMultiButton className="wallet-adapter-button-trigger !h-11 !w-full" />
      ) : null}
      {showConnect && connected ? <WalletSignExplainer /> : null}
      {connected ? (
        <button
          type="button"
          onClick={signIn}
          disabled={pending || !publicKey}
          className={
            connectUi === "none"
              ? "ledger-btn-ink focus-tf w-full disabled:opacity-50"
              : "tf-btn-primary disabled:opacity-50"
          }
        >
          {pending ? "Signing…" : "Sign in with wallet"}
        </button>
      ) : null}
      {error && <p className="text-sm text-tf-danger">{error}</p>}
    </div>
  );
}