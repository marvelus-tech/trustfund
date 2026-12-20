const hits = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 8;

export function clientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Best-effort per-instance rate limit (serverless-safe enough for waitlist). */
export function isWaitlistRateLimited(ip: string, now = Date.now()): boolean {
  const key = ip.slice(0, 128);
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_PER_WINDOW) {
    return true;
  }
  entry.count += 1;
  return false;
}