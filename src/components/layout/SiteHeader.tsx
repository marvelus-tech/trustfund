import Link from "next/link";

import { HeaderWalletConnect } from "@/components/layout/HeaderWalletConnect";
import { NTrustWordmark } from "@/components/layout/NTrustWordmark";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { isWaitlistMode } from "@/lib/launch";
import { isMainnet } from "@/lib/site";

export function SiteHeader() {
  const waitlist = isWaitlistMode();

  if (waitlist) {
    return (
      <header className="ledger-header">
        <LedgerFrame className="flex h-14 items-center justify-between gap-3 md:h-16">
          <Link
            href="/"
            className="inline-flex items-center rounded focus-tf"
            aria-label="nTrust home"
          >
            <NTrustWordmark height={32} />
          </Link>
          <nav className="flex items-center gap-5 text-sm text-tf-ink-2" aria-label="Main">
            <Link href="/brand" className="rounded hover:text-tf-ink focus-tf">
              Run studies
            </Link>
            {!isMainnet() ? (
              <span className="ledger-devnet-pill" role="status">
                Devnet live
              </span>
            ) : null}
          </nav>
        </LedgerFrame>
      </header>
    );
  }

  return (
    <header className="border-b border-tf-border bg-tf-bg">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center rounded focus-tf"
          aria-label="nTrust home"
        >
          <NTrustWordmark height={28} />
        </Link>
        <nav
          aria-label="Main"
          className="flex min-w-0 items-center justify-end gap-x-3 text-sm text-tf-muted sm:gap-x-4"
        >
          <Link href="/brand" className="shrink-0 rounded py-1 hover:text-tf-text focus-tf">
            Brands
          </Link>
          <Link href="/tester" className="shrink-0 rounded py-1 hover:text-tf-text focus-tf">
            Testers
          </Link>
          <Link href="/forms" className="shrink-0 rounded py-1 hover:text-tf-text focus-tf">
            Forms
          </Link>
          <span className="hidden h-4 w-px bg-tf-border sm:inline" aria-hidden />
          <HeaderWalletConnect />
        </nav>
      </div>
    </header>
  );
}