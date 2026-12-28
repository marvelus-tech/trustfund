import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

import {
  appendPreviewAccessCookieIfRequested,
  hasWaitlistPreviewUnlock,
} from "@/lib/launch-preview";
import { isWaitlistMode } from "@/lib/launch";
import { validateNextPath } from "@/lib/sign-in";
import { isWaitlistPublicTeamMarketing } from "@/lib/waitlist-public-routes";
import { SESSION_COOKIE, type SessionPayload } from "@/lib/session";

const BRAND_PREFIX = "/brand";
const TESTER_PREFIX = "/tester";

function isPersonaRoute(pathname: string): boolean {
  return pathname === BRAND_PREFIX
    || pathname.startsWith(`${BRAND_PREFIX}/`)
    || pathname === TESTER_PREFIX
    || pathname.startsWith(`${TESTER_PREFIX}/`);
}

/** Public marketing routes under /brand and /tester (no session required). */
function isPublicPersonaLanding(pathname: string): boolean {
  return pathname === BRAND_PREFIX || pathname === TESTER_PREFIX;
}

const FORMS_PREFIX = "/forms";

function isProtected(pathname: string): boolean {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return true;
  if (pathname === FORMS_PREFIX || pathname.startsWith(`${FORMS_PREFIX}/`)) return true;
  if (pathname.startsWith(BRAND_PREFIX) && !isPublicPersonaLanding(pathname)) return true;
  if (pathname.startsWith(TESTER_PREFIX) && !isPublicPersonaLanding(pathname)) return true;
  return false;
}

async function readSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    if (
      typeof payload.sub !== "string" ||
      typeof payload.wallet !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      wallet: payload.wallet,
      role: payload.role as SessionPayload["role"],
    };
  } catch {
    return null;
  }
}

function withPreviewCookie(request: NextRequest, response: NextResponse): NextResponse {
  appendPreviewAccessCookieIfRequested(request, response);
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    isWaitlistMode()
    && isPersonaRoute(pathname)
    && !isWaitlistPublicTeamMarketing(pathname)
    && !hasWaitlistPreviewUnlock(request)
  ) {
    const home = new URL("/", request.url);
    const ref = request.nextUrl.searchParams.get("ref");
    if (ref) home.searchParams.set("ref", ref);
    return withPreviewCookie(request, NextResponse.redirect(home));
  }

  if (!isProtected(pathname)) {
    return withPreviewCookie(request, NextResponse.next());
  }

  const session = await readSession(request);
  if (!session) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", validateNextPath(pathname));
    return withPreviewCookie(request, NextResponse.redirect(signIn));
  }

  if (pathname.startsWith(BRAND_PREFIX) && session.role === "TESTER") {
    return withPreviewCookie(request, NextResponse.redirect(new URL("/tester/feed", request.url)));
  }

  if (pathname.startsWith(TESTER_PREFIX) && session.role === "BRAND") {
    return withPreviewCookie(request, NextResponse.redirect(new URL("/brand/dashboard", request.url)));
  }

  return withPreviewCookie(request, NextResponse.next());
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/forms",
    "/forms/:path*",
    "/brand",
    "/brand/:path*",
    "/tester",
    "/tester/:path*",
    "/sign-in",
  ],
};