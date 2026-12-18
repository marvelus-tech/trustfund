"use client";

import Link from "next/link";

export type StudyListItem = {
  id: string;
  title: string;
  status: string;
  totalSlots: number;
  slotsFilled: number;
  requiredDepositUsdc: string;
  createdAt: string;
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  FUNDED: "Funded",
  ACTIVE: "Active",
  REVIEWING: "Reviewing",
  COMPLETED: "Completed",
  CANCELED: "Canceled",
};

export function StudyList({ studies }: { studies: StudyListItem[] }) {
  if (studies.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-tf-border bg-tf-subtle px-6 py-12 text-center">
        <p className="text-sm font-medium text-tf-text">No studies yet</p>
        <p className="mt-2 text-sm text-tf-muted">
          Create a study, then fund its USDC vault on devnet before it goes live on the tester feed.
        </p>
        <Link href="/brand/studies/new" className="tf-btn-primary mt-4 inline-flex text-sm">
          Create study
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-tf-border rounded-xl border border-tf-border">
      {studies.map((s) => (
        <li
          key={s.id}
          className="flex flex-wrap items-center justify-between gap-3 bg-tf-surface px-4 py-3"
        >
          <div>
            <Link
              href={`/brand/studies/${s.id}`}
              className="font-medium hover:text-tf-accent"
            >
              {s.title}
            </Link>
            <p className="text-sm text-tf-muted">
              {STATUS_LABEL[s.status] ?? s.status} · {s.slotsFilled}/
              {s.totalSlots} slots · {s.requiredDepositUsdc} USDC vault
            </p>
          </div>
          {s.status === "DRAFT" ? (
            <Link href={`/brand/studies/${s.id}`} className="tf-btn-primary text-sm">
              Fund
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}