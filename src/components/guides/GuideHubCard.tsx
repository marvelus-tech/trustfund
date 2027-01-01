import Link from "next/link";
import type { ReactNode } from "react";

import type { GuideHubCard as GuideHubCardType } from "@/lib/guides/catalog";
import { ClipboardDocumentListIconSolid } from "@/components/ui/heroicons";

type Props = { card: GuideHubCardType };

function CardIcon({ icon }: { icon: GuideHubCardType["icon"] }): ReactNode {
  const shell = "h-6 w-6";
  switch (icon) {
    case "book":
      return <BookOpenIconSolid className={shell} />;
    case "planner":
      return <ClipboardDocumentListIconSolid className={shell} />;
    case "wallet":
      return <WalletIconSolid className={shell} />;
    case "swap":
      return <ArrowsRightLeftIconSolid className={shell} />;
    case "blink":
      return <BoltIconSolid className={shell} />;
    case "perps":
      return <ChartBarIconSolid className={shell} />;
    default:
      return <ClipboardDocumentListIconSolid className={shell} />;
  }
}

/** Solid Heroicons for hub tiles (MIT, inlined). */
function WalletIconSolid(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M4.5 3.75a3 3 0 00-3 3v10.5a3 3 0 003 3h15a3 3 0 001.95-5.282V6.75a3 3 0 00-3-3h-15zm2.25 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm12.75-1.5a.75.75 0 100-1.5.75.75 0 000 1.5z" />
    </svg>
  );
}

function ArrowsRightLeftIconSolid(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
        clipRule="evenodd"
      />
    </svg>
  );
}

function BoltIconSolid(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ChartBarIconSolid(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036-.84-1.875-1.875-1.875h-.75c-1.036 0-1.875.84-1.875 1.875v11.25c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.035 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
    </svg>
  );
}

function BookOpenIconSolid(props: { className?: string }) {
  return (
    <svg
      className={props.className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
    </svg>
  );
}

export function GuideHubCard({ card }: Props) {
  return (
    <Link
      href={card.href}
      className="ledger-waitlist-card group flex h-full flex-col gap-4 border border-transparent transition hover:border-tf-line-on-white hover:bg-tf-paper hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)] focus-tf"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tf-accent/12 text-tf-accent-dim transition group-hover:bg-tf-accent/18">
          <CardIcon icon={card.icon} />
        </span>
        <span className="min-w-0 space-y-1.5">
          <span className="block text-lg font-medium leading-snug text-tf-ink transition group-hover:text-tf-accent-dim">
            {card.title}
          </span>
          <span className="block text-sm leading-relaxed text-tf-ink-2">{card.description}</span>
        </span>
      </div>
    </Link>
  );
}