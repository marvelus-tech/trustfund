import { StudyStatus, SubmissionStatus } from "@prisma/client";

import { resolveStudyCover } from "@/lib/study-card-cover";
import { pendingReviewCountForOwner, responseCountForOwner } from "@/lib/study-card-list";
import type { OwnerStudyCardDto, TesterStudyCardDto } from "@/lib/study-card-types";
import { resolveStudyProjectName } from "@/lib/study-project-name";
import { studyCategoryLabel } from "@/lib/study-categories";

const STATUS_LABEL: Record<StudyStatus, string> = {
  DRAFT: "Draft",
  FUNDED: "Funded",
  ACTIVE: "Active",
  REVIEWING: "Reviewing",
  COMPLETED: "Completed",
  CANCELED: "Canceled",
};

type StudyRow = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: StudyStatus;
  estimatedMinutes: number;
  payoutUsdcPerTester: { toString: () => string };
  totalSlots: number;
  slotsFilled: number;
  prototypeUrl: string;
  coverImageKey: string | null;
  requiredDepositUsdc: { toString: () => string };
  fundedAmountUsdc: { toString: () => string } | null;
  brand: {
    displayName: string | null;
    profileImageKey: string | null;
  };
};

export function mapTesterStudyCard(
  study: StudyRow,
  eligibilityKey: "available" | "desktop_required",
): TesterStudyCardDto {
  const cover = resolveStudyCover({
    studyId: study.id,
    coverImageKey: study.coverImageKey,
    brandProfileImageKey: study.brand.profileImageKey,
    displayName: study.brand.displayName,
    prototypeUrl: study.prototypeUrl,
  });

  return {
    id: study.id,
    title: study.title,
    description: study.description,
    category: studyCategoryLabel(study.category),
    estimatedMinutes: study.estimatedMinutes,
    payoutUsdcPerTester: study.payoutUsdcPerTester.toString(),
    totalSlots: study.totalSlots,
    slotsFilled: study.slotsFilled,
    projectName: resolveStudyProjectName({
      displayName: study.brand.displayName,
      prototypeUrl: study.prototypeUrl,
    }),
    cover,
    eligibility: {
      key: eligibilityKey,
      label:
        eligibilityKey === "available"
          ? "Available to you"
          : "Desktop browser required",
    },
    detailHref: `/tester/feed/${study.id}`,
  };
}

export function mapOwnerStudyCard(
  study: StudyRow & {
    submissions: { status: SubmissionStatus }[];
  },
): OwnerStudyCardDto {
  const cover = resolveStudyCover({
    studyId: study.id,
    coverImageKey: study.coverImageKey,
    brandProfileImageKey: study.brand.profileImageKey,
    displayName: study.brand.displayName,
    prototypeUrl: study.prototypeUrl,
  });

  const responses = responseCountForOwner(study.submissions);
  const pending = pendingReviewCountForOwner(study.submissions);
  const isDraft = study.status === StudyStatus.DRAFT;
  const costUsdc = isDraft
    ? study.requiredDepositUsdc.toString()
    : (study.fundedAmountUsdc?.toString() ?? study.requiredDepositUsdc.toString());

  const progress =
    study.totalSlots > 0 ? Math.min(1, responses / study.totalSlots) : 0;

  let footerNote = "";
  let footerNoteHref: string | undefined;
  if (pending > 0) {
    footerNote = `${pending} to review`;
    footerNoteHref = `/brand/studies/${study.id}`;
  } else if (study.status === StudyStatus.COMPLETED) {
    footerNote = "All responses reviewed";
  } else if (
    study.status === StudyStatus.DRAFT ||
    study.status === StudyStatus.FUNDED
  ) {
    footerNote = "Not visible to testers";
  } else if (study.status === StudyStatus.CANCELED) {
    footerNote = "Study canceled";
  } else {
    footerNote = "Nothing to review";
  }

  const action = ownerPrimaryAction(study.status, pending, study.id);
  const progressTone: OwnerStudyCardDto["progressBar"]["tone"] =
    study.status === StudyStatus.COMPLETED
      ? "done"
      : study.status === StudyStatus.CANCELED
        ? "neutral"
        : "active";

  return {
    id: study.id,
    title: study.title,
    description: study.description,
    category: studyCategoryLabel(study.category),
    status: STATUS_LABEL[study.status],
    totalSlots: study.totalSlots,
    responsesReceived: responses,
    pendingReviewCount: pending,
    costUsdc,
    costLabel: isDraft ? "Planned cost" : "Study cost",
    projectName: resolveStudyProjectName({
      displayName: study.brand.displayName,
      prototypeUrl: study.prototypeUrl,
    }),
    cover,
    footerNote,
    footerNoteHref: pending > 0 ? footerNoteHref : undefined,
    action,
    progressBar: { value: progress, tone: progressTone },
  };
}

function ownerPrimaryAction(
  status: StudyStatus,
  pending: number,
  studyId: string,
): OwnerStudyCardDto["action"] {
  const manage = {
    label: "Manage study",
    href: `/brand/studies/${studyId}`,
    variant: "secondary" as const,
  };
  if (status === StudyStatus.DRAFT) {
    return {
      label: "Fund study",
      href: `/brand/studies/${studyId}`,
      variant: "secondary",
    };
  }
  if (status === StudyStatus.COMPLETED) {
    return {
      label: "View results",
      href: `/brand/studies/${studyId}`,
      variant: "secondary",
    };
  }
  if (status === StudyStatus.CANCELED) {
    return {
      label: "View study",
      href: `/brand/studies/${studyId}`,
      variant: "secondary",
    };
  }
  if (pending > 0) {
    return {
      label: "Review responses",
      href: `/brand/studies/${studyId}`,
      variant: "primary",
    };
  }
  return manage;
}