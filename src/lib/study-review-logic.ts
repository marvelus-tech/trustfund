import { StudyStatus, SubmissionStatus } from "@prisma/client";

const TERMINAL_SUBMISSION: SubmissionStatus[] = [
  SubmissionStatus.REJECTED,
  SubmissionStatus.PAID,
];

const FROZEN_STUDY: StudyStatus[] = [
  StudyStatus.CANCELED,
  StudyStatus.COMPLETED,
  StudyStatus.DRAFT,
  StudyStatus.FUNDED,
];

type SubmissionRow = { status: SubmissionStatus };

/**
 * Pure lifecycle step after a submission changes. Does not reopen canceled studies
 * or complete early while slots remain or work is in flight.
 */
export function nextStudyStatusAfterSubmissionChange(input: {
  status: StudyStatus;
  totalSlots: number;
  slotsFilled: number;
  submissions: SubmissionRow[];
}): StudyStatus {
  let status = input.status;

  if (FROZEN_STUDY.includes(status)) {
    return status;
  }

  const hasSubmitted = input.submissions.some(
    (s) => s.status === SubmissionStatus.SUBMITTED,
  );

  if (status === StudyStatus.ACTIVE && hasSubmitted) {
    status = StudyStatus.REVIEWING;
  }

  const awaitingReview = input.submissions.some(
    (s) => s.status === SubmissionStatus.SUBMITTED,
  );
  const slotsFull = input.slotsFilled >= input.totalSlots;
  const allTerminal =
    input.submissions.length > 0 &&
    input.submissions.every((s) => TERMINAL_SUBMISSION.includes(s.status));

  if (
    status === StudyStatus.REVIEWING &&
    slotsFull &&
    !awaitingReview &&
    allTerminal
  ) {
    status = StudyStatus.COMPLETED;
  }

  return status;
}

export function isStudyFrozenForLifecycle(status: StudyStatus): boolean {
  return FROZEN_STUDY.includes(status);
}