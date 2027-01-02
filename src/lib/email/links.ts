import { SITE_URL } from "@/lib/site";

/** Visible link label without https:// or www. */
export function linkLabel(url: string): string {
  return url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");
}

export function absolutePath(path: string): string {
  const base = SITE_URL.replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function buildUnsubscribeUrl(token: string): string {
  return `${SITE_URL.replace(/\/$/, "")}/api/waitlist/unsubscribe?token=${encodeURIComponent(token)}`;
}