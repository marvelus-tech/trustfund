import Link from "next/link";

import { studyCategoryLabel } from "@/lib/study-categories";

export type FeedStudy = {
  id: string;
  title: string;
  category: string;
  estimatedMinutes: number;
  payoutUsdcPerTester: string;
  totalSlots: number;
  slotsFilled: number;
  prototypeUrl: string;
};

function prototypeHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Prototype";
  }
}

export function StudyFeedCard({ study }: { study: FeedStudy }) {
  const slotsLeft = study.totalSlots - study.slotsFilled;
  const host = prototypeHost(study.prototypeUrl);

  return (
    <article className="tf-card-elevated flex h-full flex-col gap-3 p-4 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className="tf-chip text-[11px]">{studyCategoryLabel(study.category)}</span>
        <p className="text-right text-lg font-medium tabular-nums text-tf-text">
          {study.payoutUsdcPerTester}
          <span className="ml-1 text-xs font-normal text-tf-muted">USDC</span>
        </p>
      </div>
      <h2 className="text-base font-medium leading-snug text-tf-text">{study.title}</h2>
      <dl className="mt-auto grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-tf-muted">
        <div>
          <dt className="sr-only">Duration</dt>
          <dd>~{study.estimatedMinutes} min</dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">Slots remaining</dt>
          <dd>
            {slotsLeft} slot{slotsLeft === 1 ? "" : "s"} left
          </dd>
        </div>
        <div className="col-span-2 truncate border-t border-tf-border pt-2">
          <dt className="sr-only">Prototype</dt>
          <dd className="font-mono text-[11px] text-tf-tertiary">{host}</dd>
        </div>
      </dl>
      <Link
        href={`/tester/feed/${study.id}`}
        className="tf-btn-secondary w-full text-center text-sm"
      >
        View study
      </Link>
    </article>
  );
}