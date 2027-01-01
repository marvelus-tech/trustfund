import {
  CheckBadgeIconSolid,
  CurrencyDollarIconSolid,
  LockClosedIconSolid,
  WalletIconSolid,
} from "@/components/ui/heroicons";
import type { testersLandingCopy } from "@/lib/marketing/testers-landing-copy";

const ICONS = [
  LockClosedIconSolid,
  CurrencyDollarIconSolid,
  CheckBadgeIconSolid,
  WalletIconSolid,
] as const;

type TrustItem = (typeof testersLandingCopy.trust.items)[number];

export function TestersTrustGrid({ items }: { items: readonly TrustItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item, index) => {
        const Icon = ICONS[index] ?? CheckBadgeIconSolid;
        return (
          <li key={item.title} className="ledger-card flex gap-4 p-5 sm:p-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-tf-line bg-tf-band text-tf-accent-dim">
              <Icon size={22} />
            </span>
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