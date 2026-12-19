import { NextResponse } from "next/server";

import { requireBrandUser } from "@/lib/brand-auth";
import { serializeBrandSubmissionDetail } from "@/lib/brand-submissions";
import { prisma } from "@/lib/db";
import { databaseUnavailableResponse, prismaErrorResponse } from "@/lib/db-errors";

type RouteContext = { params: Promise<{ submissionId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const unavailable = databaseUnavailableResponse();
  if (unavailable) return unavailable;

  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { submissionId } = await context.params;

  try {
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        study: true,
        tester: { select: { walletAddress: true, displayName: true } },
      },
    });

    if (!submission || submission.study.brandId !== auth.user!.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      submission: serializeBrandSubmissionDetail(submission),
    });
  } catch (e) {
    const dbErr = prismaErrorResponse(e);
    if (dbErr) return dbErr;
    throw e;
  }
}