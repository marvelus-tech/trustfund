"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { isMainnet } from "@/lib/site";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={`relative inline-flex h-full items-center rounded px-0.5 py-1 text-sm transition-colors focus-tf ${
        active ? "font-semibold text-tf-ink" : "font-medium text-tf-ink-2 hover:text-tf-ink"
      }`}
      {...(active ? { "aria-current": "page" as const } : {})}
    >
      {children}
      {active ? (
        <span className="absolute inset-x-0 -bottom-px h-0.5 bg-tf-ink" aria-hidden />
      ) : null}
    </Link>
  );
}

export function WaitlistSiteNav() {
  return (
    <nav className="flex h-full items-center gap-5 md:gap-7" aria-label="Main">
      <NavLink href="/brand">Run studies</NavLink>
      <NavLink href="/tools/study-planner">Study planner</NavLink>
      <NavLink href="/guides">Guides</NavLink>
      {!isMainnet() ? (
        <span className="ledger-devnet-pill hidden sm:inline-flex" role="status">
          Devnet live
        </span>
      ) : null}
    </nav>
  );
}