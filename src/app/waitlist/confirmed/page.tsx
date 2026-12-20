import type { Metadata } from "next";
import { Suspense } from "react";

import { WaitlistConfirmed } from "@/components/marketing/WaitlistConfirmed";
import { WaitlistWebMcp } from "@/components/marketing/WaitlistWebMcp";
import { getLaunchAtIso } from "@/lib/launch";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Waitlist confirmed",
  description: "You are on the Trust Fund waitlist. Tester referrals and brand Founding-10 details.",
  path: "/waitlist/confirmed",
  index: false,
});

export default function WaitlistConfirmedPage() {
  const launchAtIso = getLaunchAtIso();

  return (
    <main className="mx-auto min-h-[50vh] max-w-6xl px-4 py-16 sm:py-20">
      <WaitlistWebMcp launchAtIso={launchAtIso} />
      <Suspense
        fallback={
          <p className="mx-auto max-w-xl text-sm text-tf-muted" role="status">
            Loading…
          </p>
        }
      >
        <WaitlistConfirmed />
      </Suspense>
    </main>
  );
}