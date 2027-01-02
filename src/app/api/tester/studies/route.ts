import { StudyStatus, SubmissionStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { mapTesterStudyCard } from "@/lib/study-card-mappers";
import {
  STUDY_LIST_PAGE_SIZE,
  clampPage,
  parseCategoryFilter,
  parsePage,
  parseTesterSort,
  studyMatchesTesterOpenFilters,
} from "@/lib/study-card-list";
import { requireTesterUser } from "@/lib/tester-auth";

function matchesSearch(
  haystack: string,
  q: string,
): boolean {
  return haystack.toLowerCase().includes(q.toLowerCase());
}

export async function GET(request: Request) {
  const auth = await requireTesterUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const categoryFilter = parseCategoryFilter(searchParams.get("category"));
  const sort = parseTesterSort(searchParams.get("sort"));
  const page = parsePage(searchParams.get("page"));
  const q = (searchParams.get("q") ?? "").trim();
  const maxMinutes = searchParams.get("duration");
  const minReward = searchParams.get("minReward");
  const deviceOnly = searchParams.get("deviceOnly") === "1";
  const recordingCapable = searchParams.get("recordingCapable") === "1";

  const studies = await prisma.study.findMany({
    where: {
      status: { in: [StudyStatus.ACTIVE, StudyStatus.REVIEWING] },
      ...(categoryFilter ? { category: categoryFilter } : {}),
    },
    include: {
      brand: {
        select: { displayName: true, profileImageKey: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const submissionRows = await prisma.submission.findMany({
    where: { testerId: auth.user!.id },
    select: { studyId: true, status: true, id: true },
  });
  const submissionByStudy = new Map(
    submissionRows.map((s) => [s.studyId, s]),
  );

  const pendingStudyIds = new Set(
    submissionRows
      .filter((s) => s.status === SubmissionStatus.PENDING)
      .map((s) => s.studyId),
  );

  let filtered = studies.filter((study) =>
    studyMatchesTesterOpenFilters({
      status: study.status,
      slotsFilled: study.slotsFilled,
      totalSlots: study.totalSlots,
      brandId: study.brandId,
      testerId: auth.user!.id,
      testerRole: auth.user!.role,
      submissionStatus: submissionByStudy.get(study.id)?.status,
    }),
  );

  if (q) {
    filtered = filtered.filter((study) => {
      const project =
        study.brand.displayName?.trim() ??
        study.prototypeUrl;
      return (
        matchesSearch(study.title, q) ||
        matchesSearch(study.description ?? "", q) ||
        matchesSearch(project, q)
      );
    });
  }

  if (maxMinutes) {
    const cap = Number.parseInt(maxMinutes, 10);
    if (Number.isFinite(cap)) {
      filtered = filtered.filter((s) => s.estimatedMinutes <= cap);
    }
  }

  if (minReward) {
    const floor = Number.parseInt(minReward, 10);
    if (Number.isFinite(floor)) {
      filtered = filtered.filter(
        (s) => Number(s.payoutUsdcPerTester.toString()) >= floor,
      );
    }
  }

  const eligibilityFor = () =>
    recordingCapable ? ("available" as const) : ("desktop_required" as const);

  if (deviceOnly && !recordingCapable) {
    filtered = [];
  }

  filtered.sort((a, b) => {
    switch (sort) {
      case "highest_reward":
        return (
          Number(b.payoutUsdcPerTester.toString()) -
            Number(a.payoutUsdcPerTester.toString()) || a.id.localeCompare(b.id)
        );
      case "shortest_duration":
        return (
          a.estimatedMinutes - b.estimatedMinutes || a.id.localeCompare(b.id)
        );
      case "fewest_spots":
        return (
          a.totalSlots - a.slotsFilled - (b.totalSlots - b.slotsFilled) ||
          a.id.localeCompare(b.id)
        );
      case "newest":
      default:
        return b.createdAt.getTime() - a.createdAt.getTime() || a.id.localeCompare(b.id);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / STUDY_LIST_PAGE_SIZE));
  const safePage = clampPage(page, totalPages);
  const start = (safePage - 1) * STUDY_LIST_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + STUDY_LIST_PAGE_SIZE);

  const cards = pageItems.map((study) =>
    mapTesterStudyCard(
      {
        ...study,
        brand: study.brand,
      },
      eligibilityFor(),
    ),
  );

  const continueStudies = studies
    .filter((study) => pendingStudyIds.has(study.id))
    .map((study) =>
      mapTesterStudyCard(
        { ...study, brand: study.brand },
        eligibilityFor(),
      ),
    );

  return NextResponse.json({
    studies: cards,
    continueStudies,
    pagination: {
      page: safePage,
      pageSize: STUDY_LIST_PAGE_SIZE,
      total,
      totalPages,
      rangeStart: total === 0 ? 0 : start + 1,
      rangeEnd: Math.min(start + STUDY_LIST_PAGE_SIZE, total),
    },
  });
}