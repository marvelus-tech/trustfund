"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import {
  readReferralSnapshot,
  referralUrlForCode,
  type WaitlistReferralStatus,
} from "@/lib/waitlist-referral-shared";

const { waitlistConfirmed } = prelaunchHome;

const inputClass =
  "w-full rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm text-tf-text shadow-sm focus-tf";

export function WaitlistConfirmed() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role");
  const codeParam = searchParams.get("code")?.trim() ?? "";

  const [status, setStatus] = useState<WaitlistReferralStatus | null>(null);
  const [loading, setLoading] = useState(role !== "brand");
  const [copied, setCopied] = useState(false);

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
          className="inline-flex text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf"
        >
          {waitlistConfirmed.backHome}
        </Link>
        <p className="text-lg font-medium text-tf-text">{copy.title}</p>
        <p className="text-sm text-pretty text-tf-muted">{copy.lead}</p>
        <p className="rounded-xl border border-tf-border bg-white p-4 text-sm text-pretty text-tf-muted">
          {copy.foundingNote}
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="tf-btn-primary focus-tf inline-flex px-4 py-2.5">
            {copy.homeLink}
          </Link>
          <Link href="/money-map" className="tf-btn-secondary focus-tf inline-flex px-4 py-2.5">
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
        <p className="text-sm text-tf-muted" role="status">
          Loading your referral link…
        </p>
      </ConfirmedShell>
    );
  }

  if (!status) {
    return (
      <ConfirmedShell>
        <p className="text-lg font-medium text-tf-text">{copy.title}</p>
        <p className="text-sm text-tf-muted">
          We could not load a referral code. Join from the{" "}
          <Link href="/#waitlist" className="text-tf-link underline-offset-2 hover:underline focus-tf">
            home waitlist
          </Link>{" "}
          or check your confirmation email at launch.
        </p>
        <Link href="/" className="tf-btn-secondary focus-tf inline-flex w-fit px-4 py-2.5 text-sm">
          {waitlistConfirmed.backHome}
        </Link>
      </ConfirmedShell>
    );
  }

  const shareUrl = `https://twitter.com/intent/tweet?${new URLSearchParams({
    text: `${copy.shareTweet} ${status.referralUrl}`,
  }).toString()}`;

  return (
    <ConfirmedShell>
      <p className="text-lg font-medium text-tf-text">{copy.title}</p>
      <p className="text-sm text-pretty text-tf-muted">{copy.lead}</p>

      <div className="space-y-2 rounded-xl border border-tf-border bg-white p-4">
        <p className="text-sm font-medium text-tf-text">{copy.linkLabel}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={status.referralUrl}
            className={`${inputClass} font-mono text-xs sm:flex-1`}
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
            className="tf-btn-secondary focus-tf shrink-0 px-4 py-2.5 text-sm"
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
            {copied ? "Copied" : copy.copyLabel}
          </button>
        </div>
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf"
        >
          {copy.shareLabel}
        </a>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <StatCard label={copy.pendingLabel} value={status.pendingReferralsCount} />
        <StatCard label={copy.verifiedLabel} value={status.verifiedReferralsCount} />
      </dl>

      <div className="space-y-3">
        <p className="text-sm font-medium text-tf-text">{copy.ladderHeading}</p>
        <ul className="space-y-2">
          {copy.tiers.map((tier) => (
            <li
              key={tier.title}
              className="rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm"
            >
              <p className="font-medium text-tf-text">{tier.title}</p>
              <p className="mt-0.5 text-pretty text-tf-muted">{tier.body}</p>
            </li>
          ))}
        </ul>
        <p className="text-xs text-pretty text-tf-muted">{copy.topTenNote}</p>
      </div>

      <p className="text-xs text-pretty text-tf-muted">{copy.antiSybil}</p>

      <Link href="/" className="tf-btn-secondary focus-tf inline-flex w-fit px-4 py-2.5 text-sm">
        {waitlistConfirmed.backHome}
      </Link>
    </ConfirmedShell>
  );
}

function ConfirmedShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-6 sm:max-w-2xl">{children}</div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-tf-border bg-white px-3 py-2.5">
      <dt className="text-tf-muted">{label}</dt>
      <dd className="text-xl font-medium tabular-nums text-tf-text">{value}</dd>
    </div>
  );
}