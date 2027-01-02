import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { hasWaitlistDatabase } from "@/lib/waitlist-persist";

function unsubscribeHtml(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
</head>
<body style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#eef2f8;padding:32px 16px;color:#1a1f2e;">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:28px 24px;border:1px solid #e2e8f0;">
<p style="margin:0 0 12px 0;font-size:22px;font-weight:700;color:#1B59BC;">nTrust</p>
<p style="margin:0 0 16px 0;font-size:16px;line-height:1.5;">${body}</p>
<p style="margin:0;font-size:14px;line-height:1.5;color:#5c6578;"><a href="https://ntrust.ing" style="color:#1B59BC;">ntrust.ing</a></p>
</div>
</body>
</html>`;
}

export async function GET(request: Request) {
  if (!hasWaitlistDatabase()) {
    return NextResponse.json({ error: "Waitlist storage is not configured" }, { status: 503 });
  }

  const token = new URL(request.url).searchParams.get("token")?.trim();
  if (!token) {
    return new NextResponse(unsubscribeHtml("Unsubscribe", "This link is missing a token."), {
      status: 400,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const lead = await prisma.waitlistLead.findFirst({
    where: { emailUnsubscribeToken: token },
    select: { id: true, emailUnsubscribedAt: true },
  });

  if (!lead) {
    return new NextResponse(
      unsubscribeHtml("Unsubscribe", "We could not find this unsubscribe link. It may have expired."),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  if (!lead.emailUnsubscribedAt) {
    await prisma.waitlistLead.update({
      where: { id: lead.id },
      data: { emailUnsubscribedAt: new Date() },
    });
  }

  return new NextResponse(
    unsubscribeHtml(
      "Unsubscribed",
      "You are unsubscribed from nTrust waitlist emails. You can still join again on ntrust.ing if you change your mind.",
    ),
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}