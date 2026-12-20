import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { hasWaitlistDatabase } from "@/lib/waitlist-persist";
import { pendingReferralsByCode } from "@/lib/waitlist-referral";

function tokenFromRequest(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }
  return request.headers.get("x-admin-export-token")?.trim() ?? null;
}

function isAuthorized(token: string | null): boolean {
  if (!token) return false;
  const seeds = [
    process.env.ADMIN_EXPORT_TOKEN,
    process.env.SEED_DEMO_TOKEN,
  ].filter((t): t is string => Boolean(t?.trim()));
  return seeds.some((expected) => token === expected);
}

export async function GET(request: Request) {
  if (!hasWaitlistDatabase()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  if (!isAuthorized(tokenFromRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";

  const [rows, pendingByCode] = await Promise.all([
    prisma.waitlistLead.findMany({
      orderBy: { createdAt: "desc" },
    }),
    pendingReferralsByCode(),
  ]);

  const withCounts = rows.map((r) => {
    const pendingReferralsCount = r.referralCode
      ? (pendingByCode.get(r.referralCode) ?? 0)
      : 0;
    return {
      ...r,
      pendingReferralsCount,
      verifiedReferralsCount: 0,
    };
  });

  if (format === "csv") {
    const header =
      "id,email,segment,name,company,what_to_test,source,referral_code,referred_by_code,pending_referrals_count,verified_referrals_count,created_at";
    const lines = withCounts.map((r) =>
      [
        r.id,
        csvEscape(r.email),
        r.segment,
        csvEscape(r.name ?? ""),
        csvEscape(r.company ?? ""),
        csvEscape(r.whatToTest ?? ""),
        csvEscape(r.source ?? ""),
        csvEscape(r.referralCode ?? ""),
        csvEscape(r.referredByCode ?? ""),
        String(r.pendingReferralsCount),
        String(r.verifiedReferralsCount),
        r.createdAt.toISOString(),
      ].join(","),
    );
    return new NextResponse([header, ...lines].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="waitlist-leads.csv"',
      },
    });
  }

  return NextResponse.json({
    count: withCounts.length,
    leads: withCounts.map((r) => ({
      id: r.id,
      email: r.email,
      segment: r.segment,
      name: r.name,
      company: r.company,
      whatToTest: r.whatToTest,
      source: r.source,
      referralCode: r.referralCode,
      referredByCode: r.referredByCode,
      pendingReferralsCount: r.pendingReferralsCount,
      verifiedReferralsCount: r.verifiedReferralsCount,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}