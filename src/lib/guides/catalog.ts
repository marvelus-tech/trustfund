import { STUDY_TEMPLATE_SCRIPTS } from "@/lib/study-planner/template-scripts";

export type GuideHubCard = {
  href: string;
  title: string;
  description: string;
  kind: "guide" | "tool" | "template";
  icon: "book" | "planner" | "wallet" | "swap" | "blink" | "perps" | "recruit" | "compare" | "sample";
};

/** Marketing guides indexed on the hub (excludes tools and templates). */
export const GUIDE_ARTICLES: readonly Pick<GuideHubCard, "href" | "title" | "description" | "icon">[] = [
  {
    href: "/guides/solana-user-testing",
    title: "How to user test a Solana product",
    description:
      "Pick a method, recruit real Solana users, write tasks and screeners, and turn session recordings into a fix list before you ship.",
    icon: "book",
  },
  {
    href: "/guides/find-beta-testers-solana-app",
    title: "How to find beta testers for a Solana app",
    description:
      "Compare recruiting channels, write posts that convert, and screen for wallet activity instead of blasting cold DMs.",
    icon: "recruit",
  },
  {
    href: "/guides/usertesting-alternatives-crypto",
    title: "UserTesting and Maze alternatives for crypto teams",
    description:
      "A fair look at web2 panels versus flows that need real wallets, signatures, and on-chain confirmation screens.",
    icon: "compare",
  },
  {
    href: "/guides/how-many-usability-testers",
    title: "How many testers for a usability study?",
    description:
      "When five participants is enough, when Solana products need ten, and how to schedule follow-up rounds.",
    icon: "sample",
  },
];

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
  ...GUIDE_ARTICLES.map((g) => ({ ...g, kind: "guide" as const })),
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