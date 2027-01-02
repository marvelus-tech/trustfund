import { BadgeCheck, ClipboardList, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { BrandIconTile } from "@/components/ui/BrandIconTile";

type Step = {
  title: string;
  body: string;
  highlight?: string;
};

const STEP_ICONS: LucideIcon[] = [ClipboardList, Video, BadgeCheck];

export function TestersSteps({ items }: { items: readonly Step[] }) {
  return (
    <ol className="tf-panel-raised grid list-none gap-0 md:grid-cols-3 md:divide-x md:divide-tf-line-on-white">
      {items.map((step, index) => {
        const Icon = STEP_ICONS[index] ?? ClipboardList;
        const isPayStep = step.title.toLowerCase().includes("paid") || step.body.includes("100%");
        return (
          <li key={step.title} className="flex flex-col gap-4 border-t border-tf-line-on-white p-5 first:border-t-0 md:border-t-0 sm:p-6">
            <BrandIconTile icon={Icon} size="md" variant="quiet" />
            <h3 className="text-lg font-medium tracking-tight text-tf-ink">{step.title}</h3>
            {isPayStep ? (
              <p className="font-mono text-4xl font-medium tabular-nums tracking-tight text-tf-ink">100%</p>
            ) : null}
            <p className="text-sm leading-relaxed text-tf-ink-2">{step.body}</p>
          </li>
        );
      })}
    </ol>
  );
}