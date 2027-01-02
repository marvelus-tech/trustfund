"use client";

import { useEffect, useState, type ReactNode } from "react";

import type { FormBlock } from "@/lib/forms/schema";
import type { LaunchStatus } from "@/lib/launch";
import {
  resolveThankYouChoiceHref,
  thankYouBlockUsesDualChoices,
} from "@/lib/forms/thank-you-choices";

import {
  MediaReactionView,
  PrototypeTaskView,
  RunnerContext,
  StudyRewardView,
  WalletProofView,
} from "./SignatureBlocks";

export type BlockRendererProps = {
  block: FormBlock;
  value: unknown;
  onChange: (value: unknown) => void;
  onAdvance?: () => void;
  error?: string;
  runner?: RunnerContext;
  studyRewardUsdc?: string | null;
  showViralCta?: boolean;
};

export function BlockRenderer({
  block,
  value,
  onChange,
  onAdvance,
  error,
  runner,
  studyRewardUsdc,
  showViralCta,
}: BlockRendererProps) {
  switch (block.type) {
    case "welcome":
      return <MotionWelcome block={block} onAdvance={onAdvance} />;
    case "thank_you":
      return <ThankYouView block={block} showViralCta={showViralCta} />;
    case "statement":
      return (
        <div className="space-y-3">
          <h2 className="text-2xl font-medium text-tf-ink md:text-[28px]">{block.title}</h2>
          {block.body ? <p className="text-tf-ink-2">{block.body}</p> : null}
        </div>
      );
    case "short_text":
      return (
        <FieldShell block={block} error={error}>
          <input
            className="w-full border-b border-tf-line bg-transparent py-2 text-lg text-tf-ink focus-tf focus:border-tf-accent"
            value={typeof value === "string" ? value : ""}
            placeholder={block.placeholder}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAdvance?.();
              }
            }}
          />
        </FieldShell>
      );
    case "long_text":
      return (
        <FieldShell block={block} error={error}>
          <textarea
            className="min-h-[140px] w-full rounded-[10px] border border-tf-line bg-tf-surface px-3 py-2 text-tf-ink focus-tf"
            value={typeof value === "string" ? value : ""}
            placeholder={block.placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        </FieldShell>
      );
    case "single_choice":
    case "multiple_choice":
      return (
        <FieldShell block={block} error={error}>
          <div className="mt-4 grid gap-2">
            {block.options.map((opt, idx) => {
              const selected =
                block.type === "single_choice"
                  ? value === opt.id
                  : Array.isArray(value) && value.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`rounded-[var(--tf-radius-card)] border px-4 py-3 text-left transition-colors focus-tf ${
                    selected
                      ? "border-tf-accent bg-tf-accent-soft"
                      : "border-tf-line bg-tf-surface hover:border-tf-line-strong"
                  }`}
                  onClick={() => {
                    if (block.type === "single_choice") {
                      onChange(opt.id);
                      setTimeout(() => onAdvance?.(), 280);
                    } else {
                      const current = Array.isArray(value) ? [...value] : [];
                      const next = current.includes(opt.id)
                        ? current.filter((id) => id !== opt.id)
                        : [...current, opt.id];
                      onChange(next);
                    }
                  }}
                >
                  <span className="flex w-full items-center justify-between gap-3">
                    <span className="min-w-0 flex-1 text-left">
                      <span className="font-medium text-tf-ink">{opt.label}</span>
                      {opt.description ? (
                        <span className="mt-1 block text-sm text-tf-ink-2">{opt.description}</span>
                      ) : null}
                    </span>
                    {idx < 9 ? (
                      <span className="hidden shrink-0 font-mono text-xs text-tf-ink-3 md:inline">
                        {idx + 1}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </FieldShell>
      );
    case "yes_no":
      return (
        <FieldShell block={block} error={error}>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["yes", "no"] as const).map((v) => (
              <button
                key={v}
                type="button"
                className={`rounded-2xl border px-4 py-6 text-lg font-medium capitalize focus-tf ${
                  value === v ? "border-tf-accent bg-tf-accent-soft" : "border-tf-line bg-tf-surface"
                }`}
                onClick={() => {
                  onChange(v);
                  setTimeout(() => onAdvance?.(), 280);
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </FieldShell>
      );
    case "opinion_scale":
    case "nps":
    case "csat":
    case "rating": {
      const max =
        block.type === "nps"
          ? 10
          : block.type === "csat"
            ? 5
            : block.type === "rating"
              ? block.max
              : block.max ?? 5;
      const min = block.type === "nps" ? 0 : block.type === "opinion_scale" ? (block.min ?? 1) : 1;
      const nums = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      return (
        <FieldShell block={block} error={error}>
          <div className="mt-4 flex flex-wrap gap-2">
            {nums.map((n) => (
              <button
                key={n}
                type="button"
                className={`h-10 min-w-10 rounded-[10px] border px-2 font-mono text-sm focus-tf ${
                  value === n ? "border-tf-accent bg-tf-accent text-white" : "border-tf-line"
                }`}
                onClick={() => {
                  onChange(n);
                  setTimeout(() => onAdvance?.(), 280);
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </FieldShell>
      );
    }
    case "number":
      return (
        <FieldShell block={block} error={error}>
          <input
            type="number"
            className="w-full max-w-xs border-b border-tf-line bg-transparent py-2 text-lg focus-tf"
            value={typeof value === "number" ? value : ""}
            onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAdvance?.();
              }
            }}
          />
        </FieldShell>
      );
    case "date":
      return (
        <FieldShell block={block} error={error}>
          <input
            type="date"
            className="rounded-[10px] border border-tf-line px-3 py-2 focus-tf"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </FieldShell>
      );
    case "email":
    case "url":
      return (
        <FieldShell block={block} error={error}>
          <input
            type={block.type === "email" ? "email" : "url"}
            className="w-full border-b border-tf-line bg-transparent py-2 text-lg focus-tf"
            value={typeof value === "string" ? value : ""}
            placeholder={block.placeholder}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAdvance?.();
              }
            }}
          />
        </FieldShell>
      );
    case "prototype_task":
      return (
        <FieldShell block={block} error={error}>
          <PrototypeTaskView block={block} value={value} onChange={onChange} />
        </FieldShell>
      );
    case "media_reaction":
      return (
        <FieldShell block={block} error={error}>
          {runner ? (
            <MediaReactionView block={block} value={value} onChange={onChange} runner={runner} />
          ) : (
            <p className="text-sm text-tf-ink-2">Media capture is available in the live runner.</p>
          )}
        </FieldShell>
      );
    case "wallet_proof":
      return (
        <FieldShell block={block} error={error}>
          {runner ? (
            <WalletProofView block={block} value={value} onChange={onChange} runner={runner} />
          ) : (
            <p className="text-sm text-tf-ink-2">Wallet proof is available in the live runner.</p>
          )}
        </FieldShell>
      );
    case "study_reward":
      return (
        <StudyRewardView block={block} payoutUsdc={studyRewardUsdc} approvalLabel="Status updates in your submissions list." />
      );
    case "matrix":
      return (
        <FieldShell block={block} error={error}>
          <div className="mt-4 space-y-4">
            {block.rows.map((row) => {
              const rowVal = (value && typeof value === "object" ? value : {}) as Record<string, string>;
              return (
                <div key={row.id} className="border-t border-tf-line pt-3">
                  <p className="font-mono text-xs uppercase tracking-wide text-tf-ink-3">{row.label}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {block.columns.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        className={`rounded-[10px] border px-3 py-1.5 text-sm focus-tf ${
                          rowVal[row.id] === col.id
                            ? "border-tf-accent bg-tf-accent-soft"
                            : "border-tf-line"
                        }`}
                        onClick={() => onChange({ ...rowVal, [row.id]: col.id })}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </FieldShell>
      );
    default:
      return null;
  }
}

function FieldShell({
  block,
  children,
  error,
}: {
  block: FormBlock;
  children: ReactNode;
  error?: string;
}) {
  if (
    block.type === "welcome" ||
    block.type === "thank_you" ||
    block.type === "statement" ||
    block.type === "study_reward"
  ) {
    return <>{children}</>;
  }
  return (
    <div className="space-y-2">
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-tf-ink-3">
        {block.type.replace(/_/g, " ")}
      </p>
      <h2 className="text-2xl font-medium text-tf-ink md:text-[28px]">{block.title}</h2>
      {children}
      {error ? <p className="text-sm text-tf-danger">{error}</p> : null}
    </div>
  );
}

function MotionWelcome({
  block,
  onAdvance,
}: {
  block: Extract<FormBlock, { type: "welcome" }>;
  onAdvance?: () => void;
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-medium text-tf-ink md:text-4xl">{block.title}</h1>
      {block.body ? <p className="max-w-xl text-lg text-tf-ink-2">{block.body}</p> : null}
      {block.estimatedMinutes ? (
        <p className="font-mono text-sm text-tf-ink-3">About {block.estimatedMinutes} minutes</p>
      ) : null}
      <button type="button" className="tf-btn-primary mt-4 focus-tf" onClick={() => onAdvance?.()}>
        {block.buttonLabel ?? "Start"}
      </button>
    </div>
  );
}

function useLaunchStatus(): Pick<LaunchStatus, "launched"> | null {
  const [launch, setLaunch] = useState<Pick<LaunchStatus, "launched"> | null>(null);
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/launch/status")
      .then((r) => r.json())
      .then((data: LaunchStatus) => {
        if (!cancelled) setLaunch({ launched: data.launched });
      })
      .catch(() => {
        if (!cancelled) setLaunch({ launched: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return launch;
}

function ThankYouChoiceButton({
  choice,
  variant,
  launch,
}: {
  choice: NonNullable<Extract<FormBlock, { type: "thank_you" }>["primaryChoice"]>;
  variant: "primary" | "secondary";
  launch: Pick<LaunchStatus, "launched"> | null;
}) {
  const href = resolveThankYouChoiceHref(choice, launch);
  if (!href) return null;
  const className =
    variant === "primary"
      ? "tf-btn-primary w-full justify-center px-5 py-3 text-base focus-tf sm:w-auto"
      : "tf-btn-secondary w-full justify-center px-5 py-3 text-base focus-tf sm:w-auto";
  return (
    <div className="flex flex-col gap-1.5 sm:items-start">
      <a href={href} className={`inline-flex ${className}`}>
        {choice.label}
      </a>
      {choice.helper ? <p className="max-w-md text-sm text-tf-ink-3">{choice.helper}</p> : null}
    </div>
  );
}

function ThankYouView({
  block,
  showViralCta,
}: {
  block: Extract<FormBlock, { type: "thank_you" }>;
  showViralCta?: boolean;
}) {
  const launch = useLaunchStatus();
  const dual = thankYouBlockUsesDualChoices(block);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-3xl font-medium text-tf-ink">{block.title}</h2>
        {block.body ? <p className="text-lg text-tf-ink-2">{block.body}</p> : null}
      </div>
      {dual ? (
        <div className="flex flex-col gap-4 border-t border-tf-line pt-6">
          <ThankYouChoiceButton choice={block.primaryChoice!} variant="primary" launch={launch} />
          <ThankYouChoiceButton choice={block.secondaryChoice!} variant="secondary" launch={launch} />
        </div>
      ) : (
        <>
          {block.linkHref && block.linkLabel ? (
            <a href={block.linkHref} className="tf-btn-secondary inline-flex focus-tf">
              {block.linkLabel}
            </a>
          ) : null}
          {showViralCta ? (
            <p className="pt-4 text-sm text-tf-ink-3">
              <a href="/forms/new" className="text-tf-accent underline-offset-2 hover:underline">
                Create your own survey on nTrust
              </a>
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}