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
    case "recruit":
      return <UsersIconSolid className={shell} />;
    case "compare":
      return <ScaleIconSolid className={shell} />;
    case "sample":
      return <HashtagIconSolid className={shell} />;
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

function UsersIconSolid(props: { className?: string }) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003a.75.75 0 01-.363.63 7.071 7.071 0 01-1.02.57 18.992 18.992 0 01-3.128.823 20.841 20.841 0 01-1.624.382 8.533 8.533 0 00-2.462-.33 7.953 7.953 0 00-1.772.175 19.8 19.8 0 01-3.052-.607 8.257 8.257 0 01-1.07-.629.75.75 0 01-.363-.63v-.004zM17.25 19.128l-.001.144a2.25 2.25 0 01-.233.96 10.088 10.088 0 005.06-1.01.75.75 0 00.42-.643 4.875 4.875 0 00-6.957-4.611 8.586 8.586 0 011.71 5.157v.003z" />
    </svg>
  );
}

function ScaleIconSolid(props: { className?: string }) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M12 2.25c-2.429 0-4.817.178-7.152.521C2.87 3.061 1.5 4.62 1.5 6.375V17.25c0 1.756 1.37 3.314 3.348 3.604 2.335.343 4.723.521 7.152.521s4.817-.178 7.152-.521c1.978-.29 3.348-1.848 3.348-3.604V6.375c0-1.755-1.37-3.314-3.348-3.603A49.007 49.007 0 0012 2.25zM5.458 9.525a.75.75 0 01.958.22l2.54 3.839a.75.75 0 01-.79 1.173L5.25 11.25V18a.75.75 0 01-1.5 0v-6.75l1.458.225zm11.5 0a.75.75 0 00-.958.22l-2.54 3.839a.75.75 0 00.79 1.173L18.75 11.25V18a.75.75 0 001.5 0v-6.75l-1.458.225z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function HashtagIconSolid(props: { className?: string }) {
  return (
    <svg className={props.className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M4.848 2.771A49.996 49.996 0 019.5 2.25c2.43 0 4.813.178 7.146.523 1.978.29 3.348 1.848 3.348 3.603v8.67a3.375 3.375 0 11-6 0v-.045a33.456 33.456 0 00-4.035.021H8.25a3.375 3.375 0 11-5.865-2.325v-1.605a49.996 49.996 0 01-3.402-1.356 3.375 3.375 0 016.348-3.103 3.375 3.375 0 011.3-1.558c.168-.096.342-.188.524-.274zm8.403 5.09l3 3a.75.75 0 01-1.06 1.06l-1.72-1.72V15a.75.75 0 01-1.5 0v-2.819l-1.72 1.72a.75.75 0 11-1.06-1.06l3-3a.75.75 0 011.06 0z"
        clipRule="evenodd"
      />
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