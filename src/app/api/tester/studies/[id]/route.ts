import { NextResponse } from "next/server";

import { resolveStudyCover } from "@/lib/study-card-cover";
import { mapTesterStudyCard } from "@/lib/study-card-mappers";
import { prisma } from "@/lib/db";
import {
  isStudyJoinableForTesters,
  studyHasOpenSlots,
} from "@/lib/study-open-for-testers";
import { requireTesterUser } from "@/lib/tester-auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireTesterUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const study = await prisma.study.findUnique({
    where: { id },
    include: {
      brand: { select: { displayName: true, profileImageKey: true } },
    },
  });

  if (
    !study ||
    !isStudyJoinableForTesters(study.status) ||
    !studyHasOpenSlots(study.slotsFilled, study.totalSlots)
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const existingSubmission = await prisma.submission.findUnique({
    where: {
      studyId_testerId: { studyId: id, testerId: auth.user!.id },
    },
    select: { id: true, status: true },
  });

  const card = mapTesterStudyCard(
    { ...study, brand: study.brand },
    "available",
  );

  return NextResponse.json({
    study: card,
    cover: resolveStudyCover({
      studyId: study.id,
      coverImageKey: study.coverImageKey,
      brandProfileImageKey: study.brand.profileImageKey,
      displayName: study.brand.displayName,
      prototypeUrl: study.prototypeUrl,
    }),
    slotsRemaining: study.totalSlots - study.slotsFilled,
    existingSubmission,
  });
}