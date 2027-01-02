import { StudyStatus } from "@prisma/client";

const TESTER_JOINABLE_STATUSES: StudyStatus[] = [
  StudyStatus.ACTIVE,
  StudyStatus.REVIEWING,
];

export function isStudyJoinableForTesters(status: StudyStatus): boolean {
  return TESTER_JOINABLE_STATUSES.includes(status);
}

export function studyHasOpenSlots(slotsFilled: number, totalSlots: number): boolean {
  return slotsFilled < totalSlots;
}