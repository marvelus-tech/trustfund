import { BadgeCheck, CircleDollarSign, Lock, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { BrandIconTile } from "@/components/ui/BrandIconTile";
import type { testersLandingCopy } from "@/lib/marketing/testers-landing-copy";

const ICONS: LucideIcon[] = [Lock, CircleDollarSign, BadgeCheck, Wallet];

type TrustItem = (typeof testersLandingCopy.trust.items)[number];

export function TestersTrustGrid({ items }: { items: readonly TrustItem[] }) {
  return (
    <div className="tf-panel-raised divide-y divide-tf-line-on-white overflow-hidden">
      <ul className="grid list-none md:grid-cols-2 md:divide-x md:divide-tf-line-on-white">
        {items.map((item, index) => {
          const Icon = ICONS[index] ?? BadgeCheck;
          const isRightCol = index % 2 === 1;
          const isBottomRow = index >= items.length - (items.length % 2 === 0 ? 2 : 1);
          return (
            <li
              key={item.title}
              className={`flex gap-4 p-5 sm:p-6 ${isRightCol ? "" : ""} ${isBottomRow && index >= 2 ? "md:border-t md:border-tf-line-on-white" : ""}`}
            >
              <BrandIconTile icon={Icon} size="md" variant="quiet" />
              <span className="min-w-0 space-y-1.5">
                <h3 className="text-base font-medium tracking-tight text-tf-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-tf-ink-2">{item.body}</p>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}