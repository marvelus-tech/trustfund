"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { parseChromeMajorVersion } from "@/lib/browser";

type StudyTask = { id: string; title: string; instructions: string };

type Props = {
  studyId: string;
  submissionId: string;
  title: string;
  prototypeUrl: string;
  tasks: StudyTask[];
  minDurationSeconds: number;
  payoutUsdc: string;
};

type Step =
  | "brief"
  | "chrome"
  | "permissions"
  | "thinkaloud"
  | "tasks"
  | "upload"
  | "done";

type MicState = "idle" | "granted" | "denied";
type ScreenState = "idle" | "granted" | "denied";

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function mediaErrorMessage(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === "NotAllowedError") {
      return "Permission denied. Check browser site settings, then retry.";
    }
    if (err.name === "NotFoundError") {
      return "No microphone found. Plug in a mic and retry.";
    }
    return err.message;
  }
  return err instanceof Error ? err.message : "Permission request failed";
}

async function uploadPartWithRetry(
  blob: Blob,
  submissionId: string,
  partIndex: number,
  maxAttempts = 4,
): Promise<number> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const sig = await fetch(`/api/submissions/${submissionId}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partIndex }),
      });
      if (!sig.ok) {
        throw new Error("Could not get upload URL");
      }
      const { uploadUrl } = (await sig.json()) as { uploadUrl: string };
      const put = await fetch(uploadUrl, {
        method: "PUT",
        body: blob,
        headers: { "Content-Type": "video/webm" },
      });
      if (!put.ok) {
        throw new Error(`Upload failed (${put.status})`);
      }
      const result = (await put.json()) as { bytes?: number };
      return result.bytes ?? blob.size;
    } catch (e) {
      lastError = e instanceof Error ? e : new Error("Upload failed");
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
    }
  }
  throw lastError ?? new Error("Upload failed");
}

export function RecordingSession({
  studyId,
  submissionId,
  title,
  prototypeUrl,
  tasks,
  minDurationSeconds,
  payoutUsdc,
}: Props) {
  const [step, setStep] = useState<Step>("brief");
  const [taskIndex, setTaskIndex] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [micState, setMicState] = useState<MicState>("idle");
  const [screenState, setScreenState] = useState<ScreenState>("idle");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPartLabel, setUploadPartLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [chromeVersion, setChromeVersion] = useState<number | null>(null);
  const [exitConfirm, setExitConfirm] = useState(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const displayStreamRef = useRef<MediaStream | null>(null);
  const combinedStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const partsRef = useRef<Blob[]>([]);
  const uploadedBytesRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const releaseStreams = useCallback(() => {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    displayStreamRef.current?.getTracks().forEach((t) => t.stop());
    combinedStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    displayStreamRef.current = null;
    combinedStreamRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
  }, []);

  useEffect(() => {
    setChromeVersion(parseChromeMajorVersion(navigator.userAgent));
    return () => {
      releaseStreams();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [releaseStreams]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      if (startTimeRef.current) {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 500);
  }, []);

  async function requestMic() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      micStreamRef.current = stream;
      setMicState("granted");
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setMicLevel(Math.min(100, Math.round(avg)));
        if (micStreamRef.current) requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      setMicState("denied");
      setError(mediaErrorMessage(e));
    }
  }

  async function requestDisplay() {
    setError(null);
    if (!micStreamRef.current) {
      setError("Allow microphone first.");
      return;
    }
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "monitor" },
        audio: false,
      });
      displayStreamRef.current = display;
      const combined = new MediaStream([
        ...display.getVideoTracks(),
        ...micStreamRef.current.getAudioTracks(),
      ]);
      combinedStreamRef.current = combined;
      setScreenState("granted");
      setStep("thinkaloud");
    } catch (e) {
      setScreenState("denied");
      setError(mediaErrorMessage(e));
    }
  }

  function startRecorder() {
    const stream = combinedStreamRef.current;
    if (!stream) throw new Error("Streams not ready");
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    recorderRef.current = recorder;
    partsRef.current = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) partsRef.current.push(ev.data);
    };
    recorder.start(10_000);
    setRecording(true);
    startTimer();
  }

  async function finishAndUpload() {
    setStep("upload");
    setError(null);
    stopTimer();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      await new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
        recorder.stop();
      });
    }
    setRecording(false);
    releaseStreams();

    const duration = elapsed;
    if (duration < minDurationSeconds) {
      setError(
        `Session must be at least ${minDurationSeconds} seconds (currently ${duration}s).`,
      );
      setStep("tasks");
      return;
    }

    const blob = new Blob(partsRef.current, { type: "video/webm" });
    const chunkSize = 5 * 1024 * 1024;
    const chunks: Blob[] = [];
    for (let offset = 0; offset < blob.size; offset += chunkSize) {
      chunks.push(blob.slice(offset, offset + chunkSize));
    }
    if (chunks.length === 0) {
      chunks.push(blob);
    }
    const totalParts = chunks.length;

    uploadedBytesRef.current = 0;
    for (let i = 0; i < chunks.length; i++) {
      setUploadPartLabel(`Part ${i + 1} of ${totalParts}`);
      const bytes = await uploadPartWithRetry(chunks[i], submissionId, i);
      uploadedBytesRef.current += bytes;
      setUploadProgress(Math.round(((i + 1) / totalParts) * 100));
    }

    const complete = await fetch(`/api/submissions/${submissionId}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        partCount: chunks.length,
        durationSeconds: duration,
        uploadedBytes: uploadedBytesRef.current,
      }),
    });
    const body = (await complete.json()) as { error?: string };
    if (!complete.ok) {
      throw new Error(body.error ?? "Finalize failed");
    }
    setStep("done");
  }

  function handleExit() {
    if (step === "upload") return;
    if (recording || (step !== "brief" && step !== "done")) {
      setExitConfirm(true);
      return;
    }
    releaseStreams();
    stopTimer();
  }

  function confirmExit() {
    releaseStreams();
    stopTimer();
    setRecording(false);
    window.location.href = `/tester/feed/${studyId}`;
  }

  const currentTask = tasks[taskIndex];
  const focusMode = step !== "brief";

  return (
    <div
      className={
        focusMode
          ? "fixed inset-0 z-50 flex flex-col bg-tf-bg text-tf-text"
          : "space-y-4"
      }
    >
      <header
        className={
          focusMode
            ? "flex items-center justify-between border-b border-tf-border px-4 py-3"
            : "hidden"
        }
      >
        <SessionTimerDisplay recording={recording} step={step} elapsed={elapsed} />
        <p className="truncate px-4 text-sm font-medium">{title}</p>
        {step !== "upload" && step !== "done" ? (
          <button
            type="button"
            className="text-sm text-tf-muted hover:text-tf-danger"
            onClick={handleExit}
          >
            Exit
          </button>
        ) : (
          <span className="w-10" />
        )}
      </header>

      <MotionSafeContainer focusMode={focusMode}>
        {!focusMode ? (
          <Link
            href={`/tester/feed/${studyId}`}
            className="text-sm text-tf-muted hover:text-tf-accent"
          >
            ← Study details
          </Link>
        ) : null}

        {error ? (
          <p className="mb-4 rounded-lg border border-tf-danger/30 bg-tf-danger/5 px-3 py-2 text-sm text-tf-danger">
            {error}
          </p>
        ) : null}

        {exitConfirm ? (
          <div className="mb-4 rounded-xl border border-tf-border bg-tf-subtle p-4">
            <p className="text-sm font-medium">Leave without saving?</p>
            <p className="mt-1 text-sm text-tf-muted">
              Your recording will be discarded and the slot stays reserved until it expires.
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="tf-btn-secondary text-sm" onClick={() => setExitConfirm(false)}>
                Keep recording
              </button>
              <button type="button" className="tf-btn-primary text-sm !bg-tf-danger hover:!bg-[#a11830]" onClick={confirmExit}>
                Exit
              </button>
            </div>
          </div>
        ) : null}

        {step === "brief" ? (
          <Panel title="Before you record">
            <ul className="list-disc space-y-2 pl-5 text-sm text-tf-muted">
              <li>We capture screen and microphone while you complete tasks.</li>
              <li>Stop screen share when you finish to avoid extra capture.</li>
              <li>USDC pays out only after the brand approves your session.</li>
            </ul>
            <p className="text-sm text-tf-muted">
              Payout on approval: <strong className="text-tf-text">{payoutUsdc} USDC</strong> · Min{" "}
              {minDurationSeconds}s
            </p>
            <button type="button" className="tf-btn-primary mt-4" onClick={() => setStep("chrome")}>
              Continue
            </button>
          </Panel>
        ) : null}

        {step === "chrome" ? (
          <Panel title="Chrome check">
            <p className="text-sm">
              Chrome version: {chromeVersion ?? "unknown"}
              {chromeVersion !== null && chromeVersion < 121 ? (
                <span className="text-tf-danger"> (use 121+ for best capture support)</span>
              ) : null}
            </p>
            <p className="text-sm text-tf-muted">Use desktop Chrome on a stable connection.</p>
            <button type="button" className="tf-btn-primary mt-4" onClick={() => setStep("permissions")}>
              Check permissions
            </button>
          </Panel>
        ) : null}

        {step === "permissions" ? (
          <Panel title="Microphone and screen">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-tf-muted">
              <li>Allow microphone and confirm levels move below.</li>
              <li>Share your screen or the tab with the prototype.</li>
            </ol>
            <div className="mt-4 h-2 w-full overflow-hidden rounded bg-tf-grouped" aria-hidden>
              <div className="h-full bg-tf-accent transition-[width] motion-reduce:transition-none" style={{ width: `${micLevel}%` }} />
            </div>
            <p className="mt-2 text-xs text-tf-muted">
              Mic:{" "}
              {micState === "granted" ? (
                <span className="text-tf-success">Ready</span>
              ) : micState === "denied" ? (
                <span className="text-tf-danger">Blocked</span>
              ) : (
                "Not yet"
              )}{" "}
              · Screen:{" "}
              {screenState === "granted" ? (
                <span className="text-tf-success">Shared</span>
              ) : screenState === "denied" ? (
                <span className="text-tf-danger">Blocked</span>
              ) : (
                "Not yet"
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="tf-btn-primary" onClick={() => void requestMic()}>
                {micState === "denied" ? "Retry microphone" : "Allow microphone"}
              </button>
              <button
                type="button"
                className="tf-btn-secondary"
                disabled={micState !== "granted"}
                onClick={() => void requestDisplay()}
              >
                {screenState === "denied" ? "Retry screen share" : "Share screen"}
              </button>
            </div>
          </Panel>
        ) : null}

        {step === "thinkaloud" ? (
          <Panel title="Think aloud">
            <p className="text-sm text-tf-muted">
              Narrate confusion, expectations, and wins. Silent walkthroughs are often rejected.
            </p>
            <button
              type="button"
              className="tf-btn-primary mt-4"
              onClick={() => {
                try {
                  startRecorder();
                  setStep("tasks");
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Recorder failed");
                }
              }}
            >
              Start recording
            </button>
          </Panel>
        ) : null}

        {step === "tasks" ? (
          <Panel title={`Task ${taskIndex + 1} of ${tasks.length}`}>
            <p className="text-xs uppercase tracking-wide text-tf-muted">
              {recording ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-tf-danger motion-safe:animate-pulse motion-reduce:animate-none" />
                    Recording · {formatTimer(elapsed)}
                  </span>
                </>
              ) : (
                "Not recording"
              )}
            </p>
            <h3 className="mt-2 text-lg font-medium">{currentTask.title}</h3>
            <p className="text-sm text-tf-muted">{currentTask.instructions}</p>
            <p className="mt-3 text-sm">
              Open prototype:{" "}
              <a href={prototypeUrl} className="text-tf-link hover:underline" target="_blank" rel="noreferrer">
                {prototypeUrl}
              </a>
            </p>
            {taskIndex < tasks.length - 1 ? (
              <button type="button" className="tf-btn-primary mt-6" onClick={() => setTaskIndex((i) => i + 1)}>
                Next task
              </button>
            ) : (
              <button
                type="button"
                className="tf-btn-primary mt-6"
                onClick={() => void finishAndUpload().catch((e) => setError(String(e)))}
              >
                Finish and save upload
              </button>
            )}
          </Panel>
        ) : null}

        {step === "upload" ? (
          <Panel title="Saving your session">
            <p className="text-sm text-tf-muted">Keep this tab open until upload completes.</p>
            <MotionSafeContainer focusMode={false} className="mt-4 h-2 w-full overflow-hidden rounded bg-tf-grouped">
              <div
                className="h-full bg-tf-success transition-[width] motion-reduce:transition-none"
                style={{ width: `${uploadProgress}%` }}
              />
            </MotionSafeContainer>
            <p className="mt-2 text-sm tabular-nums">
              {uploadProgress}% {uploadPartLabel ? `· ${uploadPartLabel}` : ""}
            </p>
          </Panel>
        ) : null}

        {step === "done" ? (
          <Panel title="Session saved">
            <p className="text-sm text-tf-muted">
              Submission received. Payout:{" "}
              <strong className="text-tf-text">{payoutUsdc} USDC</strong> pending brand review.
            </p>
            <Link href="/tester/submissions" className="tf-btn-primary mt-4 inline-block">
              My submissions
            </Link>
            <Link href="/tester/feed" className="tf-btn-secondary mt-3 inline-block">
              Back to feed
            </Link>
          </Panel>
        ) : null}
      </MotionSafeContainer>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-lg tf-card-elevated space-y-2">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </div>
  );
}

function SessionTimerDisplay({
  recording,
  step,
  elapsed,
}: {
  recording: boolean;
  step: Step;
  elapsed: number;
}) {
  return (
    <span className="font-mono text-sm tabular-nums text-tf-muted">
      {recording || step === "tasks" ? formatTimer(elapsed) : "Session"}
    </span>
  );
}

function MotionSafeContainer({
  focusMode,
  className,
  children,
}: {
  focusMode: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const base = focusMode
    ? "flex flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8"
    : "mx-auto max-w-2xl space-y-4 px-0";
  return <div className={className ?? base}>{children}</div>;
}