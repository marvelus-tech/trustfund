"use client";

import { useState } from "react";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { stepsShowcase } = prelaunchHome;

export function StepsShowcase() {
  const [active, setActive] = useState(1);

  return (
    <section className="ledger-section border-t-0 bg-tf-paper">
      <LedgerFrame className="grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-12">
        <div>
          <p className="ledger-eyebrow">
            <span className="text-tf-accent-dim">02</span> {stepsShowcase.eyebrow}
          </p>
          <h2 className="ledger-display-h2 mt-4">
            {stepsShowcase.heading}
            <span className="text-tf-ink-2"> {stepsShowcase.headingMuted}</span>
          </h2>
          <ol className="relative mt-8 list-none space-y-0">
            {stepsShowcase.items.map((item, index) => {
              const on = index === active;
              return (
                <li key={item.id} className="relative grid grid-cols-[2rem_1fr] gap-4 py-3">
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    className={`relative z-[1] flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[0.72rem] font-medium focus-tf ${
                      on
                        ? "border-tf-ink bg-tf-ink text-white"
                        : "border-tf-line-strong bg-tf-paper text-tf-ink-3"
                    }`}
                    aria-current={on ? "step" : undefined}
                  >
                    {item.id}
                  </button>
                  <StepBody item={item} on={on} onSelect={() => setActive(index)} />
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative rounded-[1.25rem] border border-tf-line bg-tf-band p-5 md:p-7">
          <span className="absolute right-4 top-3.5 font-mono text-[0.625rem] tracking-[0.08em] text-tf-ink-3">
            STEP {stepsShowcase.items[active]?.id ?? "02"}, ILLUSTRATIVE
          </span>
          <StepStage active={active} />
        </div>
      </LedgerFrame>
    </section>
  );
}

function StepBody({
  item,
  on,
  onSelect,
}: {
  item: (typeof stepsShowcase.items)[number];
  on: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" onClick={onSelect} className="text-left focus-tf">
      <p className={`text-lg font-medium tracking-tight ${on ? "text-tf-ink" : "text-tf-ink-3"}`}>
        {item.title}
      </p>
      <p className={`mt-0.5 max-w-sm text-sm leading-relaxed ${on ? "text-tf-ink-2" : "text-tf-ink-3"}`}>
        {item.body}
      </p>
    </button>
  );
}

function StepStage({ active }: { active: number }) {
  if (active === 0) return <FundStage />;
  if (active === 2) return <ApproveStage />;
  return <RecordStage />;
}

function FundStage() {
  return (
    <div className="ledger-card mt-6 space-y-3 p-5 text-sm">
      <p className="font-medium">Fund study vault</p>
      <Field label="Study name" value="Wallet onboarding flow" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Slots" value="10" mono />
        <Field label="Payout each" value="$25.00" mono />
      </div>
      <Field label="Buyer fee (20%)" value="$5.00" mono />
      <Field label="Deposit required" value="$300.00" mono emphasis />
      <button type="button" className="ledger-btn-primary mt-2 h-10 text-sm">
        Fund vault
      </button>
      <p className="font-mono text-[0.65rem] text-tf-ink-3">Illustrative</p>
    </div>
  );
}

function RecordStage() {
  return (
    <div className="ledger-card mt-6 overflow-hidden">
      <BrowserBar url="jup.ag/perps" />
      <div className="grid min-h-[280px] md:grid-cols-[1.55fr_1fr]">
        <div className="border-r border-tf-line-on-white bg-white p-4">
          <p className="text-sm font-medium">Perps</p>
          <div className="mt-3 space-y-2">
            <Field label="Pay" value="250.00 USDC" compact mono />
            <Field label="Leverage" value="5×" compact mono />
          </div>
          <div className="mt-3 h-9 w-full rounded-lg bg-tf-ink text-center text-sm leading-9 text-white">
            Open long
          </div>
        </div>
        <TaskChecklist />
      </div>
      <div className="flex items-center gap-3 border-t border-tf-line-on-white bg-white px-4 py-3">
        <span className="font-mono text-[0.7rem] text-tf-ink-2">00:42</span>
        <div className="h-1 flex-1 rounded-full bg-tf-line-strong" />
        <span className="font-mono text-[0.7rem] text-tf-ink-3">02:05</span>
      </div>
    </div>
  );
}

function ApproveStage() {
  return (
    <div className="ledger-card mt-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tf-line-on-white pb-4">
        <div>
          <p className="text-sm font-medium">Tester clip submitted</p>
          <p className="font-mono text-[0.7rem] text-tf-ink-3">02:05 recorded · wallet verified</p>
        </div>
        <a href="/how-it-works" className="text-sm text-tf-accent-dim hover:underline focus-tf">
          Review flow
        </a>
      </div>
      <p className="mt-4 font-serif italic text-[0.95rem] leading-relaxed text-tf-ink">
        &ldquo;Confirm in wallet modal hid the slippage row.&rdquo;
      </p>
      <ApproveActions />
      <p className="mt-4 font-mono text-[0.7rem] text-tf-ink-3">
        Approved · $25.00 sent to tester · tx 5Kf…9Qa ↗
      </p>
    </div>
  );
}

function ApproveActions() {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <button type="button" className="ledger-btn-outline h-9 px-4">
        Reject
      </button>
      <button type="button" className="inline-flex h-9 items-center gap-2 rounded-[9px] bg-tf-escrow px-4 text-sm font-medium text-white">
        Approve <span className="font-mono tabular-nums">$25.00</span>
      </button>
    </div>
  );
}

function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex h-10 items-center gap-2 border-b border-tf-line-on-white bg-white px-3">
      <div className="flex gap-1" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
        <span className="h-2 w-2 rounded-full bg-[#E1DCD2]" />
      </div>
      <span className="max-w-[16rem] truncate font-mono text-[0.65rem] text-tf-ink-3">{url}</span>
      <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[0.65rem] font-medium text-[#B42318]">
        <span>REC</span>
        <span className="tabular-nums">00:42</span>
      </span>
    </div>
  );
}

function TaskChecklist() {
  const tasks = ["Connect your wallet", "Find the perps market", "Open a 5× long position", "Close the position"];
  return (
    <div className="flex flex-col bg-tf-surface-2 p-4">
      <p className="font-mono text-[0.65rem] font-medium tracking-wide text-tf-ink-3">TASK CHECKLIST, 2 / 4</p>
      <ul className="mt-2 space-y-2 text-[0.8rem]">
        {tasks.map((task, i) => (
          <li key={task} className={`flex gap-2 ${i === 2 ? "font-medium text-tf-ink" : "text-tf-ink-2"}`}>
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[0.55rem] ${
                i < 2 ? "border-tf-escrow bg-tf-escrow text-white" : i === 2 ? "border-tf-accent" : "border-tf-line-strong"
              }`}
            >
              {i < 2 ? "✓" : ""}
            </span>
            {task}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
  compact,
  emphasis,
}: {
  label: string;
  value: string;
  mono?: boolean;
  compact?: boolean;
  emphasis?: boolean;
}) {
  return (
    <FieldInner compact={compact} label={label} value={value} mono={mono} emphasis={emphasis} />
  );
}

function FieldInner({
  label,
  value,
  mono,
  compact,
  emphasis,
}: {
  label: string;
  value: string;
  mono?: boolean;
  compact?: boolean;
  emphasis?: boolean;
}) {
  return (
    <FieldShell compact={compact}>
      <span className="text-tf-ink-3">{label}</span>
      <span
        className={`${mono ? "font-mono tabular-nums" : ""} ${emphasis ? "font-medium text-tf-ink" : "text-tf-ink"}`}
      >
        {value}
      </span>
    </FieldShell>
  );
}

function FieldShell({
  compact,
  children,
}: {
  compact?: boolean;
  children: import("react").ReactNode;
}) {
  return (
    <div
      className={`flex justify-between gap-3 rounded-lg border border-tf-line-on-white bg-tf-surface-2 ${compact ? "px-2.5 py-2 text-xs" : "px-3 py-2.5 text-sm"}`}
    >
      {children}
    </div>
  );
}