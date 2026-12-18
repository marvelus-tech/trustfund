import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-tf-border bg-tf-subtle">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-tf-tertiary sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-medium text-tf-text">Trust Fund</span>
          <span className="mx-2 text-tf-border-strong">·</span>
          USDC user testing on Solana
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          <Link href="/brand" className="hover:text-tf-muted focus-tf rounded">
            Brands
          </Link>
          <Link href="/tester" className="hover:text-tf-muted focus-tf rounded">
            Testers
          </Link>
          <Link href="/how-it-works" className="hover:text-tf-muted focus-tf rounded">
            How it works
          </Link>
          <Link href="/how-it-works#money-map" className="hover:text-tf-muted focus-tf rounded">
            Money map
          </Link>
        </nav>
      </div>
    </footer>
  );
}