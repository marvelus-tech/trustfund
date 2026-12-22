import Image from "next/image";

import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { editorial } = prelaunchHome;

export function EditorialPeopleBand() {
  return (
    <section className="border-t border-tf-line bg-tf-paper py-20 md:py-24">
      <LedgerFrame>
        <div className="mb-10 grid gap-6 md:mb-12 md:grid-cols-[7fr_5fr] md:items-end md:gap-12">
          <div>
            <LedgerEyebrow>{editorial.eyebrow}</LedgerEyebrow>
            <h2 className="ledger-display-h2 mt-4">
              {editorial.heading}
              <span className="text-tf-ink-2"> {editorial.headingMuted}</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-7 text-tf-ink-2 md:justify-self-end md:pb-1">
            {editorial.intro}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {editorial.cards.map((card) => (
            <article key={card.role} className="ledger-card flex flex-col overflow-hidden rounded-[1.125rem]">
              <div className="relative aspect-[16/10] border-b border-tf-line bg-tf-band">
                <Image
                  src={card.image}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover"
                />
                <span className="absolute left-3.5 top-3.5 inline-flex h-[1.625rem] items-center rounded-full bg-white/95 px-2.5 font-mono text-[0.66rem] font-medium tracking-wide text-tf-ink shadow-sm backdrop-blur-sm">
                  {card.photoTag}
                </span>
                <div className="absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[0.625rem] bg-white/95 px-3.5 py-2 font-mono text-[0.7rem] text-tf-ink-2 shadow-md backdrop-blur-sm">
                  {card.strip.map((seg, i) => (
                    <span
                      key={seg}
                      className={i > 0 ? "border-l border-tf-line-strong pl-3.5" : undefined}
                    >
                      {seg}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-6 py-6 md:px-7">
                <p className="font-mono text-[0.6875rem] font-medium tracking-[0.08em] text-tf-ink-3">
                  {card.role}
                </p>
                <h3 className="mt-2 text-[1.625rem] font-medium leading-8 tracking-tight text-tf-ink">
                  {card.title}
                </h3>
                <p className="mt-2.5 max-w-md text-[0.97rem] leading-6 text-tf-ink-2">{card.body}</p>
              </div>
            </article>
          ))}
        </div>
      </LedgerFrame>
    </section>
  );
}