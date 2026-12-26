/** Safe post-sign-in redirect targets (same-origin paths only). */

export function validateNextPath(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") return "/dashboard";
  const path = raw.trim();
  if (!path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  if (path.includes("://")) return "/dashboard";
  if (path.length > 512) return "/dashboard";
  return path;
}

/** Server or client path to the wallet sign-in page. */
export function signInRedirectPath(nextPath: string): string {
  const next = validateNextPath(nextPath);
  return `/sign-in?next=${encodeURIComponent(next)}`;
}