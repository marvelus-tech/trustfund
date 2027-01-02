"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import bs58 from "bs58";

import {
  WalletConnectReassurance,
  WalletSignExplainer,
} from "@/components/wallet/WalletSignReassurance";
import type { FormBlock } from "@/lib/forms/schema";

export type RunnerContext = {
  slug: string;
  resumeToken: string;
};

export function PrototypeTaskView({
  block,
  value,
  onChange,
}: {
  block: Extract<FormBlock, { type: "prototype_task" }>;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const state = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const [embedFailed, setEmbedFailed] = useState(false);

  return (
    <div className="space-y-4">
      {block.body ? <p className="text-tf-ink-2">{block.body}</p> : null}
      {!embedFailed ? (
        <iframe
          title={block.title}
          src={block.target.href}
          className="h-64 w-full rounded-xl border border-tf-line bg-tf-band"
          onError={() => setEmbedFailed(true)}
        />
      ) : (
        <a
          href={block.target.href}
          target="_blank"
          rel="noreferrer"
          className="tf-btn-secondary inline-flex focus-tf"
        >
          Open task in new tab
        </a>
      )}
      <label className="flex items-center gap-2 text-sm text-tf-ink-2">
        <input
          type="checkbox"
          checked={state.acknowledged === true}
          onChange={(e) => onChange({ ...state, acknowledged: e.target.checked })}
        />
        I opened the task and tried it
      </label>
      {block.followUps?.includes("completion") ? (
        <fieldset className="space-y-2 text-sm">
          <legend className="text-tf-ink-2">Did you finish the task?</legend>
          {(["yes", "no"] as const).map((v) => (
            <label key={v} className="flex items-center gap-2">
              <input
                type="radio"
                name={`${block.key}_completed`}
                checked={state.completed === v}
                onChange={() => onChange({ ...state, completed: v })}
              />
              {v === "yes" ? "Yes" : "No"}
            </label>
          ))}
        </fieldset>
      ) : null}
      {block.followUps?.includes("difficulty") ? (
        <label className="block text-sm">
          <span className="text-tf-ink-2">How hard was it? (1 to 5)</span>
          <input
            type="number"
            min={1}
            max={5}
            className="mt-1 w-20 rounded-[10px] border border-tf-line px-2 py-1 focus-tf"
            value={typeof state.difficulty === "number" ? state.difficulty : ""}
            onChange={(e) =>
              onChange({ ...state, difficulty: e.target.value === "" ? undefined : Number(e.target.value) })
            }
          />
        </label>
      ) : null}
      {block.followUps?.includes("confusion") ? (
        <label className="block text-sm">
          <span className="text-tf-ink-2">What confused you?</span>
          <textarea
            className="mt-1 w-full rounded-[10px] border border-tf-line px-3 py-2 focus-tf"
            value={typeof state.confusion === "string" ? state.confusion : ""}
            onChange={(e) => onChange({ ...state, confusion: e.target.value })}
          />
        </label>
      ) : null}
    </div>
  );
}

export function MediaReactionView({
  block,
  value,
  onChange,
  runner,
}: {
  block: Extract<FormBlock, { type: "media_reaction" }>;
  value: unknown;
  onChange: (v: unknown) => void;
  runner: RunnerContext;
}) {
  const state = (value && typeof value === "object" ? value : {}) as { assetId?: string };
  const minSec = block.minSeconds ?? 30;
  const maxSec = block.maxSeconds ?? 90;
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => () => stopTracks(), [stopTracks]);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  async function startRecording() {
    setStatus(null);
    chunks.current = [];
    const stream =
      block.captureMode === "screen"
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia(
            block.captureMode === "webcam" ? { video: true, audio: true } : { audio: true },
          );
    streamRef.current = stream;
    const recorder = new MediaRecorder(stream);
    mediaRef.current = recorder;
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.current.push(e.data);
    };
    recorder.onstop = async () => {
      stopTracks();
      const blob = new Blob(chunks.current, { type: "video/webm" });
      setStatus("Uploading…");
      try {
        const metaRes = await fetch(`/api/forms/public/${runner.slug}/upload`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeToken: runner.resumeToken,
            blockKey: block.key,
            mimeType: blob.type,
            size: blob.size,
          }),
        });
        const meta = await metaRes.json();
        if (!metaRes.ok) throw new Error(meta.error ?? "Upload setup failed");
        const putRes = await fetch(`${meta.uploadUrl}`, {
          method: "POST",
          headers: { "Content-Type": blob.type },
          body: blob,
        });
        const putJson = await putRes.json();
        if (!putRes.ok) throw new Error(putJson.error ?? "Upload failed");
        onChange({ assetId: putJson.assetId, durationSeconds: seconds });
        setStatus("Saved. You can re-record if needed.");
      } catch (e) {
        setStatus(e instanceof Error ? e.message : "Upload failed");
      }
    };
    setSeconds(0);
    setRecording(true);
    recorder.start(1000);
  }

  function stopRecording() {
    if (!mediaRef.current || mediaRef.current.state === "inactive") return;
    if (seconds < minSec) {
      setStatus(`Record at least ${minSec} seconds.`);
      return;
    }
    mediaRef.current.stop();
    setRecording(false);
  }

  const timerLabel = useMemo(() => `${seconds}s / ${maxSec}s max`, [maxSec, seconds]);

  return (
    <div className="space-y-3">
      {block.body ? <p className="text-tf-ink-2">{block.body}</p> : null}
      <p className="font-mono text-xs text-tf-ink-3">
        {recording ? "Recording" : state.assetId ? "Clip ready" : "Ready"} · {timerLabel}
      </p>
      <div className="flex flex-wrap gap-2">
        {!recording ? (
          <button type="button" className="tf-btn-primary focus-tf" onClick={() => void startRecording()}>
            {state.assetId ? "Re-record" : "Start recording"}
          </button>
        ) : (
          <button
            type="button"
            className="tf-btn-secondary focus-tf"
            onClick={stopRecording}
            disabled={seconds < minSec}
          >
            Stop
          </button>
        )}
      </div>
      {status ? <p className="text-sm text-tf-ink-2">{status}</p> : null}
    </div>
  );
}

