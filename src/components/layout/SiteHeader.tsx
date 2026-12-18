import Link from "next/link";

import { HeaderWalletConnect } from "@/components/layout/HeaderWalletConnect";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-tf-border bg-tf-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="shrink-0 text-lg font-medium tracking-tight text-tf-text focus-tf rounded"
        >
          Trust Fund
        </Link>
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm text-tf-muted"
        >
          <Link href="/brand" className="rounded hover:text-tf-text focus-tf">
            Brands
          </Link>
          <Link href="/tester" className="rounded hover:text-tf-text focus-tf">
            Testers
          </Link>
          <Link href="/how-it-works" className="rounded hover:text-tf-text focus-tf">
            How it works
          </Link>
          <Link
            href="/how-it-works#money-map"
            className="hidden rounded hover:text-tf-text focus-tf sm:inline"
          >
            Money map
          </Link>
          <span className="hidden h-4 w-px bg-tf-border sm:inline" aria-hidden />
          <HeaderWalletConnect />
        </nav>
      </div>
    </header>
  );
}