"use client";

import Link from "next/link";
import { Search } from "lucide-react";

import { OwnerStudyCard, TesterStudyCard } from "@/components/studies/StudyCard";
import { StudyAccountNav } from "@/components/studies/StudyAccountNav";
import { StudyListLayout } from "@/components/studies/StudyListLayout";
import { StudyListPagination } from "@/components/studies/StudyListPagination";
import type { OwnerStudyCardDto, TesterStudyCardDto } from "@/lib/study-card-types";
import {
  brandDebitPerTesterAmount,
  DEFAULT_PLATFORM_FEE_BPS,
} from "@/lib/monetization-constants";
import { STUDY_CATEGORIES } from "@/lib/study-categories";

const PAYOUT = "25";

/** All-in owner deposit per slot at 25 USDC tester reward + 20% platform fee (= 30 USDC/tester). */
const PER_SLOT_ALL_IN = brandDebitPerTesterAmount(
  25,
  DEFAULT_PLATFORM_FEE_BPS,
);

function studyCost(slots: number): string {
  return String(PER_SLOT_ALL_IN * slots);
}

export const TESTER_FIXTURES: TesterStudyCardDto[] = [
  {
    id: "fixture-t-kestrel",
    title: "Send your first USDC payment",
    description: "Walk through checkout and note anything confusing about fees or confirmation.",
    category: "Wallet",
    estimatedMinutes: 15,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 12,
    slotsFilled: 6,
    projectName: "Kestrel",
    cover: { kind: "fallback", studyId: "fixture-t-kestrel" },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "/tester/studies/fixture-t-kestrel",
  },
  {
    id: "fixture-t-orchard",
    title: "Swap flow walkthrough",
    description: "Think aloud while you complete a token swap on our devnet prototype.",
    category: "DeFi",
    estimatedMinutes: 20,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 8,
    slotsFilled: 2,
    projectName: "Orchard",
    cover: { kind: "fallback", studyId: "fixture-t-orchard" },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "/tester/studies/fixture-t-orchard",
  },
  {
    id: "fixture-t-fieldnote",
    title: "Settings IA review",
    description: "Find notification and security settings without guidance.",
    category: "UX",
    estimatedMinutes: 12,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 6,
    slotsFilled: 4,
    projectName: "Fieldnote",
    cover: { kind: "fallback", studyId: "fixture-t-fieldnote" },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "/tester/studies/fixture-t-fieldnote",
  },
  {
    id: "fixture-t-lumen",
    title: "On-ramp card checkout",
    description: "Complete a small purchase using a test card and narrate trust signals.",
    category: "Trading",
    estimatedMinutes: 18,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 10,
    slotsFilled: 1,
    projectName: "Lumen Pay",
    cover: { kind: "fallback", studyId: "fixture-t-lumen" },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "/tester/studies/fixture-t-lumen",
  },
  {
    id: "fixture-t-tandem",
    title: "Multi-sig approve flow",
    description: "Practice approving a queued transaction with a second signer.",
    category: "Wallet",
    estimatedMinutes: 25,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 5,
    slotsFilled: 0,
    projectName: "Tandem",
    cover: { kind: "fallback", studyId: "fixture-t-tandem" },
    eligibility: { key: "desktop_required", label: "Desktop browser required" },
    detailHref: "/tester/studies/fixture-t-tandem",
  },
  {
    id: "fixture-t-morrow",
    title: "NFT listing first time",
    description: "List an item, set royalty, and cancel before confirming.",
    category: "NFT",
    estimatedMinutes: 15,
    payoutUsdcPerTester: PAYOUT,
    totalSlots: 4,
    slotsFilled: 3,
    projectName: "Morrow",
    cover: { kind: "fallback", studyId: "fixture-t-morrow" },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "/tester/studies/fixture-t-morrow",
  },
];

