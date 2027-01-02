import Link from "next/link";
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  Hash,
  Scale,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { BrandIconTile } from "@/components/ui/BrandIconTile";
import type { GuideHubCard as GuideHubCardType } from "@/lib/guides/catalog";

type Props = {
  card: GuideHubCardType;
  quietIcon?: boolean;
  /** When true, render inner content only (parent supplies the link). */
  variant?: "card" | "row";
};

const HUB_ICONS: Record<GuideHubCardType["icon"], LucideIcon> = {
  book: BookOpen,
  planner: Calculator,
  wallet: Wallet,
  swap: ArrowLeftRight,
  blink: Zap,
  perps: TrendingUp,
  recruit: Users,
  compare: Scale,
  sample: Hash,
};

function CardBody({ card, quietIcon }: { card: GuideHubCardType; quietIcon: boolean }) {
  const Icon = HUB_ICONS[card.icon] ?? BookOpen;
  return (
    <div className="flex items-start gap-4">
      <BrandIconTile icon={Icon} size="md" variant={quietIcon || card.kind !== "tool" ? "quiet" : "brand"} />
      <span className="min-w-0 space-y-1 py-0.5">
        <span className="block text-lg font-medium leading-snug text-tf-ink transition group-hover:text-tf-accent-dim">
          {card.title}
        </span>
        <span className="block text-[0.9375rem] leading-relaxed text-tf-ink-2">{card.description}</span>
      </span>
    </div>
  );
}

export function GuideHubCard({ card, quietIcon = false, variant = "card" }: Props) {
  if (variant === "row") {
    return <CardBody card={card} quietIcon={quietIcon} />;
  }

  return (
    <Link href={card.href} className="tf-hub-card group flex h-full flex-col focus-tf">
      <CardBody card={card} quietIcon={quietIcon} />
    </Link>
  );
}