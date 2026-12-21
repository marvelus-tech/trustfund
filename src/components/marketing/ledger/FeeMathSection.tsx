import Link from "next/link";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";

const { fees } = prelaunchHome;

export function FeeMathSection() {
  return (
    <section className="ledger-section ledger-band-cool">
      <LedgerFrame>
        <div className="mb-10 grid gap-6 md:mb-12 md:grid-cols-[7fr_5fr] md:items-end md:gap-12">
          <div>
            <p className="ledger-eyebrow">
              <span className="text-tf-accent-dim">03</span> {fees.eyebrow}
            </p>
            <h2 className="ledger-display-h2 mt-4">
              {fees.heading}
              <span className="text-tf-ink-2"> {fees.headingMuted}</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-7 text-tf-ink-2 md:justify-self-end md:pb-1">{fees.intro}</p>
        </div>

        <div className="ledger-card px-6 py-2 md:px-10">
          <div className="grid gap-2 border-b border-tf-line-on-white py-8 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center md:gap-0 md:py-9">
            <FeeColumn
              kicker="To the tester, 100%"
              amount="$25.00"
              note="Paid in full on approval"
              accent
            />
            <span className="hidden text-center font-mono text-[1.75rem] text-tf-ink-3 md:block">+</span>
            <FeeColumn kicker="Buyer fee, 20%" amount="$5.00" note="Charged only on approved sessions" />
            <span className="hidden text-center font-mono text-[1.75rem] text-tf-ink-3 md:block">=</span>
            <FeeColumn kicker="Escrowed per session" amount="$30.00" note="Locked in the study vault" />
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

function FeeColumn({
  kicker,
  amount,
  note,
  accent,
}: {
  kicker: string;
  amount: string;
  note: string;
  accent?: boolean;
}) {
  return (
    <div className="py-3 md:py-0">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-tf-ink-3">
        {kicker}
      </p>
      <p
        className={`mt-1.5 font-mono text-4xl font-medium tabular-nums tracking-tight md:text-[3.5rem] md:leading-[4rem] ${accent ? "text-tf-escrow" : "text-tf-ink"}`}
      >
        {amount}
        <small className="ml-1.5 text-xl text-tf-ink-3">USDC</small>
      </p>
      <p className="mt-1 text-sm text-tf-ink-2">{note}</p>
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