export const OWNER_FIXTURES: OwnerStudyCardDto[] = [
  {
    id: "fixture-o-review",
    title: "Send your first USDC payment",
    description: "Walk through checkout and note anything confusing about fees or confirmation.",
    category: "Wallet",
    status: "Reviewing",
    totalSlots: 12,
    responsesReceived: 7,
    pendingReviewCount: 3,
    costUsdc: studyCost(12),
    costLabel: "Study cost",
    projectName: "Kestrel",
    cover: { kind: "fallback", studyId: "fixture-o-review" },
    footerNote: "",
    action: {
      label: "Review 3 responses",
      href: "/brand/studies/fixture-o-review",
      variant: "primary",
    },
    progressBar: { value: 7 / 12, tone: "active" },
  },
  {
    id: "fixture-o-active",
    title: "Swap flow walkthrough",
    description: "Think aloud while you complete a token swap on our devnet prototype.",
    category: "DeFi",
    status: "Active",
    totalSlots: 8,
    responsesReceived: 2,
    pendingReviewCount: 0,
    costUsdc: studyCost(8),
    costLabel: "Study cost",
    projectName: "Orchard",
    cover: { kind: "fallback", studyId: "fixture-o-active" },
    footerNote: "Nothing to review",
    action: {
      label: "Manage study",
      href: "/brand/studies/fixture-o-active",
      variant: "secondary",
    },
    progressBar: { value: 2 / 8, tone: "active" },
  },
  {
    id: "fixture-o-draft",
    title: "New user onboarding",
    description: "First-run install and send experience.",
    category: "UX",
    status: "Draft",
    totalSlots: 10,
    responsesReceived: 0,
    pendingReviewCount: 0,
    costUsdc: studyCost(10),
    costLabel: "Planned cost",
    projectName: "Fieldnote",
    cover: { kind: "fallback", studyId: "fixture-o-draft" },
    footerNote: "Not visible to testers",
    action: {
      label: "Fund study",
      href: "/brand/studies/fixture-o-draft",
      variant: "secondary",
    },
    progressBar: { value: 0, tone: "active" },
  },
  {
    id: "fixture-o-funded",
    title: "Perps position open",
    description: "Open and close a small position with narration.",
    category: "Trading",
    status: "Funded",
    totalSlots: 6,
    responsesReceived: 0,
    pendingReviewCount: 0,
    costUsdc: studyCost(6),
    costLabel: "Study cost",
    projectName: "Lumen Pay",
    cover: { kind: "fallback", studyId: "fixture-o-funded" },
    footerNote: "Not visible to testers",
    action: {
      label: "Manage study",
      href: "/brand/studies/fixture-o-funded",
      variant: "secondary",
    },
    progressBar: { value: 0, tone: "active" },
  },
  {
    id: "fixture-o-done",
    title: "Governance vote walkthrough",
    description: "Cast a vote and verify confirmation copy.",
    category: "DeFi",
    status: "Completed",
    totalSlots: 4,
    responsesReceived: 4,
    pendingReviewCount: 0,
    costUsdc: studyCost(4),
    costLabel: "Study cost",
    projectName: "Tandem",
    cover: { kind: "fallback", studyId: "fixture-o-done" },
    footerNote: "All responses reviewed",
    action: {
      label: "View results",
      href: "/brand/studies/fixture-o-done",
      variant: "secondary",
    },
    progressBar: { value: 1, tone: "done" },
  },
  {
    id: "fixture-o-canceled",
    title: "Legacy settings audit",
    description: "Canceled before launch.",
    category: "Other",
    status: "Canceled",
    totalSlots: 5,
    responsesReceived: 1,
    pendingReviewCount: 0,
    costUsdc: studyCost(5),
    costLabel: "Study cost",
    projectName: "Morrow",
    cover: { kind: "fallback", studyId: "fixture-o-canceled" },
    footerNote: "Study canceled",
    action: {
      label: "View study",
      href: "/brand/studies/fixture-o-canceled",
      variant: "secondary",
    },
    progressBar: { value: 0.2, tone: "neutral" },
  },
];

/** 16 studies in the mock index; page 1 shows 6. */
const pagination = {
  page: 1,
  pageSize: 6,
  total: 16,
  totalPages: 3,
  rangeStart: 1,
  rangeEnd: 6,
};

/** Owner tab totals for 16 studies (Draft 4 + Active 3 + Reviewing 3 + Completed 4 + Funded 2). */
const OWNER_STATUS_COUNTS: { id: string; label: string; count: number }[] = [
  { id: "ALL", label: "All", count: 16 },
  { id: "DRAFT", label: "Draft", count: 4 },
  { id: "ACTIVE", label: "Active", count: 3 },
  { id: "REVIEWING", label: "Reviewing", count: 3 },
  { id: "COMPLETED", label: "Completed", count: 4 },
];

function FixtureChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        [data-nextjs-toast],
        nextjs-portal,
        #devtools-indicator {
          display: none !important;
        }
      `}</style>
      {children}
    </>
  );
}

const TESTER_TABS = [{ id: "ALL", label: "All" }, ...STUDY_CATEGORIES];

export function TesterFeedFixturePage() {
  return (
    <FixtureChrome>
      <StudyListLayout>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="text-3xl font-medium tracking-tight sm:text-[44px] sm:leading-tight">
            Available studies
          </h1>
        </div>
        <StudyAccountNav role="BOTH" />
        <div
          className="flex gap-1 overflow-x-auto border-b border-[#e1dcd2] pb-0"
          role="tablist"
          aria-label="Category"
        >
          {TESTER_TABS.map((tab, i) => (
            <Link
              key={tab.id}
              href={
                tab.id === "ALL"
                  ? "/tester/feed"
                  : `/tester/feed?category=${tab.id}`
              }
              className={`shrink-0 border-b-2 px-3.5 pb-3 pt-1 text-sm font-medium ${
                i === 0
                  ? "border-tf-text text-tf-text"
                  : "border-transparent text-[#4a515b] hover:text-tf-text"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/tester/feed"
            className="flex min-h-11 w-full max-w-md items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 focus-tf"
          >
            <Search className="h-4 w-4 text-[#5f6670]" aria-hidden />
            <span className="text-sm text-[#5f6670]">Search studies</span>
          </Link>
        </div>
        <div className="tf-study-grid">
          {TESTER_FIXTURES.map((s) => (
            <TesterStudyCard key={s.id} study={s} />
          ))}
        </div>
        <StudyListPagination
          pagination={pagination}
          noun="studies"
          onPage={() => {}}
        />
      </StudyListLayout>
    </FixtureChrome>
  );
}

export function OwnerFeedFixturePage() {
  return (
    <FixtureChrome>
      <StudyListLayout>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-medium tracking-tight sm:text-[44px] sm:leading-tight">
            My studies
          </h1>
          <div className="flex gap-2">
            <Link
              href="/brand/reviews"
              className="tf-btn-secondary min-h-11 rounded-sm text-sm focus-tf"
            >
              Review queue
            </Link>
            <Link
              href="/brand/studies/new"
              className="tf-btn-primary min-h-11 rounded-sm text-sm focus-tf"
            >
              New study
            </Link>
          </div>
        </div>
        <StudyAccountNav role="BOTH" />
        <div
          className="flex gap-4 overflow-x-auto border-b border-[#e1dcd2]"
          role="tablist"
          aria-label="Study status"
        >
          {OWNER_STATUS_COUNTS.map((t) => (
            <Link
              key={t.id}
              href={
                t.id === "ALL"
                  ? "/brand/dashboard"
                  : `/brand/dashboard?tab=${t.id}`
              }
              className={`flex shrink-0 items-center gap-2 border-b-2 pb-3 pt-1 text-sm font-medium ${
                t.id === "ALL"
                  ? "border-tf-text text-tf-text"
                  : "border-transparent text-[#4a515b] hover:text-tf-text"
              }`}
            >
              {t.label}
              <span className="font-mono text-[11px] text-[#5f6670]">{t.count}</span>
            </Link>
          ))}
        </div>
        <Link
          href="/brand/dashboard"
          className="flex min-h-11 items-center gap-2 rounded-sm border border-[#cfc8ba] bg-white px-3 focus-tf"
        >
          <Search className="h-4 w-4 text-[#5f6670]" aria-hidden />
          <span className="text-sm text-[#5f6670]">Search studies</span>
        </Link>
        <div className="tf-study-grid">
          {OWNER_FIXTURES.map((s) => (
            <OwnerStudyCard key={s.id} study={s} />
          ))}
        </div>
        <StudyListPagination pagination={pagination} noun="studies" onPage={() => {}} />
      </StudyListLayout>
    </FixtureChrome>
  );
}