import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmissionStatus } from "@prisma/client";

import {
  BrandReviewQueue,
  type ReviewQueueItem,
} from "@/components/brand/BrandReviewQueue";
import { DevnetDemoBanner } from "@/components/trust/DevnetDemoBanner";
import { requireBrandUser } from "@/lib/brand-auth";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/db-errors";

export const metadata = {
  title: "Review queue | Trust Fund",
  description:
    "Approve or reject tester recordings and preview USDC payouts before signing on devnet.",
};

export default async function BrandReviewsPage() {
  const auth = await requireBrandUser();
  if (auth.error) {
    redirect("/?next=/brand/reviews");
  }

  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-2xl font-semibold">Review queue</h1>
        <p className="text-sm text-tf-danger" role="alert">
          Database is not configured. Set DATABASE_URL to load pending submissions.
        </p>
      </div>
    );
  }

  const rows = await prisma.submission.findMany({
    where: {
      status: SubmissionStatus.SUBMITTED,
      study: { brandId: auth.user!.id },
    },
    orderBy: { submittedAt: "asc" },
    include: {
      tester: { select: { walletAddress: true, displayName: true } },
      study: {
        select: {
          id: true,
          title: true,
          estimatedMinutes: true,
          payoutUsdcPerTester: true,
        },
      },
    },
  });

  const items: ReviewQueueItem[] = rows.map((r) => ({
    id: r.id,
    status: r.status,
    submittedAt: r.submittedAt?.toISOString() ?? null,
    durationSeconds: r.durationSeconds,
    testerDisplayName: r.tester.displayName,
    testerWallet: r.tester.walletAddress,
    studyId: r.study.id,
    studyTitle: r.study.title,
    estimatedMinutes: r.study.estimatedMinutes,
    payoutUsdc: r.study.payoutUsdcPerTester.toString(),
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/brand/dashboard"
            className="text-sm text-tf-muted hover:text-tf-accent focus-tf rounded"
          >
            ← Brand dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">Review queue</h1>
          <p className="text-sm text-tf-muted">
            {items.length} submission{items.length === 1 ? "" : "s"} awaiting your decision.
          </p>
        </div>
        <DevnetDemoBanner className="max-w-sm" />
      </div>
      <BrandReviewQueue items={items} />
    </div>
  );
}