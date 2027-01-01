import Link from "next/link";

import { isWaitlistMode } from "@/lib/launch";

/** Shown on /brand and /tester while the site is in waitlist launch mode. */
export function PreLaunchPersonaBanner() {
  if (!isWaitlistMode()) return null;

  return (
    <div
      role="status"
      className="mb-5 rounded-lg border border-tf-border bg-tf-subtle px-3 py-2 text-xs text-tf-muted sm:text-sm"
    >
      <span className="font-medium text-tf-text">Pre-launch.</span> Marketplace opens soon.{" "}
      <Link href="/#waitlist" className="rounded text-tf-link underline-offset-2 hover:underline focus-tf">
        Join the waitlist
      </Link>{" "}
      on the home page.
    </div>
  );
}