import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { isStudyCategoryId } from "@/lib/study-categories";
import { requireTesterUser } from "@/lib/tester-auth";
import { serializableStudy } from "@/lib/submission-reserve";
import type { StudyCategory } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireTesterUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get("category");
  const categoryFilter: StudyCategory | undefined =
    categoryParam && categoryParam !== "ALL" && isStudyCategoryId(categoryParam)
      ? categoryParam
      : undefined;

  const studies = await prisma.study.findMany({
    where: {
      status: "ACTIVE",
      ...(categoryFilter ? { category: categoryFilter } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const openStudies = studies.filter((s) => s.slotsFilled < s.totalSlots);

  return NextResponse.json({
    studies: openStudies.map(serializableStudy),
  });
}