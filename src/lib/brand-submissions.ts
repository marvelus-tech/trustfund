import type { SubmissionStatus } from "@prisma/client";
import type { Decimal } from "@prisma/client/runtime/library";

import { computePayoutBreakdown } from "@/lib/payout-breakdown";
import { getServerEnv } from "@/lib/env";

export type BrandSubmissionDetail = {
  id: string;
  status: SubmissionStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  durationSeconds: number | null;
  brandReviewNotes: string | null;
  payoutTxSignature: string | null;
  recordingAvailable: boolean;
  tester: {
    walletAddress: string;
    displayName: string | null;
  };
  study: {
    id: string;
    title: string;
    description: string | null;
    prototypeUrl: string;
    estimatedMinutes: number;
    minDurationSeconds: number;
    payoutUsdc: string;
    vaultAta: string | null;
    tasks: { title: string; instructions: string }[];
  };
  payout: ReturnType<typeof computePayoutBreakdown>;
};

export function serializeBrandSubmissionDetail(
  submission: {
    id: string;
    status: SubmissionStatus;
    submittedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    durationSeconds: number | null;
    brandReviewNotes: string | null;
    payoutTxSignature: string | null;
    recordingKey: string | null;
    tester: { walletAddress: string; displayName: string | null };
    study: {
      id: string;
      title: string;
      description: string | null;
      prototypeUrl: string;
      estimatedMinutes: number;
      minDurationSeconds: number;
      payoutUsdcPerTester: Decimal;
      vaultAta: string | null;
      tasks: unknown;
    };
  },
): BrandSubmissionDetail {
  const env = getServerEnv();
  const tasks = submission.study.tasks as { title: string; instructions: string }[];
  return {
    id: submission.id,
    status: submission.status,
    submittedAt: submission.submittedAt?.toISOString() ?? null,
    createdAt: submission.createdAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    durationSeconds: submission.durationSeconds,
    brandReviewNotes: submission.brandReviewNotes,
    payoutTxSignature: submission.payoutTxSignature,
    recordingAvailable: Boolean(submission.recordingKey),
    tester: submission.tester,
    study: {
      id: submission.study.id,
      title: submission.study.title,
      description: submission.study.description,
      prototypeUrl: submission.study.prototypeUrl,
      estimatedMinutes: submission.study.estimatedMinutes,
      minDurationSeconds: submission.study.minDurationSeconds,
      payoutUsdc: submission.study.payoutUsdcPerTester.toString(),
      vaultAta: submission.study.vaultAta,
      tasks,
    },
    payout: computePayoutBreakdown(
      submission.study.payoutUsdcPerTester,
      env.PLATFORM_FEE_BPS,
    ),
  };
}