import Link from "next/link";

import { SubmissionStatusChip } from "@/components/brand/SubmissionStatusChip";
import type { SubmissionStatus } from "@prisma/client";
import { shortWallet, testerLabel } from "@/lib/wallet-display";

export type ReviewQueueItem = {
  id: string;
  status: SubmissionStatus;
  submittedAt: string | null;
  durationSeconds: number | null;
  testerDisplayName: string | null;
  testerWallet: string;
  studyId: string;
  studyTitle: string;
  estimatedMinutes: number;
  payoutUsdc: string;
};

function formatDuration(seconds: number | null): string {
  if (seconds == null || seconds <= 0) return "n/a";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

function formatSubmitted(iso: string | null): string {
  if (!iso) return "n/a";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BrandReviewQueue({ items }: { items: ReviewQueueItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-tf-border bg-tf-subtle px-6 py-12 text-center">
        <p className="text-sm font-medium text-tf-text">No pending reviews</p>
        <p className="mt-2 text-sm text-tf-muted">
          When testers submit recordings, they appear here for approve or reject.
        </p>
        <Link href="/brand/dashboard" className="tf-btn-secondary mt-4 inline-flex text-sm">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <div className="overflow-hidden rounded-xl border border-tf-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-tf-grouped text-xs uppercase tracking-wide text-tf-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Tester</th>
                <th className="px-4 py-3 font-medium">Study</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Payout</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tf-border bg-tf-surface">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-tf-subtle/80">
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {testerLabel(row.testerDisplayName, row.testerWallet)}
                    </p>
                    <p className="text-xs text-tf-muted font-mono">
                      {shortWallet(row.testerWallet)}
                    </p>
                  </td>
                  <td className="px-4 py-3 max-w-[12rem] truncate">{row.studyTitle}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatDuration(row.durationSeconds)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.payoutUsdc} USDC</td>
                  <td className="px-4 py-3 text-tf-muted whitespace-nowrap">
                    {formatSubmitted(row.submittedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <SubmissionStatusChip status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/brand/reviews/${row.id}`}
                      className="text-tf-accent hover:underline focus-tf rounded text-sm font-medium"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="space-y-3 md:hidden">
        {items.map((row) => (
          <li key={row.id} className="tf-card-elevated space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">
                  {testerLabel(row.testerDisplayName, row.testerWallet)}
                </p>
                <p className="text-xs font-mono text-tf-muted">
                  {shortWallet(row.testerWallet)}
                </p>
              </div>
              <SubmissionStatusChip status={row.status} />
            </div>
            <p className="text-sm">{row.studyTitle}</p>
            <p className="text-xs text-tf-muted">
              {formatDuration(row.durationSeconds)} · {row.payoutUsdc} USDC ·{" "}
              {formatSubmitted(row.submittedAt)}
            </p>
            <Link
              href={`/brand/reviews/${row.id}`}
              className="tf-btn-primary inline-flex w-full justify-center text-sm"
            >
              Review submission
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
