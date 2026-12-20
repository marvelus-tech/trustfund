export const WAITLIST_REF_SESSION_KEY = "tf_waitlist_ref";

const CODE_LEN = 8;

export function normalizeReferralCode(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > CODE_LEN) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}