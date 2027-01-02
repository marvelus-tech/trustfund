"use client";

import { useEffect, useMemo, useState } from "react";

import { formatLaunchCountdownLabel } from "@/lib/launch";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

type Parts = { days: number; hours: number; minutes: number; seconds: number; launched: boolean };

function partsFromTarget(targetMs: number | null, now: number): Parts {
  if (targetMs === null) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, launched: false };
  }
  const delta = targetMs - now;
  if (delta <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, launched: true };
  }
  const totalSeconds = Math.floor(delta / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, launched: false };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function PreLaunchCountdown({
  launchAtIso,
  compact = false,
}: {
  launchAtIso: string | null;
  compact?: boolean;
}) {
  const lbarClass = compact ? "ledger-lbar ledger-lbar--compact" : "ledger-lbar";
  const targetMs = useMemo(
    () => (launchAtIso ? Date.parse(launchAtIso) : null),
    [launchAtIso],
  );
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    const tick = () => setParts(partsFromTarget(targetMs, Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const label =
    launchAtIso !== null
      ? formatLaunchCountdownLabel(new Date(launchAtIso))
      : prelaunchHome.sectionA.countdownLabel;

  if (targetMs === null) {
    return (
      <div className={lbarClass}>
        <div className="ledger-lbar-label">
          <span className="ledger-lbar-eyebrow font-mono font-semibold text-tf-ink">{label}</span>
        </div>
        <div className="ledger-lbar-cells font-mono" role="status">
          <div className="ledger-lbar-cell">
            <b>--</b>
            <span>DAYS</span>
          </div>
          <div className="ledger-lbar-cell">
            <b>--</b>
            <span>HRS</span>
          </div>
          <div className="ledger-lbar-cell">
            <b>--</b>
            <span>MIN</span>
          </div>
          <div className="ledger-lbar-cell ledger-lbar-cell-sec">
            <b>--</b>
            <span>SEC</span>
          </div>
        </div>
      </div>
    );
  }

  if (parts?.launched) {
    return (
      <div className={lbarClass} role="status" aria-live="polite">
        <div className="ledger-lbar-label">
          <span className="ledger-lbar-eyebrow font-mono font-semibold text-tf-escrow">LIVE NOW</span>
        </div>
      </div>
    );
  }

  const show = parts ?? { days: 0, hours: 0, minutes: 0, seconds: 0, launched: false };

  return (
    <div
      className={lbarClass}
      role="timer"
      aria-live="off"
      aria-label={`${label}. ${show.days} days, ${show.hours} hours, ${show.minutes} minutes, ${show.seconds} seconds.`}
    >
      <div className="ledger-lbar-label">
        <span className="ledger-lbar-eyebrow font-mono font-semibold text-tf-ink">{label}</span>
      </div>
      <div className="ledger-lbar-cells">
        <div className="ledger-lbar-cell">
          <b>{pad(show.days)}</b>
          <span>DAYS</span>
        </div>
        <div className="ledger-lbar-cell">
          <b>{pad(show.hours)}</b>
          <span>HRS</span>
        </div>
        <div className="ledger-lbar-cell">
          <b>{pad(show.minutes)}</b>
          <span>MIN</span>
        </div>
        <div className="ledger-lbar-cell ledger-lbar-cell-sec">
          <b>{pad(show.seconds)}</b>
          <span>SEC</span>
        </div>
      </div>
    </div>
  );
}