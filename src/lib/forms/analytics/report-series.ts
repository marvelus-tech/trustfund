/** Daily complete counts for the last N days (oldest bucket first). */
export function buildCompletionSparkline(
  timestamps: Date[],
  days = 14,
  now: Date = new Date(),
): number[] {
  const buckets = Array.from({ length: days }, () => 0);
  const dayMs = 86_400_000;
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  const rangeStart = start.getTime() - (days - 1) * dayMs;

  for (const t of timestamps) {
    const ts = t.getTime();
    if (ts < rangeStart) continue;
    const dayIndex = Math.floor((ts - rangeStart) / dayMs);
    if (dayIndex >= 0 && dayIndex < days) buckets[dayIndex]! += 1;
  }
  return buckets;
}

/** Three-bucket duration distribution: under 15s, 15s to 60s, over 60s. */
export function buildDurationBuckets(durationMs: number[]): [number, number, number] {
  let fast = 0;
  let mid = 0;
  let slow = 0;
  for (const ms of durationMs) {
    if (ms <= 0) continue;
    if (ms < 15_000) fast += 1;
    else if (ms <= 60_000) mid += 1;
    else slow += 1;
  }
  return [fast, mid, slow];
}