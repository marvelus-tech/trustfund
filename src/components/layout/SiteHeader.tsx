"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { HeaderWalletConnect } from "@/components/layout/HeaderWalletConnect";

export function SiteHeader() {
  const pathname = usePathname();
  const onDarkHome = pathname === "/";

  return (
    <header
      className={
        onDarkHome
          ? "border-b border-white/10 bg-[#070b12]/75 backdrop-blur-md"
          : "border-b border-tf-border bg-tf-bg"
      }
    >
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <Link
          href="/"
          className={`shrink-0 rounded text-lg font-medium tracking-tight focus-tf ${
            onDarkHome ? "text-white" : "text-tf-text"
          }`}
        >
          Trust Fund
        </Link>
        <nav
          aria-label="Main"
          className={`flex min-w-0 items-center justify-end gap-x-3 text-sm sm:gap-x-4 ${
            onDarkHome ? "text-white/65" : "text-tf-muted"
          }`}
        >
          <Link
            href="/brand"
            className={`shrink-0 rounded py-1 focus-tf ${onDarkHome ? "hover:text-white" : "hover:text-tf-text"}`}
          >
            Brands
          </Link>
          <Link
            href="/tester"
            className={`shrink-0 rounded py-1 focus-tf ${onDarkHome ? "hover:text-white" : "hover:text-tf-text"}`}
          >
            Testers
          </Link>
          <Link
            href="/how-it-works"
            className={`hidden shrink-0 rounded py-1 focus-tf sm:inline ${onDarkHome ? "hover:text-white" : "hover:text-tf-text"}`}
          >
            How it works
          </Link>
          <Link
            href="/how-it-works#money-map"
            className={`hidden shrink-0 rounded py-1 focus-tf md:inline ${onDarkHome ? "hover:text-white" : "hover:text-tf-text"}`}
          >
            Money map
          </Link>
          <Link
            href="/press"
            className={`hidden shrink-0 rounded py-1 focus-tf lg:inline ${onDarkHome ? "hover:text-white" : "hover:text-tf-text"}`}
          >
            Press
          </Link>
          <span
            className={`hidden h-4 w-px sm:inline ${onDarkHome ? "bg-white/15" : "bg-tf-border"}`}
            aria-hidden
          />
          <HeaderWalletConnect onDarkHome={onDarkHome} />
        </nav>
      </div>
    </header>
  );
}