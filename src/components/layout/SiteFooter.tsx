import Link from "next/link";

import { clusterLabel, isMainnet } from "@/lib/site";

export function SiteFooter() {
  const network = isMainnet()
    ? "Live on Solana mainnet."
    : `${clusterLabel()} demo. Not mainnet USDC.`;

  return (
    <footer className="mt-auto border-t border-tf-border bg-tf-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-tf-tertiary sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-medium text-tf-text">Trust Fund</span>
          <span className="mx-2 text-tf-border-strong">·</span>
          USDC user testing on Solana
          <span className="mx-2 text-tf-border-strong">·</span>
          {network}
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Footer">
          <Link href="/brand" className="inline-flex min-h-11 items-center hover:text-tf-muted focus-tf rounded">
            Brands
          </Link>
          <Link href="/tester" className="inline-flex min-h-11 items-center hover:text-tf-muted focus-tf rounded">
            Testers
          </Link>
          <Link href="/how-it-works" className="inline-flex min-h-11 items-center hover:text-tf-muted focus-tf rounded">
            How it works
          </Link>
          <Link href="/how-it-works#money-map" className="inline-flex min-h-11 items-center hover:text-tf-muted focus-tf rounded">
            Money map
          </Link>
          <Link href="/press" className="inline-flex min-h-11 items-center hover:text-tf-muted focus-tf rounded">
            Press
          </Link>
        </nav>
      </div>
    </footer>
  );
}