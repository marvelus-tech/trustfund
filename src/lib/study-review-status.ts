import { StudyStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import {
  nextStudyStatusAfterSubmissionChange,
} from "@/lib/study-review-logic";
import { assertStudyTransition, StudyStatusError } from "@/lib/study-status";

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/** Move study toward REVIEWING / COMPLETED based on submission rows. */
export async function refreshStudyReviewStatus(
  studyId: string,
  tx: TxClient = prisma,
): Promise<StudyStatus> {
  const study = await tx.study.findUnique({
    where: { id: studyId },
    include: { submissions: true },
  });
  if (!study) {
    throw new StudyStatusError("Study not found");
  }

  const next = nextStudyStatusAfterSubmissionChange({
    status: study.status,
    totalSlots: study.totalSlots,
    slotsFilled: study.slotsFilled,
    submissions: study.submissions,
  });

  let status = study.status;
  if (next !== study.status) {
    if (next === StudyStatus.REVIEWING) {
      status = assertStudyTransition(study.status, "activeToReviewing");
    } else if (next === StudyStatus.COMPLETED) {
      status = assertStudyTransition(study.status, "reviewingToCompleted");
    } else {
      status = next;
    }
  }

  if (status !== study.status) {
    await tx.study.update({ where: { id: studyId }, data: { status } });
  }

  return status;
}