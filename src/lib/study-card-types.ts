export type StudyCoverKind = "cover" | "profile" | "fallback";

export type TesterStudyCardDto = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  estimatedMinutes: number;
  payoutUsdcPerTester: string;
  totalSlots: number;
  slotsFilled: number;
  projectName: string;
  cover: {
    kind: StudyCoverKind;
    /** Resolved URL for cover/profile, or data URL for fallback */
    imageUrl: string;
  };
  eligibility: {
    key: "available" | "desktop_required";
    label: string;
  };
  detailHref: string;
};

export type OwnerStudyCardDto = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  totalSlots: number;
  responsesReceived: number;
  pendingReviewCount: number;
  costUsdc: string;
  costLabel: "Study cost" | "Planned cost";
  projectName: string;
  cover: {
    kind: StudyCoverKind;
    imageUrl: string;
  };
  footerNote: string;
  footerNoteHref?: string;
  action: {
    label: string;
    href: string;
    variant: "primary" | "secondary";
  };
  progressBar: {
    value: number;
    tone: "active" | "done" | "neutral";
  };
};