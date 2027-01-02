import Image from "next/image";
import Link from "next/link";

import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { forTeams } = prelaunchHome;

export function ForTeamsBand() {
  return (
    <section className="ledger-section ledger-band-cool" aria-labelledby="for-teams-heading">
      <LedgerFrame className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div className="lg:order-2">
          <div
            className="relative aspect-[16/10] overflow-hidden border border-tf-line bg-tf-band"
            style={{ borderRadius: "var(--tf-radius-card)" }}
          >
            <Image
              src={forTeams.image}
              alt={forTeams.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 540px"
              className="object-cover"
            />
          </div>
        </div>
        <div className="lg:order-1">
          <LedgerEyebrow>{forTeams.kicker}</LedgerEyebrow>
          <h2 id="for-teams-heading" className="ledger-display-h2 mt-4 text-pretty">
            {forTeams.heading}
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-7 text-tf-ink-2">{forTeams.body}</p>
          <ul className="mt-6 space-y-2.5">
            {forTeams.bullets.map((item) => (
              <li key={item} className="flex gap-2.5 text-[0.97rem] leading-6 text-tf-ink">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-tf-accent-dim" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/?segment=brand#waitlist"
              className="ledger-btn-primary inline-flex h-[3.25rem] items-center px-7 focus-tf"
            >
              {forTeams.cta}
            </Link>
            <Link href="/brand" className="text-[0.9375rem] font-medium text-tf-accent-dim hover:underline focus-tf">
              {forTeams.pricingLink} →
            </Link>
            <Link
              href="/tools/study-planner"
              className="text-[0.9375rem] font-medium text-tf-accent-dim hover:underline focus-tf"
            >
              Study planner →
            </Link>
          </div>
        </div>
      </LedgerFrame>
    </section>
  );
}