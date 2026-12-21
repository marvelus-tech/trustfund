"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

const BEAT_COUNT = 4;
const BEAT_DURATIONS_MS = [3400, 4200, 4000, 4000] as const;

/** Beat 1 · cursor fade window (fraction of beat length) */
const BEAT1_CURSOR_FADE_START = 0.88;
const BEAT1_CURSOR_FADE_END = 0.98;

/** Beat 2 · quote appears ~0.9s into 4.2s beat */
const BEAT2_QUOTE_AT = 0.9 / 4.2;

/** Beat 3 · ms milestones on 4s beat */
const BEAT3_MS = {
  enterEnd: 850,
  cursorGlideStart: 850,
  cursorGlideEnd: 1450,
  clickStart: 1500,
  clickEnd: 1750,
  approvedAt: 1750,
} as const;

/** Beat 4 · ms milestones on 4s beat */
const BEAT4_MS = {
  enterEnd: 400,
  countUpStart: 400,
  countUpEnd: 1900,
} as const;
const BEAT_LABELS = ["Testing", "Voice note", "Approved", "Wallet paid"] as const;

const STAGE_HEIGHT_CLASS = "h-[28.125rem] md:h-[24.625rem]";

type BeatIndex = 0 | 1 | 2 | 3;

function formatRecTime(totalSeconds: number): string {
  const clamped = Math.min(42, Math.max(40, totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = Math.floor(clamped % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HeroBrowserVignette() {
  const [beat, setBeat] = useState<BeatIndex>(0);
  const [beatProgress, setBeatProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const beatStartRef = useRef<number>(Date.now());
  const rafRef = useRef<number>(0);
  const controlsId = useId();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const jumpToBeat = useCallback((index: BeatIndex) => {
    setBeat(index);
    setBeatProgress(0);
    beatStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (reduceMotion || paused) return;

    const tick = () => {
      const elapsed = Date.now() - beatStartRef.current;
      const duration = BEAT_DURATIONS_MS[beat];
      const progress = Math.min(1, elapsed / duration);
      setBeatProgress(progress);

      if (elapsed >= duration) {
        const next = ((beat + 1) % BEAT_COUNT) as BeatIndex;
        setBeat(next);
        setBeatProgress(0);
        beatStartRef.current = Date.now();
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [beat, paused, reduceMotion]);

  const recSeconds = 40 + beatProgress * 2;
  const beat1CalloutVisible = beat === 0 && beatProgress > 0.52;
  const beat1CursorVisible = beat === 0;
  const beat1CursorOpacity =
    beat !== 0
      ? 0
      : beatProgress < BEAT1_CURSOR_FADE_START
        ? 1
        : beatProgress >= BEAT1_CURSOR_FADE_END
          ? 0
          : 1 -
            (beatProgress - BEAT1_CURSOR_FADE_START) /
              (BEAT1_CURSOR_FADE_END - BEAT1_CURSOR_FADE_START);

  const beat2Playing = beat === 1;
  const beat2Playhead = beat === 1 ? Math.min(0.42, beatProgress * 0.48) : 0;
  const beat2QuoteVisible = beat === 1 && beatProgress >= BEAT2_QUOTE_AT;

  const beat3Progress = beat === 2 ? beatProgress : 0;
  const beat3Ms = beat3Progress * BEAT_DURATIONS_MS[2];
  const beat3EnterT = Math.min(1, beat3Ms / BEAT3_MS.enterEnd);
  const beat3Approved = beat === 2 && beat3Ms >= BEAT3_MS.approvedAt;
  const beat3Pressing =
    beat === 2 && beat3Ms >= BEAT3_MS.clickStart && beat3Ms < BEAT3_MS.clickEnd;
  const beat3CursorGlideT =
    beat3Ms <= BEAT3_MS.cursorGlideStart
      ? 0
      : beat3Ms >= BEAT3_MS.cursorGlideEnd
        ? 1
        : (beat3Ms - BEAT3_MS.cursorGlideStart) /
          (BEAT3_MS.cursorGlideEnd - BEAT3_MS.cursorGlideStart);
  const beat3CursorOpacity =
    beat !== 2 || beat3Ms < BEAT3_MS.cursorGlideStart
      ? 0
      : beat3Ms >= BEAT3_MS.clickEnd
        ? Math.max(0, 1 - (beat3Ms - BEAT3_MS.clickEnd) / 280)
        : 1;
  const beat3ShowCursor = beat === 2 && beat3CursorOpacity > 0.02;

  const beat4Progress = beat === 3 ? beatProgress : 0;
  const beat4Ms = beat4Progress * BEAT_DURATIONS_MS[3];
  const beat4EnterT = Math.min(1, beat4Ms / BEAT4_MS.enterEnd);
  const beat4CountT =
    beat4Ms < BEAT4_MS.countUpStart
      ? 0
      : beat4Ms >= BEAT4_MS.countUpEnd
        ? 1
        : (beat4Ms - BEAT4_MS.countUpStart) /
          (BEAT4_MS.countUpEnd - BEAT4_MS.countUpStart);

  const handleStageKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      jumpToBeat(((beat + 1) % BEAT_COUNT) as BeatIndex);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      jumpToBeat(((beat + BEAT_COUNT - 1) % BEAT_COUNT) as BeatIndex);
    }
  };

  return (
    <figure className="m-0 flex flex-col">
      <div
        className="rounded-[1.375rem] border border-[#DCD6C9] bg-[#E9E5DC] p-3 shadow-[inset_0_1px_2px_rgba(17,20,24,0.04)] md:p-5"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPaused(false);
          }
        }}
      >
        <div
          className={`relative ${STAGE_HEIGHT_CLASS} overflow-hidden`}
          role="group"
          aria-roledescription="carousel"
          aria-label="Study workflow preview"
          aria-live="polite"
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
        >
          <div
            className="hero-beat-layer absolute inset-0 flex flex-col transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
            style={{
              opacity: beat < 2 ? 1 : 0,
              transform: beat < 2 ? "translateY(0)" : "translateY(-10px)",
              pointerEvents: beat < 2 ? "auto" : "none",
            }}
          >
            <div className="shrink-0 overflow-hidden rounded-[0.875rem] bg-white shadow-[0_8px_28px_rgba(17,20,24,0.10),0_1px_2px_rgba(17,20,24,0.06),0_0_0_1px_rgba(17,20,24,0.05)]">
              <BrowserTitleBar recTime={formatRecTime(recSeconds)} />
              <SwapViewport
                showCallout={beat1CalloutVisible}
                showCursor={beat1CursorVisible && beat1CursorOpacity > 0.02}
                cursorProgress={beat === 0 ? beatProgress : 1}
                cursorOpacity={beat1CursorOpacity}
              />
            </div>

            <div className="mt-4 flex min-h-0 flex-1 flex-col justify-end md:mt-5">
              <AudioStrip
                playing={beat2Playing}
                playheadRatio={beat2Playhead}
                audible={beat === 1}
                dimmed={beat === 0}
              />
              <p
                className="mt-2.5 pl-11 pr-1 text-[0.97rem] leading-snug text-tf-ink transition-opacity duration-500 motion-reduce:transition-none"
                style={{ opacity: beat2QuoteVisible ? 1 : 0 }}
              >
                <span className="font-serif italic">
                  &ldquo;Wallet popup hid the slippage warning.&rdquo;
                </span>
              </p>
            </div>
          </div>

          <div
            className="hero-beat-layer absolute inset-0 flex items-stretch transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
            style={{
              opacity: beat === 2 ? 1 : 0,
              transform:
                beat === 2 ? "translateY(0)" : beat === 3 ? "translateY(-10px)" : "translateY(12px)",
              pointerEvents: beat === 2 ? "auto" : "none",
            }}
          >
            <StudyApprovalModule
              enterT={beat3EnterT}
              approved={beat3Approved}
              pressing={beat3Pressing}
              showCursor={beat3ShowCursor}
              cursorGlideT={easeInOutCubic(beat3CursorGlideT)}
              cursorOpacity={beat3CursorOpacity}
              clickPulse={beat3Pressing}
            />
          </div>

          <div
            className="hero-beat-layer absolute inset-0 flex items-stretch transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
            style={{
              opacity: beat === 3 ? 1 : 0,
              transform: beat === 3 ? "translateY(0)" : "translateY(12px)",
              pointerEvents: beat === 3 ? "auto" : "none",
            }}
          >
            <WalletPaidModule enterT={beat4EnterT} countT={easeInOutCubic(beat4CountT)} />
          </div>
        </div>

        <div className="mt-4 border-t border-[#DCD6C9]/80 pt-3" id={controlsId} role="tablist" aria-label="Preview beats">
          <div className="flex flex-nowrap gap-0.5 md:gap-3">
            {BEAT_LABELS.map((label, index) => {
              const i = index as BeatIndex;
              const active = beat === i;
              const fill =
                active && !reduceMotion && !paused ? beatProgress : active ? 1 : 0;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  id={`${controlsId}-tab-${index}`}
                  className="group flex min-w-0 flex-1 flex-col gap-1 rounded-md px-0.5 py-1 text-left focus-tf md:gap-1.5 md:px-1"
                  onClick={() => jumpToBeat(i)}
                >
                  <span
                    className={`truncate whitespace-nowrap text-[0.56rem] font-medium tracking-wide transition-colors sm:text-[0.62rem] md:text-[0.72rem] ${
                      active ? "text-tf-ink" : "text-tf-ink-3 group-hover:text-tf-ink-2"
                    }`}
                  >
                    {label}
                  </span>
                  <span className="relative h-0.5 w-full overflow-hidden rounded-full bg-[#D3CCBF]">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-tf-accent transition-[width] duration-100 ease-linear motion-reduce:transition-none"
                      style={{ width: `${fill * 100}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          {reduceMotion ? (
            <p className="mt-2 text-[0.65rem] text-tf-ink-3">
              Reduced motion: use tabs or arrow keys to step through beats.
            </p>
          ) : null}
        </div>
      </div>
      <figcaption className="mt-2.5 px-1 text-right text-[0.66rem] tracking-wide text-tf-ink-3">
        Illustrative sample, not a live study
      </figcaption>
    </figure>
  );
}

function RecRecordingPill({ time }: { time: string }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-[#FDECEA] px-2 font-mono text-[0.6875rem] font-medium tracking-wide text-[#B42318]">
      <span>REC</span>
      <span className="font-semibold tabular-nums">{time}</span>
    </span>
  );
}

function BrowserTitleBar({ recTime }: { recTime: string }) {
  return (
    <div className="flex h-[2.625rem] items-center gap-3 border-b border-tf-line-on-white px-3.5">
      <div className="flex gap-1.5" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
      </div>
      <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-tf-line-on-white bg-tf-paper px-2 font-mono text-[0.6875rem] text-tf-ink-3">
        app.protocol.xyz/swap
      </span>
      <RecRecordingPill time={recTime} />
    </div>
  );
}

function SwapViewport({
  showCallout,
  showCursor,
  cursorProgress,
  cursorOpacity = 1,
}: {
  showCallout: boolean;
  showCursor: boolean;
  cursorProgress: number;
  cursorOpacity?: number;
}) {
  const eased = easeInOutCubic(Math.min(1, cursorProgress / 0.78));
  const cursorX = 8 + eased * 86;
  const cursorY = 12 + eased * 198;

  return (
    <div className="relative h-[296px] bg-gradient-to-b from-[#FCFBF9] to-[#F7F5F1] md:h-[270px]">
      <div className="absolute left-2.5 top-3 w-[calc(100%-5.75rem)] max-w-[268px] rounded-[0.875rem] border border-black/[0.06] bg-white p-3 shadow-[0_10px_26px_-10px_rgba(17,20,24,0.14)] md:left-[1.625rem] md:top-6 md:w-[min(268px,72%)] md:p-3.5">
        <p className="mb-2 flex justify-between text-[0.8125rem] font-semibold md:mb-2.5 md:text-sm">
          <span>Swap</span>
        </p>
        <div className="flex h-10 items-center justify-between rounded-[0.625rem] border border-tf-line-on-white bg-tf-surface-2 px-3 text-xs text-tf-ink-3 md:h-11">
          <span>You pay</span>
          <span className="font-mono text-[0.9375rem] font-medium text-tf-ink">
            250.00 <em className="not-italic text-tf-ink-3">USDC</em>
          </span>
        </div>
        <div className="mt-1.5 flex h-10 items-center justify-between rounded-[0.625rem] border border-tf-line-on-white bg-tf-surface-2 px-3 text-xs text-tf-ink-3 md:h-11">
          <span>You receive</span>
          <span className="font-mono text-[0.9375rem] font-medium text-tf-ink">
            1.84 <em className="not-italic text-tf-ink-3">SOL</em>
          </span>
        </div>
        <p
          className="mt-2 flex min-h-8 items-center gap-2 rounded-lg bg-tf-pending-soft px-2.5 py-1 text-[0.74rem] font-medium leading-tight text-tf-pending transition-[opacity,outline-color,transform] duration-300 motion-reduce:transition-none md:text-[0.78rem]"
          style={{
            opacity: showCallout ? 1 : 0,
            transform: showCallout ? "scale(1)" : "scale(0.98)",
            outline: showCallout ? "2px solid #D9912B" : "2px solid transparent",
            outlineOffset: "3px",
          }}
        >
          Slippage warning hidden
        </p>
        <div
          className={`mt-2.5 grid h-9 place-items-center rounded-[0.625rem] bg-tf-ink text-[0.78rem] font-medium text-white transition-shadow duration-300 md:mt-3 md:h-[2.375rem] md:text-[0.8125rem] ${
            showCallout ? "shadow-[0_0_0_2px_rgba(217,145,43,0.35)]" : ""
          }`}
        >
          Confirm swap
        </div>
      </div>

      {showCursor ? (
        <HeroPointerCursor left={cursorX} top={cursorY} opacity={cursorOpacity} />
      ) : null}

      <div className="absolute bottom-2.5 right-2.5 h-[4.25rem] w-[6rem] overflow-hidden rounded-xl border-[2.5px] border-white bg-white shadow-[0_14px_30px_-8px_rgba(17,20,24,0.30)] md:bottom-5 md:right-[1.375rem] md:h-[6.25rem] md:w-[9.125rem]">
        <Image
          src="/images/tester-webcam-pov.png"
          alt="Tester webcam while recording"
          fill
          sizes="(max-width: 768px) 104px, 146px"
          className="object-cover object-[56%_30%]"
        />
        <span className="absolute bottom-1.5 left-1.5 inline-flex h-[1.125rem] items-center rounded bg-tf-ink/80 px-1.5 font-mono text-[0.58rem] font-medium tracking-wide text-white">
          MIC
        </span>
      </div>
    </div>
  );
}

function HeroPointerCursor({
  left,
  top,
  right,
  bottom,
  opacity = 1,
  clickPulse = false,
}: {
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
  opacity?: number;
  clickPulse?: boolean;
}) {
  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        ...(left !== undefined ? { left: `${left}px` } : {}),
        ...(top !== undefined ? { top: `${top}px` } : {}),
        ...(right !== undefined ? { right: `${right}px` } : {}),
        ...(bottom !== undefined ? { bottom: `${bottom}px` } : {}),
        opacity,
        transition: "opacity 260ms ease-out",
      }}
      aria-hidden
    >
      {clickPulse ? (
        <span className="hero-stage-cursor-pulse absolute left-0.5 top-0.5 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      ) : null}
      <svg
        className="hero-stage-cursor relative"
        width="22"
        height="24"
        viewBox="0 0 22 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4.25 2.5L4.25 18.75L9.1 14.35L12.85 21.6L15.65 20.15L11.9 12.9L18.25 12.9L4.25 2.5Z"
          fill="white"
          stroke="#111418"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function AudioStrip({
  playing,
  playheadRatio,
  audible,
  dimmed,
}: {
  playing: boolean;
  playheadRatio: number;
  audible: boolean;
  dimmed: boolean;
}) {
  return (
    <div
      className="flex items-center gap-3.5 px-1 transition-opacity duration-300 motion-reduce:transition-none"
      style={{ opacity: audible ? 1 : dimmed ? 0 : 0.35 }}
      aria-hidden={!audible}
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[0.62rem] shadow-[0_0_0_1px_rgba(17,20,24,0.06)]"
        aria-hidden
      >
        {playing ? "❚❚" : "▶"}
      </span>
      <div className="relative h-7 flex-1">
        <WaveformBars playing={playing && audible} playheadRatio={playheadRatio} />
        <span
          className="absolute top-[0.2rem] h-[1.375rem] w-0.5 rounded-sm bg-[#C9821A] transition-[left] duration-75 ease-linear motion-reduce:transition-none"
          style={{ left: `${playheadRatio * 100}%` }}
          aria-hidden
        />
      </div>
      <span className="font-mono text-[0.7rem] text-tf-ink-3">02:05</span>
    </div>
  );
}

function WaveformBars({
  playing,
  playheadRatio,
}: {
  playing: boolean;
  playheadRatio: number;
}) {
  const playedThrough = Math.floor(playheadRatio * 48);
  return (
    <div className="absolute inset-0 flex items-center gap-0.5" aria-hidden>
      <span className="absolute left-0 right-0 top-[0.8rem] h-1 rounded-sm bg-[#D3CCBF]" />
      <div className="relative z-[1] flex h-7 w-full items-center gap-0.5">
        {Array.from({ length: 48 }, (_, i) => {
          const h = 4 + Math.abs(Math.sin(i * 0.37) + Math.cos(i * 0.11)) * 10;
          const played = i <= playedThrough;
          return (
            <i
              key={i}
              className={`hero-wave-bar block min-w-[2px] flex-1 rounded-sm ${
                played ? "bg-tf-accent" : "bg-[#CFC8BA]"
              } ${playing ? "hero-wave-bar--active" : ""}`}
              style={
                {
                  "--bar-h": `${h}px`,
                  animationDelay: playing ? `${(i % 12) * 45}ms` : undefined,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
}

function lerpCoord(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

function StudyApprovalModule({
  enterT,
  approved,
  pressing,
  showCursor,
  cursorGlideT,
  cursorOpacity,
  clickPulse,
}: {
  enterT: number;
  approved: boolean;
  pressing: boolean;
  showCursor: boolean;
  cursorGlideT: number;
  cursorOpacity: number;
  clickPulse: boolean;
}) {
  const [stackedFooter, setStackedFooter] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setStackedFooter(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const glide = cursorGlideT;
  const cursorRight = stackedFooter
    ? lerpCoord(28, 168, glide)
    : lerpCoord(180, 76, glide);
  const cursorBottom = stackedFooter
    ? lerpCoord(96, 30, glide)
    : lerpCoord(72, 26, glide);
  const enterOpacity = 0.4 + enterT * 0.6;
  const enterY = (1 - enterT) * 8;

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[0.875rem] bg-white shadow-[0_8px_28px_rgba(17,20,24,0.10),0_1px_2px_rgba(17,20,24,0.06),0_0_0_1px_rgba(17,20,24,0.05)] motion-reduce:transform-none"
      style={{
        opacity: enterOpacity,
        transform: `translateY(${enterY}px)`,
      }}
    >
      {showCursor ? (
        <HeroPointerCursor
          right={cursorRight}
          bottom={cursorBottom}
          opacity={cursorOpacity}
          clickPulse={clickPulse}
        />
      ) : null}
      <div className="border-b border-tf-line-on-white px-3.5 py-3 md:px-4 md:py-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[0.625rem] font-medium tracking-[0.1em] text-tf-ink-3 transition-colors duration-300 motion-reduce:transition-none md:text-[0.6875rem]">
              {approved ? "SESSION APPROVED" : "READY TO REVIEW"}
            </p>
            <p className="mt-0.5 font-mono text-[0.78rem] font-semibold tracking-wide text-tf-ink md:text-sm">
              STUDY #042
            </p>
          </div>
          <span className="inline-flex max-w-full items-center rounded-full border border-tf-line-on-white bg-tf-surface-2 px-2 py-1 font-mono text-[0.62rem] tracking-wide text-tf-ink-2 md:text-[0.66rem]">
            02:05 · Solana swap UX
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3.5 py-2 text-[0.78rem] text-tf-ink-2 md:px-4 md:py-3 md:text-[0.84rem]">
        {(
          [
            { label: "Tester wallet", value: "7xKX…9pQ2", emphasis: false },
            { label: "Escrow vault", value: "$25.00 USDC", emphasis: true },
            { label: "Tester keeps", value: "100%", emphasis: false },
          ] as const
        ).map((row) => (
          <div
            className="flex justify-between gap-3 border-b border-tf-line-on-white py-2 last:border-b-0"
            key={row.label}
          >
            <span>{row.label}</span>
            <span
              className={`font-mono text-[0.75rem] tabular-nums md:text-[0.8125rem] ${
                row.emphasis ? "font-semibold text-tf-ink" : "text-tf-ink"
              }`}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-tf-line-on-white px-3.5 py-3 md:px-4 md:py-3.5">
        {approved ? (
          <div className="space-y-1.5">
            <span className="font-mono text-xs font-semibold tracking-wide text-tf-escrow">
              APPROVED
            </span>
            <p className="font-mono text-[0.78rem] font-semibold tabular-nums text-tf-ink md:text-sm">
              Releasing $25.00 USDC to tester
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex flex-wrap items-center gap-1.5 font-mono text-[0.65rem] font-medium tracking-wide text-tf-escrow md:text-xs">
              <span>ESCROW LOCKED</span>
              <span className="font-semibold tabular-nums text-tf-ink">$25.00 USDC</span>
            </span>
            <span
              className={`inline-flex h-10 shrink-0 items-center justify-center rounded-[0.625rem] bg-tf-escrow px-4 text-sm font-medium text-white transition-[transform,box-shadow] duration-150 ${
                pressing
                  ? "scale-[0.97] brightness-95 shadow-[0_0_0_3px_rgba(15,122,74,0.28)]"
                  : ""
              }`}
            >
              Approve &amp; Pay $25
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function WalletPaidModule({ enterT, countT }: { enterT: number; countT: number }) {
  const balanceUsd = 140 + countT * 25;
  const balanceLabel = `$${balanceUsd.toFixed(2)} USDC`;
  const enterOpacity = 0.35 + enterT * 0.65;
  const enterY = (1 - enterT) * 10;

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden rounded-[0.875rem] bg-white shadow-[0_8px_28px_rgba(17,20,24,0.10),0_1px_2px_rgba(17,20,24,0.06),0_0_0_1px_rgba(17,20,24,0.05)] motion-reduce:transform-none"
      style={{
        opacity: enterOpacity,
        transform: `translateY(${enterY}px)`,
        transition: "opacity 320ms ease-out, transform 320ms ease-out",
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-tf-line-on-white px-3.5 py-3 md:px-4">
        <span className="font-mono text-[0.625rem] font-medium tracking-[0.1em] text-tf-ink-3 md:text-[0.6875rem]">
          SOLANA WALLET
        </span>
        <span className="font-mono text-[0.7rem] tabular-nums text-tf-ink md:text-xs">7xKX…9pQ2</span>
      </div>

      <div className="flex flex-1 flex-col px-3.5 py-4 md:px-4 md:py-5">
        <div className="space-y-2 text-center">
          <span className="inline-flex h-6 items-center rounded-full bg-[#E8F5EE] px-2.5 font-mono text-[0.62rem] font-semibold tracking-wide text-[#0F7A4A] md:text-[0.66rem]">
            DEPOSIT CONFIRMED
          </span>
          <p className="font-mono text-xl font-bold tabular-nums text-[#0F7A4A] md:text-2xl">
            +$25.00 USDC
          </p>
          <p className="text-[0.78rem] font-medium text-tf-ink-2 md:text-sm">
            USDC arrived in your wallet
          </p>
        </div>

        <div className="mt-5 rounded-lg border border-tf-line-on-white bg-tf-surface-2 px-3 py-3 md:mt-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.78rem] font-medium text-tf-ink-2 md:text-sm">USDC Balance</span>
            <span className="font-mono text-[0.95rem] font-semibold tabular-nums text-tf-ink md:text-base">
              {balanceLabel}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-0 text-[0.75rem] text-tf-ink-2 md:mt-5 md:text-[0.8rem]">
          {[
            { label: "From", value: "Trust Fund Study #042" },
            { label: "Tester fee", value: "$0.00 (100% kept)" },
            { label: "Tx", value: "4nR9…k8Vz · Confirmed on Solana", mono: true },
          ].map((row) => (
            <div
              className="flex justify-between gap-3 border-b border-tf-line-on-white py-2 last:border-b-0"
              key={row.label}
            >
              <span>{row.label}</span>
              <span
                className={`text-right ${row.mono ? "font-mono text-[0.68rem] tabular-nums md:text-[0.72rem]" : ""}`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}