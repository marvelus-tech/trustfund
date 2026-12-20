"use client";

import { useEffect, useMemo, useState } from "react";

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

export function PreLaunchCountdown({ launchAtIso }: { launchAtIso: string | null }) {
  const targetMs = useMemo(
    () => (launchAtIso ? Date.parse(launchAtIso) : null),
    [launchAtIso],
  );
  /** Defer live clock to client to avoid SSR/client Date.now() hydration mismatch. */
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    const tick = () => setParts(partsFromTarget(targetMs, Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  if (targetMs === null) {
    return (
      <p className="text-sm text-tf-muted" role="status">
        Launch date coming soon. Join the waitlist to get first access.
      </p>
    );
  }

  if (parts?.launched) {
    return (
      <p className="text-lg font-medium text-tf-accent" role="status" aria-live="polite">
        Launching now
      </p>
    );
  }

  if (!parts) {
    return (
      <div className="space-y-2" role="status" aria-busy="true">
        <div className="flex flex-wrap gap-3 sm:gap-4" aria-hidden>
          <CountdownUnit label="Days" value="--" />
          <CountdownUnit label="Hours" value="--" />
          <CountdownUnit label="Minutes" value="--" />
          <CountdownUnit label="Seconds" value="--" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3 sm:gap-4" role="timer" aria-live="off">
        <CountdownUnit label="Days" value={pad(parts.days)} />
        <CountdownUnit label="Hours" value={pad(parts.hours)} />
        <CountdownUnit label="Minutes" value={pad(parts.minutes)} />
        <CountdownUnit label="Seconds" value={pad(parts.seconds)} />
      </div>
    </div>
  );
}

function CountdownUnit({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[4.5rem] rounded-xl border border-tf-border bg-tf-bg px-3 py-2 text-center shadow-sm">
      <p className="font-mono text-2xl font-medium tabular-nums tracking-tight text-tf-text">
        {value}
      </p>
      <p className="text-[0.65rem] font-medium uppercase tracking-wide text-tf-muted">{label}</p>
    </div>
  );
}