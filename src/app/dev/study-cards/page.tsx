import { notFound } from "next/navigation";

import { OwnerStudyCard, TesterStudyCard } from "@/components/studies/StudyCard";
import type { OwnerStudyCardDto, TesterStudyCardDto } from "@/lib/study-card-types";
import { studyCoverFallbackDataUrl } from "@/lib/study-cover-fallback";

const testerMocks: TesterStudyCardDto[] = [
  {
    id: "t1",
    title: "Send your first USDC payment",
    description: "Walk through checkout and note anything confusing about fees or confirmation.",
    category: "Wallet",
    estimatedMinutes: 15,
    payoutUsdcPerTester: "25",
    totalSlots: 12,
    slotsFilled: 6,
    projectName: "Kestrel",
    cover: {
      kind: "fallback",
      imageUrl: studyCoverFallbackDataUrl("t1", "Kestrel"),
    },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "#",
  },
  {
    id: "t2",
    title: "Swap flow walkthrough",
    description: "Think aloud while you complete a token swap on our devnet prototype.",
    category: "DeFi",
    estimatedMinutes: 20,
    payoutUsdcPerTester: "25",
    totalSlots: 8,
    slotsFilled: 2,
    projectName: "Orchard",
    cover: {
      kind: "fallback",
      imageUrl: studyCoverFallbackDataUrl("t2", "Orchard"),
    },
    eligibility: { key: "available", label: "Available to you" },
    detailHref: "#",
  },
];

const ownerMocks: OwnerStudyCardDto[] = [
  {
    id: "o1",
    title: "Send your first USDC payment",
    description: "Walk through checkout and note anything confusing about fees or confirmation.",
    category: "Wallet",
    status: "Reviewing",
    totalSlots: 12,
    responsesReceived: 7,
    pendingReviewCount: 3,
    costUsdc: "360",
    costLabel: "Study cost",
    projectName: "Kestrel",
    cover: {
      kind: "fallback",
      imageUrl: studyCoverFallbackDataUrl("o1", "Kestrel"),
    },
    footerNote: "3 to review",
    footerNoteHref: "#",
    action: { label: "Review responses", href: "#", variant: "primary" },
    progressBar: { value: 7 / 12, tone: "active" },
  },
  {
    id: "o2",
    title: "Settings IA review",
    description: "Find notification and security settings without guidance.",
    category: "UX",
    status: "Active",
    totalSlots: 6,
    responsesReceived: 2,
    pendingReviewCount: 0,
    costUsdc: "120",
    costLabel: "Study cost",
    projectName: "Fieldnote",
    cover: {
      kind: "fallback",
      imageUrl: studyCoverFallbackDataUrl("o2", "Fieldnote"),
    },
    footerNote: "Nothing to review",
    action: { label: "Manage study", href: "#", variant: "secondary" },
    progressBar: { value: 2 / 6, tone: "active" },
  },
];

export default function DevStudyCardsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 bg-[#f6f4ef] p-6">
      <section>
        <h1 className="mb-6 text-2xl font-medium">Tester feed preview</h1>
        <div className="tf-study-grid">
          {testerMocks.map((s) => (
            <TesterStudyCard key={s.id} study={s} />
          ))}
        </div>
      </section>
      <section>
        <h1 className="mb-6 text-2xl font-medium">Owner dashboard preview</h1>
        <div className="tf-study-grid">
          {ownerMocks.map((s) => (
            <OwnerStudyCard key={s.id} study={s} />
          ))}
        </div>
      </section>
    </div>
  );
}