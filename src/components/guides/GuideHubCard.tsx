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

type Props = { card: GuideHubCardType };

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

export function GuideHubCard({ card }: Props) {
  const Icon = HUB_ICONS[card.icon] ?? BookOpen;

  return (
    <Link
      href={card.href}
      className="ledger-waitlist-card group flex h-full flex-col border border-transparent transition hover:border-tf-line-on-white hover:bg-tf-paper hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)] focus-tf"
    >
      <div className="flex items-start gap-4">
        <BrandIconTile icon={Icon} size="md" />
        <span className="min-w-0 space-y-1.5 py-0.5">
          <span className="block text-lg font-medium leading-snug text-tf-ink transition group-hover:text-tf-accent-dim">
            {card.title}
          </span>
          <span className="block text-[0.9375rem] leading-relaxed text-tf-ink-2">{card.description}</span>
        </span>
      </div>
    </Link>
  );
}