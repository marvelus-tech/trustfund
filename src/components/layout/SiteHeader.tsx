import Link from "next/link";

import { HeaderWalletConnect } from "@/components/layout/HeaderWalletConnect";

export function SiteHeader() {
  return (
    <header className="border-b border-tf-border bg-tf-bg">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <Link
          href="/"
          className="shrink-0 text-lg font-medium tracking-tight text-tf-text focus-tf rounded"
        >
          Trust Fund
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
          <Link
            href="/how-it-works"
            className="hidden shrink-0 rounded py-1 hover:text-tf-text focus-tf sm:inline"
          >
            How it works
          </Link>
          <Link
            href="/how-it-works#money-map"
            className="hidden shrink-0 rounded py-1 hover:text-tf-text focus-tf md:inline"
          >
            Money map
          </Link>
          <Link
            href="/press"
            className="hidden shrink-0 rounded py-1 hover:text-tf-text focus-tf lg:inline"
          >
            Press
          </Link>
          <span className="hidden h-4 w-px bg-tf-border sm:inline" aria-hidden />
          <HeaderWalletConnect />
        </nav>
      </div>
    </header>
  );
}
