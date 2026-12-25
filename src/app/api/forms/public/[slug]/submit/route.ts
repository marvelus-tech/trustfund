import { NextResponse } from "next/server";

import { clientIpFromRequest } from "@/lib/waitlist-rate-limit";
import { hashIp, honeypotTripped, isFormSubmitRateLimited } from "@/lib/forms/spam";

type RouteCtx = { params: Promise<{ slug: string }> };

/** Finalize alias: forwards to progress with finalize=true */
export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (honeypotTripped(body.website as string | undefined)) {
    return NextResponse.json({ ok: true });
  }

  const ip = clientIpFromRequest(request);
  if (isFormSubmitRateLimited(slug, hashIp(ip))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const url = new URL(request.url);
  const progressUrl = url.pathname.replace(/\/submit$/, "/progress");
  const forward = new Request(new URL(progressUrl, url.origin), {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify({ ...body, finalize: true }),
  });

  const { POST: progressHandler } = await import("../progress/route");
  return progressHandler(forward, ctx);
}