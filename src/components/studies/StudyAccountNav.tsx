"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  role: "TESTER" | "BRAND" | "BOTH";
};

const linkClass = (active: boolean) =>
  `border-b-2 pb-3 pt-1 text-sm font-medium ${
    active
      ? "border-tf-text text-tf-text"
      : "border-transparent text-[#4a515b] hover:text-tf-text"
  }`;

export function StudyAccountNav({ role }: Props) {
  const pathname = usePathname();
  const showTester = role === "TESTER" || role === "BOTH";
  const showBrand = role === "BRAND" || role === "BOTH";

  return (
    <nav
      className="flex gap-6 overflow-x-auto border-b border-[#e1dcd2] sm:gap-8"
      aria-label="Account"
    >
      {showTester ? (
        <>
          <Link
            href="/tester/feed"
            className={`shrink-0 whitespace-nowrap ${linkClass(pathname === "/tester/feed")}`}
          >
            Available studies
          </Link>
          <Link
            href="/tester/submissions"
            className={`shrink-0 whitespace-nowrap ${linkClass(pathname.startsWith("/tester/submissions"))}`}
          >
            My submissions
          </Link>
        </>
      ) : null}
      {showBrand ? (
        <Link
          href="/brand/dashboard"
          className={`shrink-0 whitespace-nowrap ${linkClass(pathname === "/brand/dashboard")}`}
        >
          My studies
        </Link>
      ) : null}
    </nav>
  );
}