import Image from "next/image";
import Link from "next/link";

import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { forTesters } = prelaunchHome;

export function ForTestersBand() {
  return (
    <section className="border-t border-tf-line bg-tf-paper py-16 md:py-20" aria-labelledby="for-testers-heading">
      <LedgerFrame className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div
          className="relative aspect-[16/10] overflow-hidden border border-tf-line bg-tf-band"
          style={{ borderRadius: "var(--tf-radius-card)" }}
        >
          <Image
            src={forTesters.image}
            alt={forTesters.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 540px"
            className="object-cover"
          />
        </div>
        <div>
          <LedgerEyebrow>{forTesters.kicker}</LedgerEyebrow>
          <h2 id="for-testers-heading" className="ledger-display-h2 mt-4 text-pretty">
            {forTesters.heading}
          </h2>
          <p className="mt-4 max-w-lg text-lg leading-7 text-tf-ink-2">{forTesters.body}</p>
          <ul className="mt-6 space-y-2.5">
            {forTesters.bullets.map((item) => (
              <li key={item} className="flex gap-2.5 text-[0.97rem] leading-6 text-tf-ink">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-tf-accent-dim" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/testers#waitlist"
            className="ledger-btn-primary mt-8 inline-flex h-[3.25rem] items-center px-7 focus-tf"
          >
            {forTesters.cta}
          </Link>
        </div>
      </LedgerFrame>
    </section>
  );
}