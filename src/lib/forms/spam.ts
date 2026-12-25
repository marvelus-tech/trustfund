import { createHash } from "node:crypto";

const hits = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60 * 60 * 1000;
const MAX_SUBMITS_PER_WINDOW = 25;

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

export function isFormSubmitRateLimited(formSlug: string, ipHash: string, now = Date.now()): boolean {
  const key = `${formSlug}:${ipHash}`.slice(0, 160);
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_SUBMITS_PER_WINDOW) return true;
  entry.count += 1;
  return false;
}

export function honeypotTripped(website?: string | null): boolean {
  return Boolean(website?.trim());
}