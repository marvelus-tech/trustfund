import Link from "next/link";

import { LedgerEyebrow } from "@/components/marketing/ledger/LedgerEyebrow";
import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { fees } = prelaunchHome;

export function FeeMathSection() {
  return (
    <section className="ledger-section ledger-band-cool">
      <LedgerFrame>
        <div className="mb-10 grid gap-6 md:mb-12 md:grid-cols-[7fr_5fr] md:items-end md:gap-12">
          <div>
            <LedgerEyebrow>{fees.eyebrow}</LedgerEyebrow>
            <h2 className="ledger-display-h2 mt-4">
              {fees.heading}
              <span className="text-tf-ink-2"> {fees.headingMuted}</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-7 text-tf-ink-2 md:justify-self-end md:pb-1">{fees.intro}</p>
        </div>

        <div className="ledger-card px-6 py-2 md:px-10">
          <div className="grid gap-8 border-b border-tf-line-on-white py-8 md:grid-cols-2 md:gap-12 md:py-9">
            <PricingSide side={fees.sides.tester} accent />
            <PricingSide side={fees.sides.team} />
          </div>

          <div className="grid gap-0 md:grid-cols-2 md:gap-x-12">
            {fees.rows.map((row) => (
              <FeeRow key={row.key} row={row} />
            ))}
          </div>

          <div className="flex flex-col gap-2 border-t border-tf-line-on-white py-5 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/money-map" className="text-[0.9375rem] font-medium text-tf-accent-dim hover:underline focus-tf">
              See the full money map →
            </Link>
            <span className="font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">{fees.footNote}</span>
          </div>
        </div>
      </LedgerFrame>
    </section>
  );
}

function PricingSide({
  side,
  accent,
}: {
  side: { title: string; amount: string; note: string };
  accent?: boolean;
}) {
  return (
    <div className="py-3 md:py-0">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
        {side.title}
      </p>
      <p
        className={`mt-1.5 font-mono text-4xl font-medium tabular-nums tracking-tight md:text-[3.5rem] md:leading-[4rem] ${accent ? "text-tf-escrow" : "text-tf-ink"}`}
      >
        ${side.amount}
        <small className="ml-1.5 text-xl text-tf-ink-3">USDC</small>
      </p>
      <p className="mt-1 text-sm text-tf-ink-2">{side.note}</p>
    </div>
  );
}

function FeeRow({ row }: { row: (typeof fees.rows)[number] }) {
  return (
    <div className="grid gap-1 border-b border-tf-line-on-white py-4 md:grid-cols-[7rem_1fr] md:gap-4">
      <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
        {row.key}
      </span>
      <span className="text-[0.9375rem] text-tf-ink">{row.value}</span>
    </div>
  );
}