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

/** Official launch instant when `NEXT_PUBLIC_LAUNCH_AT` is unset (15 Jan 2027, 20:30 AEDT). */
export const DEFAULT_LAUNCH_AT_ISO = "2027-01-15T09:30:00.000Z";

/** Parsed launch instant (UTC ISO in env). Invalid/missing → {@link DEFAULT_LAUNCH_AT_ISO}. */
export function getLaunchAt(): Date {
  const raw = process.env.NEXT_PUBLIC_LAUNCH_AT?.trim();
  if (raw) {
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return new Date(ms);
  }
  return new Date(DEFAULT_LAUNCH_AT_ISO);
}

/** True when launch target comes from explicit env, not the built-in default. */
export function isLaunchAtExplicitEnv(): boolean {
  const raw = process.env.NEXT_PUBLIC_LAUNCH_AT?.trim();
  return Boolean(raw && !Number.isNaN(Date.parse(raw)));
}

/** @deprecated Use {@link isLaunchAtExplicitEnv}; build-time +14d fallback removed. */
export function isLaunchAtBuildDefault(): boolean {
  return !isLaunchAtExplicitEnv();
}

export function getLaunchAtIso(): string {
  return getLaunchAt().toISOString();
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
  const launchAtIso = launchAt.toISOString();
  const deltaMs = launchAt.getTime() - now;
  const launched = deltaMs <= 0;
  return {
    mode,
    launchAt: launchAtIso,
    launched,
    secondsUntilLaunch: launched ? 0 : Math.ceil(deltaMs / 1000),
  };
}