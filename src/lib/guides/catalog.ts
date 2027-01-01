import { STUDY_TEMPLATE_SCRIPTS } from "@/lib/study-planner/template-scripts";

export type GuideHubCard = {
  href: string;
  title: string;
  description: string;
  kind: "guide" | "tool" | "template";
  icon: "book" | "planner" | "wallet" | "swap" | "blink" | "perps";
};

export const GUIDES_HUB_PATH = "/guides";

export const GUIDES_HUB_META = {
  title: "nTrust Guides: User Testing and Feedback for Solana Teams",
  description:
    "Practical guides for Solana teams: how to user test a product, find real Solana users, plan a study, and write test scripts for wallets, swaps, perps and Blinks.",
  intro:
    "Guides for Solana teams that want to know where real users get stuck before launch. Learn how to run a usability study, find the right testers, and turn recordings and survey answers into fixes.",
} as const;

const TEMPLATE_ICONS: Record<string, GuideHubCard["icon"]> = {
  "wallet-onboarding-test-script": "wallet",
  "dex-swap-test-script": "swap",
  "blink-test-script": "blink",
  "perps-test-script": "perps",
};

export const GUIDE_HUB_CARDS: GuideHubCard[] = [
  {
    href: "/guides/solana-user-testing",
    title: "How to user test a Solana product",
    description:
      "Pick a method, recruit real Solana users, write tasks and screeners, and turn session recordings into a fix list before you ship.",
    kind: "guide",
    icon: "book",
  },
  {
    href: "/tools/study-planner",
    title: "Study planner",
    description:
      "Scope product type, goals, and audience segments. Get suggested tasks, sample size, and a handoff link for the brand waitlist.",
    kind: "tool",
    icon: "planner",
  },
  ...STUDY_TEMPLATE_SCRIPTS.map((t) => ({
    href: `/templates/${t.slug}`,
    title: t.title,
    description: t.description,
    kind: "template" as const,
    icon: TEMPLATE_ICONS[t.slug] ?? ("planner" as const),
  })),
];

export function guidesCatalogJson() {
  return {
    schema_version: "1.0",
    hub: {
      path: GUIDES_HUB_PATH,
      title: GUIDES_HUB_META.title,
      description: GUIDES_HUB_META.description,
    },
    items: GUIDE_HUB_CARDS.map((card) => ({
      url_path: card.href,
      title: card.title,
      description: card.description,
      kind: card.kind,
    })),
  };
}