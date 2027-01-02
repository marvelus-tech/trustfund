import { SubmissionStatus, StudyCategory, StudyStatus } from "@prisma/client";

import {
  isStudyJoinableForTesters,
  studyHasOpenSlots,
} from "@/lib/study-open-for-testers";

export const STUDY_LIST_PAGE_SIZE = 6;

export const TESTER_SORTS = [
  "newest",
  "highest_reward",
  "shortest_duration",
  "fewest_spots",
] as const;
export type TesterSort = (typeof TESTER_SORTS)[number];

export const OWNER_SORTS = [
  "recently_updated",
  "needs_review",
  "newest",
  "highest_cost",
  "lowest_cost",
] as const;
export type OwnerSort = (typeof OWNER_SORTS)[number];

const HIDDEN_FROM_AVAILABLE: SubmissionStatus[] = [
  SubmissionStatus.SUBMITTED,
  SubmissionStatus.APPROVED,
  SubmissionStatus.PAID,
  SubmissionStatus.REJECTED,
];

export function testerSubmissionExcludesStudy(
  submissionStatus: SubmissionStatus | undefined,
): boolean {
  if (!submissionStatus) return false;
  return HIDDEN_FROM_AVAILABLE.includes(submissionStatus);
}

export function studyMatchesTesterOpenFilters(input: {
  status: StudyStatus;
  slotsFilled: number;
  totalSlots: number;
  brandId: string;
  testerId: string;
  testerRole: "TESTER" | "BRAND" | "BOTH";
  submissionStatus?: SubmissionStatus;
}): boolean {
  if (
    (input.testerRole === "BOTH" || input.testerRole === "BRAND") &&
    input.brandId === input.testerId
  ) {
    return false;
  }
  if (!isStudyJoinableForTesters(input.status)) return false;
  if (!studyHasOpenSlots(input.slotsFilled, input.totalSlots)) return false;
  if (testerSubmissionExcludesStudy(input.submissionStatus)) return false;
  if (input.submissionStatus === SubmissionStatus.PENDING) return false;
  return true;
}

export function parseTesterSort(raw: string | null): TesterSort {
  if (raw && (TESTER_SORTS as readonly string[]).includes(raw)) {
    return raw as TesterSort;
  }
  return "newest";
}

export function parseOwnerSort(raw: string | null): OwnerSort {
  if (raw && (OWNER_SORTS as readonly string[]).includes(raw)) {
    return raw as OwnerSort;
  }
  return "recently_updated";
}

export function parseCategoryFilter(raw: string | null): StudyCategory | undefined {
  if (!raw || raw === "ALL") return undefined;
  const values = Object.values(StudyCategory);
  if (values.includes(raw as StudyCategory)) return raw as StudyCategory;
  return undefined;
}

export function parsePage(raw: string | null): number {
  const n = Number.parseInt(raw ?? "1", 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

export function clampPage(page: number, totalPages: number): number {
  if (totalPages < 1) return 1;
  return Math.min(Math.max(1, page), totalPages);
}

export function responseCountForOwner(
  submissions: { status: SubmissionStatus }[],
): number {
  return submissions.filter((s) =>
    (
      [
        SubmissionStatus.SUBMITTED,
        SubmissionStatus.APPROVED,
        SubmissionStatus.PAID,
      ] as SubmissionStatus[]
    ).includes(s.status),
  ).length;
}

export function pendingReviewCountForOwner(
  submissions: { status: SubmissionStatus }[],
): number {
  return submissions.filter((s) => s.status === SubmissionStatus.SUBMITTED).length;
}