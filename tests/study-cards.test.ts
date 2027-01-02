import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { StudyStatus, SubmissionStatus } from "@prisma/client";

import { canStartDesktopRecording, isMobileUserAgent } from "@/lib/browser";
import {
  FALLBACK_VARIANT_COUNT,
  studyCoverFallbackPalette,
  studyCoverFallbackVariant,
} from "@/lib/study-cover-fallback";
import { requiredDepositAmount } from "@/lib/monetization-constants";
import {
  clampPage,
  studyMatchesTesterOpenFilters,
} from "@/lib/study-card-list";
import { isStudyJoinableForTesters } from "@/lib/study-open-for-testers";
import { resolveStudyProjectName } from "@/lib/study-project-name";

describe("study open for testers", () => {
  it("allows ACTIVE and REVIEWING", () => {
    assert.equal(isStudyJoinableForTesters(StudyStatus.ACTIVE), true);
    assert.equal(isStudyJoinableForTesters(StudyStatus.REVIEWING), true);
    assert.equal(isStudyJoinableForTesters(StudyStatus.DRAFT), false);
  });
});

describe("tester feed filters", () => {
  it("keeps REVIEWING studies with open slots", () => {
    assert.equal(
      studyMatchesTesterOpenFilters({
        status: StudyStatus.REVIEWING,
        slotsFilled: 1,
        totalSlots: 5,
        brandId: "brand",
        testerId: "tester",
        testerRole: "TESTER",
      }),
      true,
    );
  });

  it("hides own studies for BOTH role", () => {
    assert.equal(
      studyMatchesTesterOpenFilters({
        status: StudyStatus.ACTIVE,
        slotsFilled: 0,
        totalSlots: 5,
        brandId: "same",
        testerId: "same",
        testerRole: "BOTH",
      }),
      false,
    );
  });

  it("excludes completed submissions", () => {
    assert.equal(
      studyMatchesTesterOpenFilters({
        status: StudyStatus.ACTIVE,
        slotsFilled: 0,
        totalSlots: 5,
        brandId: "brand",
        testerId: "tester",
        testerRole: "TESTER",
        submissionStatus: SubmissionStatus.SUBMITTED,
      }),
      false,
    );
  });

  it("excludes PENDING from main grid", () => {
    assert.equal(
      studyMatchesTesterOpenFilters({
        status: StudyStatus.ACTIVE,
        slotsFilled: 1,
        totalSlots: 5,
        brandId: "brand",
        testerId: "tester",
        testerRole: "TESTER",
        submissionStatus: SubmissionStatus.PENDING,
      }),
      false,
    );
  });
});

describe("project name", () => {
  it("uses display name then hostname", () => {
    assert.equal(
      resolveStudyProjectName({
        displayName: "Kestrel",
        prototypeUrl: "https://example.com",
      }),
      "Kestrel",
    );
    assert.equal(
      resolveStudyProjectName({
        displayName: null,
        prototypeUrl: "https://www.app.io/path",
      }),
      "app.io",
    );
  });
});

describe("cover fallback", () => {
  it("is stable per study id", () => {
    const a = studyCoverFallbackPalette("study-abc");
    const b = studyCoverFallbackPalette("study-abc");
    const c = studyCoverFallbackPalette("study-xyz");
    assert.deepEqual(a, b);
    assert.notDeepEqual(a, c);
    assert.ok(studyCoverFallbackVariant("a") < FALLBACK_VARIANT_COUNT);
  });
});

describe("owner study cost", () => {
  it("is all-in (payout plus platform fee) per slot", () => {
    const slots = 10;
    const payout = 30;
    const allIn = requiredDepositAmount(slots, payout, 2000);
    assert.equal(allIn, 360);
    assert.notEqual(allIn, payout * slots);
  });
});

describe("pagination", () => {
  it("clamps page", () => {
    assert.equal(clampPage(99, 3), 3);
    assert.equal(clampPage(0, 3), 1);
  });
});

describe("browser helpers", () => {
  it("detects mobile", () => {
    assert.equal(isMobileUserAgent("Mozilla/5.0 (iPhone)"), true);
    assert.equal(
      canStartDesktopRecording("Mozilla/5.0 (iPhone)").ok,
      false,
    );
  });
});