export function WalletProofView({
  block,
  value,
  onChange,
  runner,
}: {
  block: Extract<FormBlock, { type: "wallet_proof" }>;
  value: unknown;
  onChange: (v: unknown) => void;
  runner: RunnerContext;
}) {
  const wallet = useWallet();
  const state = (value && typeof value === "object" ? value : {}) as { passed?: boolean };
  const [msg, setMsg] = useState<string | null>(null);

  async function verify() {
    if (!wallet.publicKey || !wallet.signMessage) {
      setMsg("Connect a wallet that can sign messages.");
      return;
    }
    setMsg(null);
    const walletAddr = wallet.publicKey.toBase58();
    const issueRes = await fetch(`/api/forms/public/${runner.slug}/wallet-proof`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeToken: runner.resumeToken,
        action: "issue",
        wallet: walletAddr,
      }),
    });
    const issued = await issueRes.json();
    if (!issueRes.ok) {
      setMsg(issued.error ?? "Could not issue nonce");
      return;
    }
    const messageBytes = new TextEncoder().encode(issued.message as string);
    const sig = await wallet.signMessage(messageBytes);
    const verifyRes = await fetch(`/api/forms/public/${runner.slug}/wallet-proof`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeToken: runner.resumeToken,
        action: "verify",
        wallet: walletAddr,
        message: issued.message,
        signature: bs58.encode(sig),
      }),
    });
    const verified = await verifyRes.json();
    if (!verifyRes.ok) {
      setMsg(verified.error ?? "Verification failed");
      return;
    }
    onChange({ passed: true, pubkey: walletAddr });
    setMsg("Wallet verified.");
  }

  const needsWallet = !wallet.connected || !wallet.publicKey;

  return (
    <div className="space-y-3">
      {block.body ? <p className="text-tf-ink-2">{block.body}</p> : null}
      <WalletConnectReassurance />
      {needsWallet && state.passed !== true ? (
        <div className="rounded-xl border border-tf-line bg-tf-band p-3">
          <p className="mb-2 text-sm text-tf-ink-2">Connect a Solana wallet to continue.</p>
          <WalletMultiButton className="wallet-adapter-button-trigger !h-11 !w-full !bg-tf-surface !text-tf-ink focus-tf" />
        </div>
      ) : null}
      {!needsWallet && state.passed !== true ? <WalletSignExplainer /> : null}
      <button
        type="button"
        className="tf-btn-primary focus-tf"
        onClick={() => void verify()}
        disabled={state.passed === true || needsWallet}
      >
        {state.passed ? "Verified" : "Verify wallet"}
      </button>
      {msg ? <p className="text-sm text-tf-ink-2">{msg}</p> : null}
    </div>
  );
}

export function StudyRewardView({
  block,
  payoutUsdc,
  approvalLabel,
}: {
  block: Extract<FormBlock, { type: "study_reward" }>;
  payoutUsdc?: string | null;
  approvalLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-tf-line bg-tf-band p-4">
      <h3 className="text-lg font-medium text-tf-ink">{block.title}</h3>
      {block.body ? <p className="mt-2 text-sm text-tf-ink-2">{block.body}</p> : null}
      {payoutUsdc ? (
        <p className="mt-3 font-mono text-sm text-tf-ink">
          You earn <span className="text-tf-accent">{payoutUsdc} USDC</span> after brand approval.
        </p>
      ) : null}
      {approvalLabel ? <p className="mt-2 text-xs text-tf-ink-3">{approvalLabel}</p> : null}
    </div>
  );
}