import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { StudyCardCover } from "@/components/studies/StudyCardCover";
import type { OwnerStudyCardDto, TesterStudyCardDto } from "@/lib/study-card-types";

function statusChipClass(label: string): string {
  const base =
    "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold leading-snug";
  switch (label) {
    case "Active":
      return `${base} bg-[#e4f3eb] text-[#0f7a4a]`;
    case "Reviewing":
    case "Draft":
      return `${base} bg-[#fbf1dc] text-[#8a5a00]`;
    case "Funded":
      return `${base} bg-[#e6eff9] text-[#1f5f9e]`;
    case "Canceled":
      return `${base} bg-[#f3ece8] text-[#8c3d32]`;
    default:
      return `${base} bg-[#eeeae2] text-[#4a515b]`;
  }
}

export function TesterStudyCard({ study }: { study: TesterStudyCardDto }) {
  const slotsLeft = Math.max(0, study.totalSlots - study.slotsFilled);

  return (
    <article className="tf-study-card">
      <StudyCardCover
        href={study.detailHref}
        title={study.title}
        kind={study.cover.kind}
        studyId={study.cover.studyId}
        imageUrl={study.cover.imageUrl}
        projectName={study.projectName}
      />
      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-[17px]">
        <div className="mb-2.5 flex min-h-6 items-center justify-between gap-3 text-[13px]">
          <span className="font-semibold text-tf-text">{study.projectName}</span>
          <span className="text-tf-muted">{study.category}</span>
        </div>
        <h2 className="mb-1.5 line-clamp-2 text-[21px] font-medium leading-[26px] tracking-tight">
          <Link href={study.detailHref} className="hover:underline focus-tf">
            {study.title}
          </Link>
        </h2>
        {study.description ? (
          <p className="mb-4 line-clamp-2 h-[42px] text-sm leading-[21px] text-[#4a515b]">
            {study.description}
          </p>
        ) : (
          <div className="mb-4 h-[42px]" />
        )}
        <TesterFacts study={study} slotsLeft={slotsLeft} />
        {study.eligibility.key !== "available" ? (
          <p className="mb-4 flex min-h-[34px] items-center gap-2 text-[13px] text-[#4a515b]">
            <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-sm bg-[#f1f0eb] text-tf-text">
              <Check className="h-3.5 w-3.5" aria-hidden />
            </span>
            {study.eligibility.label}
          </p>
        ) : (
          <div className="mb-4 min-h-[34px]" />
        )}
        <Link
          href={study.detailHref}
          className="tf-btn-secondary cardaction mt-auto flex min-h-10 w-full items-center justify-between rounded-sm px-3 text-sm"
        >
          View study
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

function TesterFacts({
  study,
  slotsLeft,
}: {
  study: TesterStudyCardDto;
  slotsLeft: number;
}) {
  return (
    <StudyCardFactsGrid>
      <div>
        <p className="font-mono text-[23px] font-medium tabular-nums leading-7 tracking-tight">
          {study.payoutUsdcPerTester}
          <small className="ml-1.5 font-sans text-xs font-normal text-[#4a515b]">
            USDC
          </small>
        </p>
        <p className="mt-0.5 text-xs text-[#5f6670]">Reward</p>
      </div>
      <div>
        <p className="font-mono text-[23px] font-medium tabular-nums leading-7 tracking-tight">
          {study.estimatedMinutes}
          <small className="ml-1.5 font-sans text-xs font-normal text-[#4a515b]">
            min
          </small>
        </p>
        <p className="mt-0.5 text-xs text-[#5f6670]">Duration</p>
      </div>
      <div>
        <p className="font-mono text-[23px] font-medium tabular-nums leading-7 tracking-tight">
          {slotsLeft}
        </p>
        <p className="mt-0.5 text-xs text-[#5f6670]">
          {slotsLeft === 1 ? "Spot left" : "Spots left"}
        </p>
      </div>
    </StudyCardFactsGrid>
  );
}

export function OwnerStudyCard({ study }: { study: OwnerStudyCardDto }) {
  const barColor =
    study.progressBar.tone === "done"
      ? "bg-[#0f7a4a]"
      : study.progressBar.tone === "neutral"
        ? "bg-[#8b8982]"
        : "bg-[#2775ca]";

  const btnClass =
    study.action.variant === "primary"
      ? "border border-[#2775ca] bg-[#2775ca] text-white hover:bg-[#1f5f9e]"
      : "tf-btn-secondary";

  return (
    <article className="tf-study-card">
      <StudyCardCover
        href={study.action.href}
        title={study.title}
        kind={study.cover.kind}
        studyId={study.cover.studyId}
        imageUrl={study.cover.imageUrl}
        projectName={study.projectName}
      />
      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-[17px]">
        <div className="mb-2.5 flex min-h-6 items-center justify-between gap-3 text-[13px]">
          <span className="text-[#4a515b]">{study.projectName}</span>
          <span className={statusChipClass(study.status)}>{study.status}</span>
        </div>
        <h2 className="mb-1.5 line-clamp-2 text-[21px] font-medium leading-[26px] tracking-tight">
          <Link href={study.action.href} className="hover:underline focus-tf">
            {study.title}
          </Link>
        </h2>
        {study.description ? (
          <p className="mb-0 line-clamp-2 text-sm leading-[21px] text-[#4a515b]">
            {study.description}
          </p>
        ) : null}
        <div className="orgdata mt-auto border-t border-[#e8e5de] pt-[15px]">
          <StudyCardFactsGrid className="grid-cols-2">
            <div>
              <p className="font-mono text-[23px] font-medium tabular-nums leading-7 tracking-tight">
                {study.responsesReceived}
                <span className="font-mono text-[15px] text-[#5f6670]">
                  {" "}
                  / {study.totalSlots}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#5f6670]">Responses</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[23px] font-medium tabular-nums leading-7 tracking-tight">
                {study.costUsdc}
                <small className="ml-1.5 font-sans text-xs font-normal text-[#4a515b]">
                  USDC
                </small>
              </p>
              <p className="mt-0.5 text-xs text-[#5f6670]">{study.costLabel}</p>
            </div>
          </StudyCardFactsGrid>
          <div className="mt-3 h-1.5 overflow-hidden bg-[#eeeae2]">
            <span
              className={`block h-full ${barColor}`}
              style={{ width: `${Math.round(study.progressBar.value * 100)}%` }}
            />
          </div>
          {study.footerNote ? (
            <div className="mb-2.5 mt-3 flex min-h-[30px] items-center justify-between text-[13px] text-[#5f6670]">
              {study.footerNoteHref ? (
                <Link
                  href={study.footerNoteHref}
                  className="flex items-center gap-1.5 font-semibold text-[#1f5f9e] hover:underline"
                >
                  {study.footerNote}
                </Link>
              ) : (
                <span>{study.footerNote}</span>
              )}
            </div>
          ) : null}
          <Link
            href={study.action.href}
            className={`${btnClass} flex min-h-10 w-full items-center justify-between rounded-sm px-3 text-sm focus-tf`}
          >
            {study.action.label}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

function StudyCardFactsGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-2.5 border-t border-[#e8e5de] py-[15px] ${className || "grid-cols-[1.25fr_1fr_1fr]"}`}
    >
      {children}
    </div>
  );
}