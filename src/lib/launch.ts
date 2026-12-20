/** Pre-launch vs live marketplace routing (public env only). */

export type LaunchMode = "waitlist" | "live";

export function getLaunchMode(): LaunchMode {
  const raw = (process.env.NEXT_PUBLIC_LAUNCH_MODE ?? "waitlist").trim().toLowerCase();
  return raw === "live" ? "live" : "waitlist";
}

export function isWaitlistMode(): boolean {
  return getLaunchMode() === "waitlist";
}

export function isLiveMode(): boolean {
  return getLaunchMode() === "live";
}

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

function buildTimestampMs(): number | null {
  const raw = process.env.NEXT_PUBLIC_BUILD_TIMESTAMP?.trim();
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

/** Parsed launch instant (UTC ISO in env). Invalid/missing → 14 days after build time. */
export function getLaunchAt(): Date | null {
  const raw = process.env.NEXT_PUBLIC_LAUNCH_AT?.trim();
  if (raw) {
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return new Date(ms);
  }
  const buildMs = buildTimestampMs();
  if (buildMs === null) return null;
  return new Date(buildMs + FOURTEEN_DAYS_MS);
}

/** True when launch target is inferred from build time, not explicit env. */
export function isLaunchAtBuildDefault(): boolean {
  const raw = process.env.NEXT_PUBLIC_LAUNCH_AT?.trim();
  if (raw && !Number.isNaN(Date.parse(raw))) return false;
  return buildTimestampMs() !== null;
}

export function getLaunchAtIso(): string | null {
  const at = getLaunchAt();
  return at ? at.toISOString() : null;
}

export type LaunchStatus = {
  mode: LaunchMode;
  launchAt: string | null;
  launched: boolean;
  secondsUntilLaunch: number | null;
};

export function getLaunchStatus(now = Date.now()): LaunchStatus {
  const mode = getLaunchMode();
  const launchAt = getLaunchAt();
  const launchAtIso = launchAt?.toISOString() ?? null;
  if (!launchAt) {
    return { mode, launchAt: launchAtIso, launched: false, secondsUntilLaunch: null };
  }
  const deltaMs = launchAt.getTime() - now;
  const launched = deltaMs <= 0;
  return {
    mode,
    launchAt: launchAtIso,
    launched,
    secondsUntilLaunch: launched ? 0 : Math.ceil(deltaMs / 1000),
  };
}