import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { FormAnswersReview } from "@/components/brand/FormAnswersReview";
import { SubmissionReviewPanel } from "@/components/brand/SubmissionReviewPanel";
import { SubmissionStatusChip } from "@/components/brand/SubmissionStatusChip";
import { SubmissionStatusTimeline } from "@/components/trust/SubmissionStatusTimeline";
import { requireBrandUser } from "@/lib/brand-auth";
import { signInRedirectPath } from "@/lib/sign-in";
import { serializeBrandSubmissionDetail } from "@/lib/brand-submissions";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/db-errors";
import { descriptions, pageMeta } from "@/lib/seo";
import { testerLabel, shortWallet } from "@/lib/wallet-display";

type PageProps = { params: Promise<{ submissionId: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { submissionId } = await params;
  return pageMeta({
    title: `Review ${submissionId.slice(0, 8)}`,
    description: descriptions.reviewDetail,
    path: `/brand/reviews/${submissionId}`,
    index: false,
  });
}

export default async function BrandReviewDetailPage({ params }: PageProps) {
  const auth = await requireBrandUser();
  if (auth.error) {
    redirect(signInRedirectPath("/brand/reviews"));
  }

  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-sm text-tf-danger" role="alert">
          Database is not configured. Set DATABASE_URL to open this review.
        </p>
      </div>
    );
  }

  const { submissionId } = await params;
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      study: true,
      tester: { select: { walletAddress: true, displayName: true } },
    },
  });

  if (!submission || submission.study.brandId !== auth.user!.id) {
    notFound();
  }

  const detail = serializeBrandSubmissionDetail(submission);
  const canDecide = submission.status === "SUBMITTED";
  const metMinDuration =
    submission.durationSeconds != null &&
    submission.durationSeconds >= submission.study.minDurationSeconds;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/brand/reviews"
        className="text-sm text-tf-muted hover:text-tf-accent focus-tf rounded"
      >
        ← Review queue
      </Link>

      <div className="tf-card-elevated space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="tf-section-label">Submission review</p>
            <h1 className="text-xl font-semibold">{detail.study.title}</h1>
            <p className="mt-1 text-sm text-tf-muted">
              {testerLabel(detail.tester.displayName, detail.tester.walletAddress)} ·{" "}
              <span className="font-mono text-xs">{shortWallet(detail.tester.walletAddress)}</span>
            </p>
          </div>
          <SubmissionStatusChip status={submission.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
        <div className="space-y-6">
          <SubmissionReviewPanel
            submissionId={detail.id}
            status={detail.status}
            canDecide={canDecide}
            payoutBreakdown={detail.payout}
            vaultAta={detail.study.vaultAta}
            payoutTxSignature={detail.payoutTxSignature}
          />
          <div className="tf-card space-y-3">
            <h2 className="text-sm font-semibold">Study form responses</h2>
            <FormAnswersReview submissionId={detail.id} />
          </div>
        </div>
        <aside className="space-y-4">
          <div className="tf-card space-y-3">
            <h2 className="text-sm font-semibold">Status</h2>
            <SubmissionStatusTimeline
              status={submission.status}
              submittedAt={detail.submittedAt}
              updatedAt={detail.updatedAt}
            />
          </div>
          <div className="tf-card space-y-3">
            <h2 className="text-sm font-semibold">Requirements checklist</h2>
            <ul className="space-y-2 text-sm">
              <CheckItem
                ok={detail.recordingAvailable}
                label="Recording uploaded"
              />
              <CheckItem
                ok={detail.submittedAt != null}
                label="Submitted for brand review"
              />
              <CheckItem
                ok={metMinDuration}
                label={`Minimum duration (${detail.study.minDurationSeconds}s)${
                  submission.durationSeconds != null
                    ? `: ${submission.durationSeconds}s recorded`
                    : ""
                }`}
              />
              <CheckItem
                ok={submission.study.status === "ACTIVE" || submission.study.status === "REVIEWING"}
                label="Study accepting submissions"
              />
            </ul>
            <Link
              href={`/brand/studies/${detail.study.id}`}
              className="text-xs text-tf-accent hover:underline"
            >
              Open study settings
            </Link>
          </div>
          {detail.study.tasks.length > 0 ? (
            <div className="tf-card space-y-2">
              <h2 className="text-sm font-semibold">Study tasks</h2>
              <ol className="list-decimal space-y-2 pl-4 text-xs text-tf-muted">
                {detail.study.tasks.map((t) => (
                  <li key={t.title}>
                    <span className="font-medium text-tf-text">{t.title}</span>
                    <p>{t.instructions}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function CheckItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex gap-2">
      <span
        className={ok ? "text-tf-success" : "text-tf-tertiary"}
        aria-hidden
      >
        {ok ? "✓" : "○"}
      </span>
      <span className={ok ? "text-tf-text" : "text-tf-muted"}>{label}</span>
    </li>
  );
}