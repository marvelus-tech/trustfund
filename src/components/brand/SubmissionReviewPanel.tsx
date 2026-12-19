"use client";

import { useCallback, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, Transaction } from "@solana/web3.js";
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import * as anchor from "@coral-xyz/anchor";
import BN from "bn.js";

import idl from "@/lib/trustfund/idl/trustfund.json";
import { PayoutTransparency } from "@/components/trust/PayoutTransparency";
import type { PayoutBreakdown } from "@/lib/payout-breakdown";

type ApproveMeta = {
  payoutBaseUnits: string;
  platformFeeBps: number;
  programId: string;
  usdcMint: string;
  brand: string;
  tester: string;
  studyPda: string;
  studyVault: string;
  platformFeeAuthority: string;
  platformFeeVault: string;
  chainStudyId: string;
};

export type SubmissionReviewPanelProps = {
  submissionId: string;
  status: string;
  canDecide: boolean;
  payoutBreakdown: PayoutBreakdown;
  vaultAta?: string | null;
  payoutTxSignature?: string | null;
};

export function SubmissionReviewPanel({
  submissionId,
  status,
  canDecide,
  payoutBreakdown,
  vaultAta,
  payoutTxSignature,
}: SubmissionReviewPanelProps) {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"idle" | "playback" | "approve" | "reject">(
    "idle",
  );

  const showActions = canDecide && status === "SUBMITTED";

  const buildProgram = useCallback(() => {
    if (!wallet.publicKey || !wallet.signTransaction) return null;
    const provider = new anchor.AnchorProvider(
      connection,
      {
        publicKey: wallet.publicKey,
        signTransaction: wallet.signTransaction.bind(wallet),
        signAllTransactions:
          wallet.signAllTransactions?.bind(wallet) ??
          (async (txs) =>
            Promise.all(txs.map((t) => wallet.signTransaction!(t)))),
      },
      { commitment: "confirmed" },
    );
    return new anchor.Program(idl as anchor.Idl, provider);
  }, [connection, wallet]);

  const walletHint = useMemo(() => {
    if (showActions && !wallet.publicKey) {
      return "Connect your brand wallet in the header to sign the on-chain payout.";
    }
    return null;
  }, [showActions, wallet.publicKey]);

  async function loadPlayback() {
    setBusy("playback");
    setPlaybackError(null);
    try {
      const res = await fetch(`/api/brand/submissions/${submissionId}/playback`);
      const json = (await res.json()) as { playbackUrl?: string; error?: string; code?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Playback failed");
      }
      setPlaybackUrl(json.playbackUrl ?? null);
    } catch (e) {
      setPlaybackError(e instanceof Error ? e.message : "Playback failed");
    } finally {
      setBusy("idle");
    }
  }

  async function rejectSubmission() {
    setBusy("reject");
    setError(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/brand/submissions/${submissionId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: rejectReason.trim() || notes.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string; code?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Reject failed");
      }
      setStatusMsg("Submission rejected. Slot released with no USDC transfer.");
      window.location.href = "/brand/reviews";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reject failed");
    } finally {
      setBusy("idle");
    }
  }

  async function approvePayout() {
    setError(null);
    setStatusMsg(null);
    if (!wallet.publicKey || !wallet.signTransaction) {
      setError("Connect your brand wallet first.");
      return;
    }
    const program = buildProgram();
    if (!program) return;

    setBusy("approve");
    try {
      const metaRes = await fetch(
        `/api/brand/submissions/${submissionId}/approve-meta`,
      );
      const meta = (await metaRes.json()) as ApproveMeta & { error?: string };
      if (!metaRes.ok) {
        throw new Error(meta.error ?? "Could not load payout accounts");
      }

      const brand = wallet.publicKey;
      const mint = new PublicKey(meta.usdcMint);
      const tester = new PublicKey(meta.tester);
      const studyPda = new PublicKey(meta.studyPda);
      const testerUsdc = getAssociatedTokenAddressSync(mint, tester);

      const ix = await program.methods
        .approvePayout(new BN(meta.payoutBaseUnits), meta.platformFeeBps)
        .accounts({
          brand,
          study: studyPda,
          usdcMint: mint,
          studyVault: new PublicKey(meta.studyVault),
          tester,
          testerUsdc,
          platformFeeAuthority: new PublicKey(meta.platformFeeAuthority),
          platformFeeVault: new PublicKey(meta.platformFeeVault),
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .instruction();

      const tx = new Transaction().add(ix);
      tx.feePayer = brand;
      tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
      const signed = await wallet.signTransaction(tx);
      const sig = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(sig, "confirmed");

      setStatusMsg("Confirming payout with server...");
      const res = await fetch(
        `/api/brand/submissions/${submissionId}/confirm-approve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            txSignature: sig,
            notes: notes.trim() || undefined,
          }),
        },
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Server rejected payout confirmation");
      }
      setStatusMsg("Payout confirmed on devnet.");
      window.location.href = "/brand/reviews";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approve failed");
    } finally {
      setBusy("idle");
    }
  }

  return (
    <div className="space-y-6">
      <div className="tf-card space-y-3">
        <h2 className="font-semibold">Recording</h2>
        <p className="text-xs text-tf-muted">
          Screen and microphone capture from the tester session. Load when you are ready to review.
        </p>
        <div className="rounded-xl border border-dashed border-tf-border bg-tf-subtle p-4">
          {playbackUrl ? (
            <video
              className="w-full rounded-lg border border-tf-border bg-black"
              controls
              src={playbackUrl}
            />
          ) : (
            <p className="text-center text-sm text-tf-muted py-8">
              Player shell: no recording loaded yet
            </p>
          )}
        </div>
        <button
          type="button"
          className="tf-btn-secondary text-sm focus-tf"
          disabled={busy !== "idle"}
          onClick={() => void loadPlayback()}
        >
          {busy === "playback" ? "Loading…" : "Load recording"}
        </button>
        {playbackError ? (
          <p className="text-sm text-tf-danger" role="alert">
            {playbackError}
          </p>
        ) : null}
      </div>

      <PayoutTransparency
        breakdown={payoutBreakdown}
        vaultAta={vaultAta}
        payoutTxSignature={payoutTxSignature}
      />

      {showActions ? (
        <div className="tf-card space-y-4">
          <h2 className="font-semibold">Decision</h2>
          {walletHint ? <p className="text-sm text-tf-warning">{walletHint}</p> : null}
          <label className="block text-xs text-tf-muted">
            Internal notes (optional)
            <textarea
              className="focus-tf mt-1 w-full rounded-lg border border-tf-border bg-tf-surface px-3 py-2 text-sm"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes stored with this review"
            />
          </label>
          <label className="block text-xs text-tf-muted">
            Rejection reason (optional)
            <textarea
              className="focus-tf mt-1 w-full rounded-lg border border-tf-border bg-tf-surface px-3 py-2 text-sm"
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Shown in records when you reject"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="tf-btn-primary text-sm focus-tf"
              disabled={busy !== "idle"}
              onClick={() => void approvePayout()}
            >
              {busy === "approve" ? "Signing payout…" : "Approve and pay USDC"}
            </button>
            <button
              type="button"
              className="rounded-lg border border-tf-danger px-4 py-2 text-sm font-medium text-tf-danger hover:bg-tf-danger/5 focus-tf"
              disabled={busy !== "idle"}
              onClick={() => void rejectSubmission()}
            >
              {busy === "reject" ? "Rejecting…" : "Reject"}
            </button>
          </div>
        </div>
      ) : null}

      {statusMsg ? <p className="text-sm text-tf-success">{statusMsg}</p> : null}
      {error ? (
        <p className="text-sm text-tf-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}