import { DEFAULT_APP_URL } from "@/lib/site";

export const WAITLIST_REF_SESSION_KEY = "tf_waitlist_ref";
export const WAITLIST_REF_SNAPSHOT_KEY = "tf_waitlist_ref_snapshot";

const CODE_LEN = 8;

export type WaitlistReferralStatus = {
  referralCode: string;
  referralUrl: string;
  pendingReferralsCount: number;
  verifiedReferralsCount: number;
};

export function readReferralSnapshot(): WaitlistReferralStatus | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(WAITLIST_REF_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WaitlistReferralStatus;
    if (!parsed?.referralCode || typeof parsed.pendingReferralsCount !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeReferralSnapshot(status: WaitlistReferralStatus): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(WAITLIST_REF_SNAPSHOT_KEY, JSON.stringify(status));
  } catch {
    // ignore
  }
}

export function referralUrlForCode(
  code: string,
  origin?: string,
): string {
  const base = (origin ?? process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  const root = base || DEFAULT_APP_URL;
  return `${root}/?ref=${encodeURIComponent(code)}`;
}

export function normalizeReferralCode(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > CODE_LEN) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}