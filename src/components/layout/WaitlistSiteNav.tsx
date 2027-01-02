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
    <div className="flex max-w-[70%] flex-col items-end gap-1 sm:max-w-none sm:flex-row sm:items-center sm:gap-0">
      <nav
        className="flex flex-nowrap items-center justify-end gap-3 text-[0.8125rem] sm:gap-5 sm:text-sm"
        aria-label="Main"
      >
        <NavLink href="/brand">
          <span className="sm:hidden">Studies</span>
          <span className="hidden sm:inline">Run studies</span>
        </NavLink>
        <NavLink href="/tools/study-planner">
          <span className="sm:hidden">Planner</span>
          <span className="hidden sm:inline">Study planner</span>
        </NavLink>
        <NavLink href="/guides">Guides</NavLink>
      </nav>
      {!isMainnet() ? (
        <span className="ledger-devnet-pill shrink-0 text-[0.75rem]" role="status">
          Devnet live
        </span>
      ) : null}
    </div>
  );
}