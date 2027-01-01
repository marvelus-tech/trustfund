import { BadgeCheck, CircleDollarSign, Lock, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { BrandIconTile } from "@/components/ui/BrandIconTile";
import type { testersLandingCopy } from "@/lib/marketing/testers-landing-copy";

const ICONS: LucideIcon[] = [Lock, CircleDollarSign, BadgeCheck, Wallet];

type TrustItem = (typeof testersLandingCopy.trust.items)[number];

export function TestersTrustGrid({ items }: { items: readonly TrustItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item, index) => {
        const Icon = ICONS[index] ?? BadgeCheck;
        return (
          <li key={item.title} className="ledger-card flex gap-4 p-5 sm:p-6">
            <BrandIconTile icon={Icon} size="md" />
            <span className="min-w-0 space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-tf-ink">{item.title}</h3>
              <p className="text-sm leading-relaxed text-tf-ink-2">{item.body}</p>
            </span>
          </li>
        );
      })}
    </ul>
  );
}