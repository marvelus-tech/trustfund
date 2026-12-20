import Link from "next/link";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { closing } = prelaunchHome;

export function ClosingWaitlistBand() {
  return (
    <section className="border-t border-tf-line bg-tf-paper py-20 md:py-24">
      <LedgerFrame className="grid gap-8 md:grid-cols-[7fr_5fr] md:items-center md:gap-12">
        <div>
          <h2 className="ledger-display-h2">
            {closing.heading}
            <span className="text-tf-ink-2"> {closing.headingMuted}</span>
          </h2>
          <p className="mt-4 text-lg leading-7 text-tf-ink-2">{closing.body}</p>
        </div>
        <div className="flex flex-col items-stretch gap-2.5 md:items-end">
          <Link href="#waitlist" className="ledger-btn-primary h-[3.25rem] w-full md:w-auto md:px-8">
            Join the waitlist →
          </Link>
          <p className="font-mono text-[0.6875rem] tracking-wide text-tf-ink-3 md:text-right">
            {closing.devnetNote}
          </p>
        </div>
      </LedgerFrame>
    </section>
  );
}