import Link from "next/link";

import { isWaitlistMode } from "@/lib/launch";
import { clusterLabel, isMainnet } from "@/lib/site";

export function SiteFooter() {
  const waitlist = isWaitlistMode();

  const network = isMainnet()
    ? "Live on Solana mainnet."
    : `${clusterLabel()} demo. Not mainnet USDC.`;

  return (
    <footer className="mt-auto border-t border-tf-border bg-tf-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-tf-tertiary sm:flex-row sm:items-center sm:justify-between">
        {waitlist ? (
          <p className="text-tf-tertiary">
            <span className="font-medium text-tf-text">Trust Fund</span>
            <span className="mx-2 text-tf-border-strong">·</span>
            USDC user testing on Solana
            <span className="mx-2 text-tf-border-strong">·</span>
            Launching soon
          </p>
        ) : (
          <p>
            <span className="font-medium text-tf-text">Trust Fund</span>
            <span className="mx-2 text-tf-border-strong">·</span>
            USDC user testing on Solana
            <span className="mx-2 text-tf-border-strong">·</span>
            {network}
          </p>
        )}
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Footer">
          {waitlist ? (
            <>
              <Link
                href="/how-it-works"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                How it works
              </Link>
              <Link
                href="/money-map"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                Money map
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/brand"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                Brands
              </Link>
              <Link
                href="/tester"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                Testers
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                How it works
              </Link>
              <Link
                href="/money-map"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                Money map
              </Link>
              <Link
                href="/press"
                className="inline-flex min-h-11 items-center rounded hover:text-tf-muted focus-tf"
              >
                Press
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}