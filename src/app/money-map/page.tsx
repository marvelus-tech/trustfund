import type { Metadata } from "next";

import { MoneyFlowDiagram } from "@/components/marketing/MoneyFlowDiagram";
import { monetizationCopy } from "@/lib/marketing/prelaunch-copy";
import { formatFeePercent, platformFeeBpsFromEnv } from "@/lib/monetization";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Money map",
  description:
    "How Trust Fund holds plain USDC per study, pays testers 100% of the listed payout, and charges a buyer-side platform fee on top. Refunds return unused USDC with zero fee.",
  path: "/money-map",
});

export default function MoneyMapPage() {
  const feePercent = formatFeePercent(platformFeeBpsFromEnv());

  return (
    <article className="mx-auto max-w-3xl space-y-12 pb-4">
      <header className="space-y-4">
        <p className="tf-section-label">Money map</p>
        <h1 className="text-3xl font-medium tracking-tight text-tf-text md:text-4xl">
          Plain USDC, vault by vault
        </h1>
        <p className="text-lg text-pretty text-tf-muted">{monetizationCopy.asset}</p>
      </header>

      <MoneyFlowDiagram feePercent={feePercent} />

      <section className="space-y-4" aria-labelledby="pricing-heading">
        <h2 id="pricing-heading" className="text-2xl font-medium text-tf-text">
          Buyer-side fee ({feePercent}% list)
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-muted">
          <li>{monetizationCopy.testerKeeps100}</li>
          <li>{monetizationCopy.perTesterExample}</li>
          <li>
            Packs: {monetizationCopy.packs[0].price} for {monetizationCopy.packs[0].label},{" "}
            {monetizationCopy.packs[1].price} for {monetizationCopy.packs[1].label} (launch pricing).
          </li>
          <li>{monetizationCopy.foundingLabel}</li>
          <li>{monetizationCopy.refundPolicy}</li>
        </ul>
      </section>
    </article>
  );
}