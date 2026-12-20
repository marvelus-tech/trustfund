import Link from "next/link";

import { isWaitlistMode } from "@/lib/launch";

/** Shown on /brand and /tester while the site is in waitlist launch mode. */
export function PreLaunchPersonaBanner() {
  if (!isWaitlistMode()) return null;

  return (
    <div
      role="status"
      className="mb-8 rounded-xl border border-tf-accent/25 bg-tf-accent/5 px-4 py-3 text-sm text-tf-text"
    >
      <span className="font-medium">Pre-launch.</span> The marketplace opens soon.{" "}
      <Link href="/#waitlist" className="rounded text-tf-link underline-offset-2 hover:underline focus-tf">
        Join the waitlist
      </Link>{" "}
      on the home page for first access.
    </div>
  );
}