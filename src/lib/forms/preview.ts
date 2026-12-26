/** Owner preview and passive-load guards for public form analytics. */

export function previewFromQuery(value: string | string[] | undefined): boolean {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "1" || raw === "true";
}

export function previewFromJsonBody(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const preview = (body as { preview?: unknown }).preview;
  return preview === true || preview === 1 || preview === "1" || preview === "true";
}

export function isAnalyticsPreviewActive(opts: {
  previewQuery?: string | string[] | undefined;
  body?: unknown;
}): boolean {
  return previewFromQuery(opts.previewQuery) || previewFromJsonBody(opts.body ?? null);
}