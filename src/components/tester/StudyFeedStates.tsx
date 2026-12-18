"use client";

import Link from "next/link";

export function StudyFeedSkeleton() {
  return (
    <div className="tf-study-grid" aria-busy="true" aria-live="polite">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="tf-card-elevated animate-pulse space-y-3 p-4 motion-reduce:animate-none"
        >
          <div className="flex justify-between gap-2">
            <div className="h-5 w-14 rounded-full bg-tf-grouped" />
            <div className="h-6 w-16 rounded bg-tf-grouped" />
          </div>
          <div className="h-4 w-full rounded bg-tf-grouped" />
          <div className="h-4 w-2/3 rounded bg-tf-grouped" />
          <div className="h-8 w-full rounded-lg bg-tf-grouped" />
        </div>
      ))}
    </div>
  );
}

export function StudyFeedEmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-tf-border bg-tf-subtle px-6 py-14 text-center">
      <p className="text-sm font-medium text-tf-text">
        {filtered ? "No studies in this category" : "No open studies yet"}
      </p>
      <p className="mt-2 max-w-md text-sm text-tf-muted">
        {filtered
          ? "Try another category or check back when brands publish more studies on devnet."
          : "Brands fund studies on devnet before they appear here. This is not a production catalog."}
      </p>
      {filtered ? (
        <p className="mt-4 text-sm text-tf-muted">Clear the category filter to see all open studies.</p>
      ) : (
        <Link href="/tester" className="tf-btn-secondary mt-6 text-sm">
          How testing works
        </Link>
      )}
    </div>
  );
}

export function StudyFeedErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-tf-danger/30 bg-tf-danger/5 px-6 py-8 text-center">
      <p className="text-sm font-medium text-tf-text">Could not load studies</p>
      <p className="mt-1 text-sm text-tf-muted">{message}</p>
      <button type="button" onClick={onRetry} className="tf-btn-secondary mt-4 text-sm">
        Try again
      </button>
    </div>
  );
}