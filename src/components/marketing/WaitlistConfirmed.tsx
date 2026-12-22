"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import {
  readReferralSnapshot,
  referralUrlForCode,
  type WaitlistReferralStatus,
} from "@/lib/waitlist-referral-shared";

const { waitlistConfirmed } = prelaunchHome;

export function WaitlistConfirmed() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role");
  const codeParam = searchParams.get("code")?.trim() ?? "";

  const [status, setStatus] = useState<WaitlistReferralStatus | null>(null);
  const [loading, setLoading] = useState(role !== "brand");
  const [copied, setCopied] = useState(false);
  const verifiedCount = status?.verifiedReferralsCount ?? 0;
  const tierState = useMemo(() => resolveTierState(verifiedCount), [verifiedCount]);

  useEffect(() => {
    if (role === "brand") return;

    let cancelled = false;

    async function load() {
      const snapshot = readReferralSnapshot();
      const code = codeParam || snapshot?.referralCode;
      if (!code) {
        if (!cancelled) {
          setStatus(snapshot);
          setLoading(false);
        }
        return;
      }

      const applySnapshotFallback = () => {
        if (snapshot && (!codeParam || snapshot.referralCode === codeParam)) {
          const referralUrl =
            typeof window !== "undefined"
              ? referralUrlForCode(snapshot.referralCode, window.location.origin)
              : snapshot.referralUrl;
          setStatus({ ...snapshot, referralUrl });
        } else if (codeParam) {
          setStatus({
            referralCode: codeParam,
            referralUrl: referralUrlForCode(
              codeParam,
              typeof window !== "undefined" ? window.location.origin : undefined,
            ),
            pendingReferralsCount: snapshot?.pendingReferralsCount ?? 0,
            verifiedReferralsCount: snapshot?.verifiedReferralsCount ?? 0,
          });
        } else {
          setStatus(snapshot);
        }
      };

      try {
        const res = await fetch(`/api/waitlist/status?code=${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = (await res.json()) as WaitlistReferralStatus;
          const referralUrl =
            typeof window !== "undefined"
              ? referralUrlForCode(data.referralCode, window.location.origin)
              : data.referralUrl;
          if (!cancelled) setStatus({ ...data, referralUrl });
          return;
        }
      } catch {
        // fall through to snapshot when DB unavailable
      }

      if (!cancelled) applySnapshotFallback();
    }

    void load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [codeParam, role]);

  if (role === "brand") {
    const copy = waitlistConfirmed.brand;
    return (
      <ConfirmedShell>
        <Link
          href="/"
          className="inline-flex font-mono text-xs font-medium tracking-wide text-tf-accent-dim hover:underline focus-tf"
        >
          {waitlistConfirmed.backHome}
        </Link>
        <p className="text-2xl font-medium tracking-tight text-tf-ink">{copy.title}</p>
        <p className="text-sm text-pretty text-tf-ink-2">{copy.lead}</p>
        <p className="ledger-card rounded-2xl p-4 text-sm text-pretty text-tf-ink-2">{copy.foundingNote}</p>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="ledger-btn-ink h-11 px-5 focus-tf">
            {copy.homeLink}
          </Link>
          <Link href="/money-map" className="ledger-btn-outline h-11 focus-tf">
            {copy.moneyMapLink}
          </Link>
        </div>
      </ConfirmedShell>
    );
  }

  const copy = waitlistConfirmed.tester;

  if (loading && !status) {
    return (
      <ConfirmedShell>
        <p className="text-sm text-tf-ink-3" role="status">
          Loading your referral link…
        </p>
      </ConfirmedShell>
    );
  }

  if (!status) {
    return (
      <ConfirmedShell>
        <LedgerEyebrow className="text-center">{waitlistConfirmed.eyebrow}</LedgerEyebrow>
        <h1 className="text-center text-3xl font-medium tracking-tight text-tf-ink md:text-[2.5rem] md:leading-[2.75rem]">
          {copy.emptyTitle}
        </h1>
        <p className="text-center text-sm text-tf-ink-2">{copy.emptyBody}</p>
        <Link href="/#waitlist" className="ledger-btn-primary mx-auto mt-2 h-11 max-w-xs focus-tf">
          {copy.emptyCta}
        </Link>
      </ConfirmedShell>
    );
  }

  const shareUrl = `https://twitter.com/intent/tweet?${new URLSearchParams({
    text: `${copy.shareTweet} ${status.referralUrl}`,
  }).toString()}`;

  return (
    <ConfirmedShell wide>
      <div className="text-center">
        <LedgerEyebrow>{waitlistConfirmed.eyebrow}</LedgerEyebrow>
        <h1 className="mt-2 text-3xl font-medium tracking-tight text-tf-ink md:text-[2.5rem] md:leading-[2.75rem]">
          {copy.title}
        </h1>
        <p className="mt-2 text-base leading-6 text-tf-ink-2">{copy.lead}</p>
      </div>

      <div className="ledger-card mt-5 w-full max-w-[680px] overflow-hidden rounded-[1.125rem] shadow-[var(--tf-shadow-3),0_0_0_1px_rgba(17,20,24,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-tf-line-on-white px-6 py-3.5 md:px-7">
          <span className="inline-flex h-[1.625rem] items-center rounded-full bg-tf-escrow-soft px-2.5 font-mono text-[0.6875rem] font-medium tracking-wide text-tf-escrow">
            YOU&apos;RE ON THE WAITLIST
          </span>
          <span className="font-mono text-[0.6875rem] tracking-[0.08em] text-tf-ink-3">
            REFERRAL PASS · {status.referralCode.toUpperCase()}
          </span>
        </div>

        <div className="px-6 py-4 md:px-7">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
              {copy.linkLabel}
            </span>
            <span className="rounded-md border border-tf-line-on-white bg-white px-2 py-0.5 font-mono text-[0.66rem] tracking-wide text-tf-ink-3">
              CODE · {status.referralCode.toUpperCase()}
            </span>
          </div>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <div className="ledger-form-input flex items-center justify-between font-mono text-sm">
              <span className="truncate">{status.referralUrl}</span>
            </div>
            <button
              type="button"
              className="ledger-btn-ink h-12 shrink-0 px-5 focus-tf"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(status.referralUrl);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2000);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? copy.copiedLabel : copy.copyLabel}
            </button>
          </div>
          <ShareRow shareUrl={shareUrl} shareLabel={copy.shareLabel} />
        </div>

        <dl className="grid border-t border-tf-line-on-white sm:grid-cols-2">
          <StatCell label={copy.pendingLabel} value={status.pendingReferralsCount} />
          <StatCell
            label={copy.verifiedLabel}
            value={status.verifiedReferralsCount}
            accent
            note={
              status.pendingReferralsCount > 0
                ? `${status.pendingReferralsCount} pending review`
                : undefined
            }
          />
        </dl>

        <div className="border-t border-tf-line-on-white px-6 py-4 md:px-7">
          <LadderHeading tierState={tierState} />
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {copy.tiers.map((tier, index) => (
              <li
                key={tier.threshold}
                className={`rounded-lg border border-tf-line-on-white p-3 text-center sm:text-left ${
                  tierState[index] === "current" ? "bg-tf-accent-soft" : ""
                }`}
              >
                <p className="font-mono text-base font-medium tabular-nums text-tf-ink">{tier.threshold}</p>
                <p className="mt-1 text-sm text-tf-ink-2">{tier.perk}</p>
                <p
                  className={`mt-2 font-mono text-[0.625rem] uppercase tracking-wider ${
                    tierState[index] === "done"
                      ? "text-tf-escrow"
                      : tierState[index] === "current"
                        ? "text-tf-accent-dim"
                        : "text-tf-ink-3"
                  }`}
                >
                  {tierState[index]}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-tf-line-on-white bg-tf-surface-2 px-6 py-3.5 text-[0.78rem] leading-relaxed text-tf-ink-3 md:px-7">
          {copy.antiSybil}
        </p>
      </div>
    </ConfirmedShell>
  );
}

function ShareRow({ shareUrl, shareLabel }: { shareUrl: string; shareLabel: string }) {
  return (
    <a
      href={shareUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 inline-flex h-[2.625rem] items-center rounded-[10px] border border-tf-line-strong bg-white px-4 text-sm font-medium text-tf-ink focus-tf"
    >
      {shareLabel}
    </a>
  );
}

function LadderHeading({ tierState }: { tierState: TierState[] }) {
  const copy = waitlistConfirmed.tester;
  const nextIndex = tierState.findIndex((s) => s === "next" || s === "current");
  const nextTier = nextIndex >= 0 ? copy.tiers[nextIndex] : null;
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
        {copy.ladderHeading}
      </span>
      {nextTier ? (
        <span className="font-mono text-[0.6875rem] tracking-wide text-tf-pending">
          Next: {nextTier.perk}
        </span>
      ) : null}
    </div>
  );
}

type TierState = "done" | "current" | "next" | "locked";

function resolveTierState(verified: number): TierState[] {
  const result: TierState[] = ["locked", "locked", "locked", "locked"];
  const gates = [1, 3, 5, 10];
  let unlocked = 0;
  while (unlocked < gates.length && verified >= gates[unlocked]) unlocked += 1;
  for (let i = 0; i < 4; i += 1) {
    if (i < unlocked) result[i] = "done";
    else if (i === unlocked) result[i] = unlocked >= 4 ? "done" : "current";
    else if (i === unlocked + 1 && unlocked < 4) result[i] = "next";
  }
  return result;
}

function ConfirmedShell({
  children,
  wide,
}: {
  children: import("react").ReactNode;
  wide?: boolean;
}) {
  return (
    <LedgerFrame
      className={`flex flex-col items-center py-6 md:py-8 ${wide ? "" : "max-w-xl"}`}
    >
      <div className={`w-full space-y-5 ${wide ? "max-w-3xl" : ""}`}>{children}</div>
    </LedgerFrame>
  );
}

function StatCell({
  label,
  value,
  accent,
  note,
}: {
  label: string;
  value: number;
  accent?: boolean;
  note?: string;
}) {
  return (
    <div className="border-t border-tf-line-on-white px-6 py-4 sm:border-t-0 sm:border-r sm:last:border-r-0 md:px-7">
      <dt className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
        {label}
      </dt>
      <dd
        className={`mt-1 font-mono text-[1.75rem] font-medium tabular-nums leading-8 tracking-tight ${accent ? "text-tf-escrow" : "text-tf-ink"}`}
      >
        {value}
      </dd>
      {note ? <p className="mt-0.5 text-sm text-tf-ink-2">{note}</p> : null}
    </div>
  );
}