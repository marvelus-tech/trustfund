import { BadgeCheck, ClipboardList, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { BrandIconTile } from "@/components/ui/BrandIconTile";

type Step = {
  title: string;
  body: string;
};

const STEP_ICONS: LucideIcon[] = [ClipboardList, Video, BadgeCheck];

export function TestersSteps({ items }: { items: readonly Step[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {items.map((step, index) => {
        const Icon = STEP_ICONS[index] ?? ClipboardList;
        return (
          <li key={step.title} className="ledger-card flex flex-col gap-4 p-5 sm:p-6">
            <BrandIconTile icon={Icon} size="md" />
            <h3 className="text-lg font-semibold tracking-tight text-tf-ink">{step.title}</h3>
            <p className="text-sm leading-relaxed text-tf-ink-2">{step.body}</p>
          </li>
        );
      })}
    </ol>
  );
}