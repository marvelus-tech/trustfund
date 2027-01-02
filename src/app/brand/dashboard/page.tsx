import Link from "next/link";
import { SubmissionStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { OwnerStudyFeed } from "@/components/brand/OwnerStudyFeed";
import { StudyAccountNav } from "@/components/studies/StudyAccountNav";
import { StudyListLayout } from "@/components/studies/StudyListLayout";
import { requireBrandUser } from "@/lib/brand-auth";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/db-errors";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "My studies",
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
      <StudyListLayout>
        <h1 className="text-2xl font-semibold">My studies</h1>
        <p className="text-sm text-tf-danger" role="alert">
          Database is not configured. Set DATABASE_URL to manage studies and reviews.
        </p>
      </StudyListLayout>
    );
  }

  const pendingCount = await prisma.submission.count({
    where: {
      status: SubmissionStatus.SUBMITTED,
      study: { brandId: auth.user!.id },
    },
  });

  return (
    <StudyListLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-medium tracking-tight sm:text-[44px] sm:leading-tight">
          My studies
        </h1>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/brand/reviews"
            className="tf-btn-secondary min-h-11 rounded-sm text-sm focus-tf"
          >
            Review queue
            {pendingCount > 0 ? (
              <span className="ml-2 rounded-sm bg-tf-accent px-2 py-0.5 font-mono text-xs text-white">
                {pendingCount}
              </span>
            ) : null}
          </Link>
          <Link href="/brand/studies/new" className="tf-btn-primary min-h-11 rounded-sm text-sm focus-tf">
            New study
          </Link>
        </div>
      </div>
      <StudyAccountNav role={auth.user!.role} />
      <Suspense fallback={<p className="text-sm text-tf-muted">Loading…</p>}>
        <OwnerStudyFeed />
      </Suspense>
    </StudyListLayout>
  );
}