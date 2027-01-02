import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { StudyStatus, SubmissionStatus } from "@prisma/client";

import {
  isStudyFrozenForLifecycle,
  nextStudyStatusAfterSubmissionChange,
} from "@/lib/study-review-logic";

describe("nextStudyStatusAfterSubmissionChange", () => {
  it("does not mutate canceled studies", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.CANCELED,
      totalSlots: 10,
      slotsFilled: 2,
      submissions: [{ status: SubmissionStatus.SUBMITTED }],
    });
    assert.equal(out, StudyStatus.CANCELED);
  });

  it("does not complete while slots remain", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.REVIEWING,
      totalSlots: 10,
      slotsFilled: 3,
      submissions: [
        { status: SubmissionStatus.PAID },
        { status: SubmissionStatus.PAID },
        { status: SubmissionStatus.PAID },
      ],
    });
    assert.equal(out, StudyStatus.REVIEWING);
  });

  it("does not complete with open submissions in review", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.REVIEWING,
      totalSlots: 4,
      slotsFilled: 4,
      submissions: [
        { status: SubmissionStatus.PAID },
        { status: SubmissionStatus.PAID },
        { status: SubmissionStatus.SUBMITTED },
        { status: SubmissionStatus.PAID },
      ],
    });
    assert.equal(out, StudyStatus.REVIEWING);
  });

  it("does not complete until payouts finish when slots are full", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.REVIEWING,
      totalSlots: 2,
      slotsFilled: 2,
      submissions: [
        { status: SubmissionStatus.APPROVED },
        { status: SubmissionStatus.PAID },
      ],
    });
    assert.equal(out, StudyStatus.REVIEWING);
  });

  it("completes when slots full and every submission is terminal", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.REVIEWING,
      totalSlots: 2,
      slotsFilled: 2,
      submissions: [
        { status: SubmissionStatus.PAID },
        { status: SubmissionStatus.REJECTED },
      ],
    });
    assert.equal(out, StudyStatus.COMPLETED);
  });

  it("moves ACTIVE to REVIEWING on first submitted session", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.ACTIVE,
      totalSlots: 8,
      slotsFilled: 1,
      submissions: [{ status: SubmissionStatus.SUBMITTED }],
    });
    assert.equal(out, StudyStatus.REVIEWING);
  });

  it("keeps ACTIVE with only pending reservations", () => {
    const out = nextStudyStatusAfterSubmissionChange({
      status: StudyStatus.ACTIVE,
      totalSlots: 8,
      slotsFilled: 2,
      submissions: [{ status: SubmissionStatus.PENDING }],
    });
    assert.equal(out, StudyStatus.ACTIVE);
  });
});

describe("isStudyFrozenForLifecycle", () => {
  it("treats canceled and draft as frozen", () => {
    assert.equal(isStudyFrozenForLifecycle(StudyStatus.CANCELED), true);
    assert.equal(isStudyFrozenForLifecycle(StudyStatus.ACTIVE), false);
  });
});