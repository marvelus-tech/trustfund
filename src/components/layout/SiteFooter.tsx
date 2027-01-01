import Link from "next/link";

import { NTrustWordmark } from "@/components/layout/NTrustWordmark";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { isWaitlistMode } from "@/lib/launch";
import { clusterLabel, isMainnet } from "@/lib/site";

export function SiteFooter() {
  const waitlist = isWaitlistMode();

  const network = isMainnet()
    ? "Live on Solana mainnet."
    : `${clusterLabel()} demo. Not mainnet USDC.`;

  if (waitlist) {
    return (
      <footer className="mt-auto border-t border-tf-line bg-tf-band">
        <LedgerFrame className="flex flex-col gap-4 py-6 text-sm text-tf-ink-2 md:h-[5.5rem] md:flex-row md:items-center md:justify-between md:py-0">
          <div className="flex flex-wrap items-baseline gap-3">
            <NTrustWordmark height={15} mutedN />
            <span className="font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">
              USDC user testing on Solana
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-6" aria-label="Footer">
            <Link href="/brand" className="rounded hover:text-tf-ink focus-tf">
              Run studies
            </Link>
            <Link href="/guides/solana-user-testing" className="rounded hover:text-tf-ink focus-tf">
              User testing guide
            </Link>
            <Link href="/tools/study-planner" className="rounded hover:text-tf-ink focus-tf">
              Study planner
            </Link>
            <Link href="/privacy" className="rounded hover:text-tf-ink focus-tf">
              Privacy
            </Link>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.07em] text-tf-ink-3">
              Launching soon
            </span>
          </nav>
        </LedgerFrame>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-tf-border bg-tf-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-tf-tertiary sm:flex-row sm:items-center sm:justify-between">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <NTrustWordmark height={15} mutedN className="shrink-0" />
          <span className="text-tf-border-strong">·</span>
          <span>USDC user testing on Solana</span>
          <span className="text-tf-border-strong">·</span>
          <span>{network}</span>
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Footer">
          <Link href="/brand" className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf">
            Brands
          </Link>
          <Link href="/tester" className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf">
            Testers
          </Link>
          <Link href="/how-it-works" className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf">
            How it works
          </Link>
          <Link href="/money-map" className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf">
            Money map
          </Link>
          <Link href="/press" className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf">
            Press
          </Link>
        </nav>
      </div>
    </footer>
  );
}