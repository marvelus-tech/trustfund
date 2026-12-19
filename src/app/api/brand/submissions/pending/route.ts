import { NextResponse } from "next/server";
import { SubmissionStatus } from "@prisma/client";

import { requireBrandUser } from "@/lib/brand-auth";
import { prisma } from "@/lib/db";
import { databaseUnavailableResponse, prismaErrorResponse } from "@/lib/db-errors";

export async function GET() {
  const unavailable = databaseUnavailableResponse();
  if (unavailable) return unavailable;

  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await prisma.submission.findMany({
      where: {
        status: SubmissionStatus.SUBMITTED,
        study: { brandId: auth.user!.id },
      },
      orderBy: { submittedAt: "asc" },
      include: {
        tester: { select: { walletAddress: true, displayName: true } },
        study: {
          select: {
            id: true,
            title: true,
            estimatedMinutes: true,
            payoutUsdcPerTester: true,
          },
        },
      },
    });

    return NextResponse.json({
      pending: rows.map((r) => ({
        id: r.id,
        status: r.status,
        submittedAt: r.submittedAt?.toISOString() ?? null,
        durationSeconds: r.durationSeconds,
        tester: {
          walletAddress: r.tester.walletAddress,
          displayName: r.tester.displayName,
        },
        study: {
          id: r.study.id,
          title: r.study.title,
          estimatedMinutes: r.study.estimatedMinutes,
          payoutUsdc: r.study.payoutUsdcPerTester.toString(),
        },
      })),
    });
  } catch (e) {
    const dbErr = prismaErrorResponse(e);
    if (dbErr) return dbErr;
    throw e;
  }
}