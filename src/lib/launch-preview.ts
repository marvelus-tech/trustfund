import type { NextRequest, NextResponse } from "next/server";

import { isWaitlistMode } from "@/lib/launch";

export const PREVIEW_ACCESS_COOKIE = "ntrust_preview_access";

const PREVIEW_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7;

export function getPreviewAccessToken(): string | undefined {
  const token = process.env.NTRUST_PREVIEW_ACCESS_TOKEN?.trim();
  return token || undefined;
}

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

/**
 * True when waitlist persona/product routes should behave like live (preview deploy, token, or live mode).
 */
export function hasWaitlistPreviewUnlock(request: NextRequest): boolean {
  if (!isWaitlistMode()) return true;
  if (isPreviewDeployment()) return true;
  const token = getPreviewAccessToken();
  if (!token) return false;
  if (request.nextUrl.searchParams.get("preview_access") === token) return true;
  if (request.cookies.get(PREVIEW_ACCESS_COOKIE)?.value === token) return true;
  return false;
}

/** Persist preview_access query as an httpOnly cookie when it matches env. */
export function appendPreviewAccessCookieIfRequested(
  request: NextRequest,
  response: NextResponse,
): void {
  const token = getPreviewAccessToken();
  if (!token) return;
  if (request.nextUrl.searchParams.get("preview_access") !== token) return;
  response.cookies.set(PREVIEW_ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PREVIEW_COOKIE_MAX_AGE_SEC,
  });
}