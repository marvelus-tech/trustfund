import Link from "next/link";

import { NTrustWordmark } from "@/components/layout/NTrustWordmark";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { getLaunchAt, getLaunchStatus, isWaitlistMode } from "@/lib/launch";
import { clusterLabel, isMainnet } from "@/lib/site";

type FooterLink = { href: string; label: string };

type FooterGroup = {
  id: string;
  title: string;
  links: readonly FooterLink[];
};

const FOOTER_LINK_CLASS =
  "flex h-11 w-full items-center rounded text-[15px] leading-none text-tf-ink-2 transition-colors hover:text-tf-ink focus-tf md:h-auto md:w-auto md:py-1.5 md:text-sm md:leading-snug";

const FOOTER_LINK_CLASS_APP =
  "flex h-11 w-full items-center rounded text-[15px] leading-none text-tf-tertiary transition-colors hover:text-tf-muted focus-tf md:h-auto md:w-auto md:py-1.5 md:text-sm md:leading-snug";

const GROUP_LABEL_CLASS =
  "mb-3 text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-tf-muted";

function launchStatusPillLabel(): string {
  const { launched } = getLaunchStatus();
  if (launched) return "Live now";
  const at = getLaunchAt();
  if (!at) return "Launching soon";
  const day = at.getUTCDate();
  const month = at.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  return `Launching ${day} ${month}`;
}

function networkStatusPillLabel(): string {
  return isMainnet() ? "Mainnet live" : `${clusterLabel()} demo`;
}

function FooterBrand({
  tagline,
  variant,
}: {
  tagline: string;
  variant: "waitlist" | "app";
}) {
  const taglineClass =
    variant === "waitlist"
      ? "font-mono text-[0.6875rem] leading-relaxed tracking-wide text-tf-ink-3"
      : "font-mono text-[0.6875rem] leading-relaxed tracking-wide text-tf-muted";

  return (
    <div className="max-w-xs space-y-3">
      <NTrustWordmark height={15} mutedN />
      <p className={taglineClass}>{tagline}</p>
    </div>
  );
}

function FooterGroupNav({
  group,
  linkClass,
}: {
  group: FooterGroup;
  linkClass: string;
}) {
  return (
    <nav aria-labelledby={`footer-${group.id}`} className="min-w-0 md:min-w-[8.5rem]">
      <p id={`footer-${group.id}`} className={GROUP_LABEL_CLASS}>
        {group.title}
      </p>
      <ul>
        {group.links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterLinkGroups({
  groups,
  linkClass,
}: {
  groups: readonly FooterGroup[];
  linkClass: string;
}) {
  const product = groups.find((g) => g.id === "product");
  const resources = groups.find((g) => g.id === "resources");
  const legal = groups.find((g) => g.id === "legal");
  if (!product || !resources || !legal) {
    return null;
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-6 md:hidden">
        <FooterGroupNav group={product} linkClass={linkClass} />
        <div className="flex flex-col gap-7">
          <FooterGroupNav group={resources} linkClass={linkClass} />
          <FooterGroupNav group={legal} linkClass={linkClass} />
        </div>
      </div>
      <div className="hidden min-w-0 md:flex md:flex-wrap md:gap-x-14 md:gap-y-6 lg:justify-end">
        {groups.map((group) => (
          <FooterGroupNav key={group.id} group={group} linkClass={linkClass} />
        ))}
      </div>
    </>
  );
}

function FooterBottomBar({
  statusLabel,
  variant,
}: {
  statusLabel: string;
  variant: "waitlist" | "app";
}) {
  const border = variant === "waitlist" ? "border-tf-line" : "border-tf-border";
  const copyrightClass = variant === "waitlist" ? "text-sm text-tf-ink-3" : "text-sm text-tf-muted";
  const pillClass =
    variant === "waitlist"
      ? "inline-flex h-8 shrink-0 items-center rounded-full border border-tf-line-on-white bg-tf-paper px-3 text-[0.8125rem] font-medium text-tf-ink-2"
      : "inline-flex h-8 shrink-0 items-center rounded-full border border-tf-border bg-tf-surface px-3 text-[0.8125rem] font-medium text-tf-muted";

  return (
    <div
      className={`mt-7 flex flex-row items-center justify-between gap-3 border-t pt-6 ${border}`}
    >
      <p className={`${copyrightClass} shrink-0`}>© {new Date().getFullYear()} nTrust</p>
      <span className={pillClass} role="status">
        {statusLabel}
      </span>
    </div>
  );
}

const WAITLIST_GROUPS: readonly FooterGroup[] = [
  {
    id: "product",
    title: "Product",
    links: [
      { href: "/brand", label: "Run studies" },
      { href: "/tools/study-planner", label: "Study planner" },
    ],
  },
  {
    id: "resources",
    title: "Resources",
    links: [{ href: "/guides/solana-user-testing", label: "User testing guide" }],
  },
  {
    id: "legal",
    title: "Legal",
    links: [{ href: "/privacy", label: "Privacy" }],
  },
];

const APP_GROUPS: readonly FooterGroup[] = [
  {
    id: "product",
    title: "Product",
    links: [
      { href: "/brand", label: "Brands" },
      { href: "/tester", label: "Testers" },
    ],
  },
  {
    id: "resources",
    title: "Resources",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/money-map", label: "Money map" },
    ],
  },
  {
    id: "legal",
    title: "Company",
    links: [{ href: "/press", label: "Press" }],
  },
];

const FOOTER_SHELL_PAD =
  "px-6 pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:px-8 md:pt-12 md:pb-10";

export function SiteFooter() {
  const waitlist = isWaitlistMode();
  const tagline = "USDC user testing on Solana";

  if (waitlist) {
    return (
      <footer className="mt-auto border-t border-tf-line bg-tf-band">
        <LedgerFrame className={FOOTER_SHELL_PAD}>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <FooterBrand tagline={tagline} variant="waitlist" />
            <FooterLinkGroups groups={WAITLIST_GROUPS} linkClass={FOOTER_LINK_CLASS} />
          </div>
          <FooterBottomBar statusLabel={launchStatusPillLabel()} variant="waitlist" />
        </LedgerFrame>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-tf-border bg-tf-subtle">
      <div className={`mx-auto max-w-6xl ${FOOTER_SHELL_PAD}`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <FooterBrand tagline={tagline} variant="app" />
          <FooterLinkGroups groups={APP_GROUPS} linkClass={FOOTER_LINK_CLASS_APP} />
        </div>
        <FooterBottomBar statusLabel={networkStatusPillLabel()} variant="app" />
      </div>
    </footer>
  );
}