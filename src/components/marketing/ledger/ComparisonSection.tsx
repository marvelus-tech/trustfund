import Link from "next/link";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { StudyLedgerIsolationSvg } from "@/components/marketing/ledger/StudyLedgerIsolationSvg";
import { explorerAccountUrl } from "@/lib/explorer";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import { getPublicTrustfundProgramId } from "@/lib/marketing/trustfund-program";

const { comparison } = prelaunchHome;

export function ComparisonSection() {
  const programId = getPublicTrustfundProgramId();
  const explorerHref = explorerAccountUrl(programId);

  return (
    <section className="ledger-section ledger-band-warm">
      <LedgerFrame>
        <div className="mb-10 grid gap-6 md:mb-12 md:grid-cols-[7fr_5fr] md:items-end md:gap-12">
          <div>
            <p className="ledger-eyebrow">
              <span className="text-tf-accent-dim">01</span> {comparison.eyebrow}
            </p>
            <h2 className="ledger-display-h2 mt-4">
              {comparison.heading}
              <span className="text-tf-ink-2"> {comparison.headingMuted}</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-7 text-tf-ink-2 md:justify-self-end md:pb-1">
            {comparison.intro}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
          <div className="ledger-card overflow-hidden px-6 pb-2 pt-7 md:px-8">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-medium tracking-tight">{comparison.tableTitle}</h3>
              <span className="font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">
                {comparison.tableKicker}
              </span>
            </div>
            <table className="w-full border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr className="border-y border-tf-line-on-white font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">
                  <th className="py-3 pr-4 font-medium" />
                  <th className="py-3 pr-4 font-medium text-tf-ink">{comparison.trustFundCol}</th>
                  <th className="py-3 font-medium">{comparison.legacyCol}</th>
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map((row) => (
                  <tr key={row.dim} className="border-b border-tf-line-on-white">
                    <td className="hidden w-28 py-5 pr-4 font-mono text-[0.6875rem] uppercase tracking-wide text-tf-ink-3 md:table-cell">
                      {row.dim}
                    </td>
                    <td className="py-5 pr-4 font-medium text-tf-ink">{row.trust}</td>
                    <td className="py-5 text-tf-ink-2">{row.legacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono text-[0.6875rem] uppercase tracking-wide text-tf-ink-3">
                {comparison.tableFoot}
              </span>
              <Link href={explorerHref} className="text-sm font-medium text-tf-accent-dim hover:underline focus-tf">
                View program on explorer ↗
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="ledger-card px-6 py-6">
              <ReceiptHeader />
              <dl className="space-y-0 border-y border-tf-line-on-white py-1 text-[0.84rem] text-tf-ink-2">
                {comparison.receiptLines.map((line) => (
                  <div key={line.label} className="flex justify-between gap-3 py-2">
                    <dt>{line.label}</dt>
                    <dd className="font-mono text-[0.8125rem] text-tf-ink">{line.value}</dd>
                  </div>
                ))}
              </dl>
              <ReceiptTotals />
            </div>
            <div className="ledger-card flex flex-1 flex-col px-6 py-6">
              <div className="flex items-center justify-between gap-2 pb-2">
                <span className="font-mono text-[0.6875rem] font-medium tracking-[0.08em]">
                  ESCROW ISOLATION
                </span>
                <span className="font-mono text-[0.66rem] tracking-wide text-tf-ink-3">
                  NO POOLED BALANCE
                </span>
              </div>
              <StudyLedgerIsolationSvg className="mt-2 w-full" />
            </div>
          </div>
        </div>
      </LedgerFrame>
    </section>
  );
}

function ReceiptHeader() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-dashed border-tf-line-strong pb-3.5">
      <span className="font-mono text-[0.6875rem] font-medium tracking-[0.08em]">
        SETTLEMENT RECEIPT, STUDY #042
      </span>
      <span className="inline-flex h-6 items-center rounded-full bg-tf-escrow-soft px-2 font-mono text-[0.66rem] font-medium tracking-wide text-tf-escrow">
        APPROVED
      </span>
    </div>
  );
}

function ReceiptTotals() {
  return (
    <>
      <ReceiptLines />
      <ReceiptFooter />
    </>
  );
}

function ReceiptLines() {
  const fees = prelaunchHome.comparison.receiptFees;
  return (
    <dl className="space-y-0 border-b border-tf-line-on-white py-2 text-[0.84rem] text-tf-ink-2">
      {fees.map((line) => (
        <div key={line.label} className="flex justify-between gap-3 py-1.5">
          <dt>{line.label}</dt>
          <dd
            className={`font-mono text-[0.8125rem] ${"emphasis" in line && line.emphasis ? line.emphasis : "text-tf-ink"}`}
          >
            {line.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ReceiptFooter() {
  return (
    <>
      <div className="flex items-baseline justify-between gap-3 py-3.5">
        <span className="text-sm font-medium">Vault debit on approval</span>
        <span className="font-mono text-[1.375rem] font-medium tabular-nums tracking-tight">$30.00</span>
      </div>
      <p className="mt-1 flex items-center gap-2 rounded-md bg-tf-escrow-soft px-2.5 py-1.5 font-mono text-[0.6875rem] text-tf-escrow">
        Rejected slots auto-refund, zero fee on refund
      </p>
    </>
  );
}