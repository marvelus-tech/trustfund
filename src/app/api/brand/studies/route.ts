import { StudyStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireBrandUser } from "@/lib/brand-auth";
import { prisma } from "@/lib/db";
import { mapOwnerStudyCard } from "@/lib/study-card-mappers";
import {
  STUDY_LIST_PAGE_SIZE,
  clampPage,
  parseCategoryFilter,
  parseOwnerSort,
  parsePage,
  pendingReviewCountForOwner,
} from "@/lib/study-card-list";
const TAB_STATUS: Record<string, StudyStatus[] | undefined> = {
  ALL: undefined,
  DRAFT: [StudyStatus.DRAFT],
  ACTIVE: [StudyStatus.ACTIVE],
  REVIEWING: [StudyStatus.REVIEWING],
  COMPLETED: [StudyStatus.COMPLETED],
};

function matchesSearch(haystack: string, q: string): boolean {
  return haystack.toLowerCase().includes(q.toLowerCase());
}

export async function GET(request: Request) {
  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tab = searchParams.get("tab") ?? "ALL";
  const statusFilter = TAB_STATUS[tab];
  const extraStatus = searchParams.get("status");
  const categoryFilter = parseCategoryFilter(searchParams.get("category"));
  const sort = parseOwnerSort(searchParams.get("sort"));
  const page = parsePage(searchParams.get("page"));
  const q = (searchParams.get("q") ?? "").trim();
  const needsReview = searchParams.get("needsReview") === "1";

  const studies = await prisma.study.findMany({
    where: { brandId: auth.user!.id },
    include: {
      brand: { select: { displayName: true, profileImageKey: true } },
      submissions: { select: { status: true } },
    },
  });

  const statusCounts = {
    ALL: studies.length,
    DRAFT: studies.filter((s) => s.status === StudyStatus.DRAFT).length,
    ACTIVE: studies.filter((s) => s.status === StudyStatus.ACTIVE).length,
    REVIEWING: studies.filter((s) => s.status === StudyStatus.REVIEWING).length,
    COMPLETED: studies.filter((s) => s.status === StudyStatus.COMPLETED).length,
    FUNDED: studies.filter((s) => s.status === StudyStatus.FUNDED).length,
    CANCELED: studies.filter((s) => s.status === StudyStatus.CANCELED).length,
  };

  let filtered = studies.filter((s) => {
    if (statusFilter && !statusFilter.includes(s.status)) return false;
    if (extraStatus === "FUNDED" && s.status !== StudyStatus.FUNDED) return false;
    if (extraStatus === "CANCELED" && s.status !== StudyStatus.CANCELED) return false;
    if (categoryFilter && s.category !== categoryFilter) return false;
    if (needsReview && pendingReviewCountForOwner(s.submissions) === 0) {
      return false;
    }
    return true;
  });

  if (q) {
    filtered = filtered.filter((study) => {
      const project =
        study.brand.displayName?.trim() ?? study.prototypeUrl;
      return (
        matchesSearch(study.title, q) ||
        matchesSearch(study.description ?? "", q) ||
        matchesSearch(project, q)
      );
    });
  }

  filtered.sort((a, b) => {
    const pendingA = pendingReviewCountForOwner(a.submissions);
    const pendingB = pendingReviewCountForOwner(b.submissions);
    const costA = Number(
      (a.fundedAmountUsdc ?? a.requiredDepositUsdc).toString(),
    );
    const costB = Number(
      (b.fundedAmountUsdc ?? b.requiredDepositUsdc).toString(),
    );
    switch (sort) {
      case "needs_review":
        return (
          pendingB - pendingA ||
          b.updatedAt.getTime() - a.updatedAt.getTime() ||
          a.id.localeCompare(b.id)
        );
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime() || a.id.localeCompare(b.id);
      case "highest_cost":
        return costB - costA || a.id.localeCompare(b.id);
      case "lowest_cost":
        return costA - costB || a.id.localeCompare(b.id);
      case "recently_updated":
      default:
        return b.updatedAt.getTime() - a.updatedAt.getTime() || a.id.localeCompare(b.id);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / STUDY_LIST_PAGE_SIZE));
  const safePage = clampPage(page, totalPages);
  const start = (safePage - 1) * STUDY_LIST_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + STUDY_LIST_PAGE_SIZE);

  return NextResponse.json({
    studies: pageItems.map((study) => mapOwnerStudyCard(study)),
    statusCounts,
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