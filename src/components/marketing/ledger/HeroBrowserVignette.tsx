import Image from "next/image";

import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { studyPreview } = prelaunchHome;

export function HeroBrowserVignette() {
  return (
    <figure className="m-0 flex flex-col">
      <div className="rounded-[1.375rem] border border-[#DCD6C9] bg-[#E9E5DC] p-[1.125rem] shadow-[inset_0_1px_2px_rgba(17,20,24,0.04)] md:p-5">
        <div className="overflow-hidden rounded-[0.875rem] bg-white shadow-[0_8px_28px_rgba(17,20,24,0.10),0_1px_2px_rgba(17,20,24,0.06),0_0_0_1px_rgba(17,20,24,0.05)]">
          <div className="flex h-[2.625rem] items-center gap-3 border-b border-tf-line-on-white px-3.5">
            <div className="flex gap-1.5" aria-hidden>
              <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
              <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
              <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
            </div>
            <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-tf-line-on-white bg-tf-paper px-2 font-mono text-[0.6875rem] text-tf-ink-3">
              app.protocol.xyz/swap
            </span>
            <span className="inline-flex h-6 items-center rounded-full bg-[#FDECEA] px-2 font-mono text-[0.6875rem] font-medium tracking-wide text-[#B42318]">
              REC <b className="font-semibold tabular-nums">{studyPreview.timestamp}</b>
            </span>
          </div>

          <div className="relative h-[250px] bg-gradient-to-b from-[#FCFBF9] to-[#F7F5F1] md:h-[270px]">
            <div className="absolute left-3 top-4 w-[min(268px,72%)] rounded-[0.875rem] border border-black/[0.06] bg-white p-3.5 shadow-[0_10px_26px_-10px_rgba(17,20,24,0.14)] md:left-[1.625rem] md:top-6">
              <p className="mb-2.5 flex justify-between text-sm font-semibold">
                <span>Swap</span>
              </p>
              <div className="flex h-11 items-center justify-between rounded-[0.625rem] border border-tf-line-on-white bg-tf-surface-2 px-3 text-xs text-tf-ink-3">
                <span>You pay</span>
                <span className="font-mono text-[0.9375rem] font-medium text-tf-ink">
                  250.00 <em className="not-italic text-tf-ink-3">USDC</em>
                </span>
              </div>
              <div className="mt-1.5 flex h-11 items-center justify-between rounded-[0.625rem] border border-tf-line-on-white bg-tf-surface-2 px-3 text-xs text-tf-ink-3">
                <span>You receive</span>
                <span className="font-mono text-[0.9375rem] font-medium text-tf-ink">
                  1.84 <em className="not-italic text-tf-ink-3">SOL</em>
                </span>
              </div>
              <p className="mt-2 flex h-8 items-center gap-2 rounded-lg bg-tf-pending-soft px-2.5 text-[0.78rem] font-medium text-tf-pending outline outline-2 outline-[#D9912B] outline-offset-[3px]">
                Slippage warning hidden
              </p>
              <div className="mt-3 grid h-[2.375rem] place-items-center rounded-[0.625rem] bg-tf-ink text-[0.8125rem] font-medium text-white">
                Confirm swap
              </div>
            </div>

            <div className="absolute bottom-3 right-3 h-[4.625rem] w-[6.5rem] overflow-hidden rounded-xl border-[2.5px] border-white bg-white shadow-[0_14px_30px_-8px_rgba(17,20,24,0.30)] md:bottom-5 md:right-[1.375rem] md:h-[6.25rem] md:w-[9.125rem]">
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
        </div>

        <div className="mt-6 flex items-center gap-3.5 px-1">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_rgba(17,20,24,0.06)]" aria-hidden>
            ▶
          </span>
          <div className="relative h-7 flex-1">
            <ScrubberBar />
            <span
              className="absolute top-[0.2rem] h-[1.375rem] w-0.5 rounded-sm bg-[#C9821A]"
              style={{ left: "34%" }}
              aria-hidden
            />
          </div>
          <span className="font-mono text-[0.7rem] text-tf-ink-3">02:05</span>
        </div>

        <p className="mt-2.5 pl-11 pr-1 text-[0.97rem] leading-snug text-tf-ink">
          <span className="font-serif italic">&ldquo;Wallet popup hid the slippage warning.&rdquo;</span>
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[0.875rem] bg-white px-4 py-3 shadow-[0_0_0_1px_rgba(17,20,24,0.05)]">
          <span className="font-mono text-xs font-medium tracking-wide text-tf-escrow">
            ESCROW LOCKED <b className="ml-2 text-tf-ink">$25.00 USDC</b>
          </span>
          <span className="inline-flex h-10 items-center gap-2 rounded-[0.625rem] bg-tf-escrow px-4 text-sm font-medium text-white">
            Approve &amp; Pay $25
          </span>
        </div>
      </div>
      <figcaption className="mt-2.5 px-1 text-right text-[0.66rem] tracking-wide text-tf-ink-3">
        Illustrative sample · not a live study
      </figcaption>
    </figure>
  );
}

function ScrubberBar() {
  return (
    <div className="absolute inset-0 flex items-center gap-0.5" aria-hidden>
      <span className="absolute left-0 right-0 top-[0.8rem] h-1 rounded-sm bg-[#D3CCBF]" />
      <div className="relative z-[1] flex h-7 w-full items-center gap-0.5">
        {Array.from({ length: 48 }, (_, i) => {
          const h = 4 + Math.abs(Math.sin(i * 0.37) + Math.cos(i * 0.11)) * 10;
          const played = i <= 16;
          return (
            <i
              key={i}
              className={`block min-w-[2px] flex-1 rounded-sm ${played ? "bg-tf-accent" : "bg-[#CFC8BA]"}`}
              style={{ height: `${h}px` }}
            />
          );
        })}
      </div>
    </div>
  );
}