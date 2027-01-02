"use client";

import Link from "next/link";

export function StudyFeedSkeleton() {
  return (
    <div className="tf-study-grid" aria-busy="true" aria-live="polite">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="tf-study-card animate-pulse motion-reduce:animate-none">
          <div className="aspect-video bg-[#eeeae2]" />
          <div className="space-y-3 px-4 py-4">
            <div className="flex justify-between">
              <div className="h-4 w-24 rounded-sm bg-tf-grouped" />
              <div className="h-4 w-14 rounded-sm bg-tf-grouped" />
            </div>
            <div className="h-6 w-full rounded-sm bg-tf-grouped" />
            <div className="h-10 w-full rounded-sm bg-tf-grouped" />
            <div className="h-10 w-full rounded-sm bg-tf-grouped" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StudyFeedEmptyState({
  filtered,
  owner,
  onClear,
}: {
  filtered: boolean;
  owner?: boolean;
  onClear?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-tf-border bg-[#eeeae2] px-6 py-14 text-center">
      <p className="text-sm font-medium text-tf-text">
        {filtered
          ? owner
            ? "No studies match these filters."
            : "No studies match these filters."
          : owner
            ? "No studies yet."
            : "No open studies yet."}
      </p>
      <p className="mt-2 max-w-md text-sm text-tf-muted">
        {filtered
          ? "Try changing search or filters."
          : owner
            ? "Create a study, then fund its USDC vault before it goes live."
            : "New studies appear here when teams publish them."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {filtered && onClear ? (
          <button type="button" onClick={onClear} className="tf-btn-secondary rounded-sm text-sm">
            Clear filters
          </button>
        ) : null}
        {owner ? (
          <Link href="/brand/studies/new" className="tf-btn-primary rounded-sm text-sm">
            Create study
          </Link>
        ) : (
          <Link href="/tester" className="tf-btn-secondary rounded-sm text-sm">
            How testing works
          </Link>
        )}
      </div>
    </div>
  );
}

export function StudyFeedErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-sm border border-tf-danger/30 bg-tf-danger/5 px-6 py-8 text-center">
      <p className="text-sm font-medium text-tf-text">Could not load studies.</p>
      <p className="mt-1 text-sm text-tf-muted">{message}</p>
      <button type="button" onClick={onRetry} className="tf-btn-secondary mt-4 rounded-sm text-sm">
        Try again
      </button>
    </div>
  );
}