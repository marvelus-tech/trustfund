import Link from "next/link";
import { SubmissionStatus } from "@prisma/client";
import { redirect } from "next/navigation";

import { StudyList } from "@/components/brand/StudyList";
import { requireBrandUser } from "@/lib/brand-auth";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/db-errors";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Brand dashboard",
  description: descriptions.brandDashboard,
  path: "/brand/dashboard",
  index: false,
});

export default async function BrandDashboardPage() {
  const auth = await requireBrandUser();
  if (auth.error) {
    redirect(signInRedirectPath("/brand/dashboard"));
  }

  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-2xl font-semibold">Brand dashboard</h1>
        <p className="text-sm text-tf-danger" role="alert">
          Database is not configured. Set DATABASE_URL to manage studies and reviews.
        </p>
      </div>
    );
  }

  const [studies, pendingCount] = await Promise.all([
    prisma.study.findMany({
      where: { brandId: auth.user!.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.submission.count({
      where: {
        status: SubmissionStatus.SUBMITTED,
        study: { brandId: auth.user!.id },
      },
    }),
  ]);

  const items = studies.map((s) => ({
    id: s.id,
    title: s.title,
    status: s.status,
    totalSlots: s.totalSlots,
    slotsFilled: s.slotsFilled,
    requiredDepositUsdc: s.requiredDepositUsdc.toString(),
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Brand dashboard</h1>
          <p className="text-sm text-tf-muted">
            Create studies, fund USDC vaults, and review tester recordings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/brand/reviews" className="tf-btn-secondary text-sm focus-tf">
            Review queue
            {pendingCount > 0 ? (
              <span className="ml-2 rounded-full bg-tf-accent px-2 py-0.5 text-xs text-white">
                {pendingCount}
              </span>
            ) : null}
          </Link>
          <Link href="/brand/studies/new" className="tf-btn-primary text-sm focus-tf">
            New study
          </Link>
        </div>
      </div>
      <StudyList studies={items} />
    </div>
  );
}