import Link from "next/link";
import type { ReactNode } from "react";

import type { GuideHubCard as GuideHubCardType } from "@/lib/guides/catalog";
import {
  ArrowsRightLeftIconSolid,
  BoltIconSolid,
  BookOpenIconSolid,
  ChartBarIconSolid,
  ClipboardDocumentListIconSolid,
  HashtagIconSolid,
  ScaleIconSolid,
  UsersIconSolid,
  WalletIconSolid,
} from "@/components/ui/heroicons";

type Props = { card: GuideHubCardType };

function CardIcon({ icon }: { icon: GuideHubCardType["icon"] }): ReactNode {
  const shell = "relative z-[1] h-6 w-6 text-white";
  switch (icon) {
    case "book":
      return <BookOpenIconSolid className={shell} size={24} />;
    case "planner":
      return <ClipboardDocumentListIconSolid className={shell} size={24} />;
    case "wallet":
      return <WalletIconSolid className={shell} size={24} />;
    case "swap":
      return <ArrowsRightLeftIconSolid className={shell} size={24} />;
    case "blink":
      return <BoltIconSolid className={shell} size={24} />;
    case "perps":
      return <ChartBarIconSolid className={shell} size={24} />;
    case "recruit":
      return <UsersIconSolid className={shell} size={24} />;
    case "compare":
      return <ScaleIconSolid className={shell} size={24} />;
    case "sample":
      return <HashtagIconSolid className={shell} size={24} />;
    default:
      return <ClipboardDocumentListIconSolid className={shell} size={24} />;
  }
}

export function GuideHubCard({ card }: Props) {
  return (
    <Link
      href={card.href}
      className="ledger-waitlist-card group flex h-full flex-col border border-transparent transition hover:border-tf-line-on-white hover:bg-tf-paper hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)] focus-tf"
    >
      <div className="flex items-start gap-4">
        <span className="brand-gradient-icon-tile h-12 w-12 shrink-0 rounded-xl">
          <span className="brand-gradient-icon-tile__bg" aria-hidden />
          <span className="brand-gradient-icon-tile__grain" aria-hidden />
          <CardIcon icon={card.icon} />
        </span>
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