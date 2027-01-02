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

/** IANA zone for waitlist email launch copy (US Eastern). */
export const LAUNCH_PUBLIC_TIME_ZONE = "America/New_York";

/** Official launch instant when `NEXT_PUBLIC_LAUNCH_AT` is unset (18 Jan 2027, 8:00 AM US Eastern). */
export const DEFAULT_LAUNCH_AT_ISO = "2027-01-18T13:00:00.000Z";

function formatInLaunchTz(at: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: LAUNCH_PUBLIC_TIME_ZONE,
    ...options,
  }).format(at);
}

/** Short public date for email preheaders, e.g. `18 Jan 2027` (US Eastern). */
export function formatLaunchDayMonthYearShort(at: Date = getLaunchAt()): string {
  const day = formatInLaunchTz(at, { day: "numeric" });
  const month = formatInLaunchTz(at, { month: "short" });
  const year = formatInLaunchTz(at, { year: "numeric" });
  return `${day} ${month} ${year}`;
}

/** Long public date for email body, e.g. `January 18, 2027` (US Eastern). */
export function formatLaunchDateLong(at: Date = getLaunchAt()): string {
  return formatInLaunchTz(at, { day: "numeric", month: "long", year: "numeric" });
}

/** Public launch clock for email body, e.g. `8:00 AM ET` (US Eastern). */
export function formatLaunchTimeEt(at: Date = getLaunchAt()): string {
  const time = formatInLaunchTz(at, { hour: "numeric", minute: "2-digit", hour12: true });
  return `${time} ET`;
}

/** Waitlist email sentence with date and time. */
export function formatLaunchEmailLine(at: Date = getLaunchAt()): string {
  return `We launch on ${formatLaunchDateLong(at)} at ${formatLaunchTimeEt(at)}.`;
}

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