import {
  FOUNDING_NOTE,
  formatUsdc,
  GROWTH_PACK_TESTERS,
  GROWTH_PACK_USDC,
  PER_TESTER_USDC,
  STARTER_PACK_TESTERS,
  STARTER_PACK_USDC,
} from "@/lib/study-planner/pricing";

const rows = [
  {
    label: "Per approved vetted tester session",
    value: formatUsdc(PER_TESTER_USDC),
    detail: "Plain USDC, charged only when you approve a recording.",
  },
  {
    label: `Starter pack (${STARTER_PACK_TESTERS} sessions)`,
    value: formatUsdc(STARTER_PACK_USDC),
    detail: "Bundle for small teams running a first study.",
  },
  {
    label: `Growth pack (${GROWTH_PACK_TESTERS} sessions)`,
    value: formatUsdc(GROWTH_PACK_USDC),
    detail: "More sessions at a lower per-session rate.",
  },
  {
    label: "Rejected or unfilled slots",
    value: "Refund unused USDC",
    detail: "Unused budget stays in that study vault until you approve or close the study.",
  },
] as const;

export function TeamBuyerPricing() {
  return (
    <div className="overflow-x-auto rounded-xl border border-tf-border">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <caption className="sr-only">nTrust buyer pricing in plain USDC</caption>
        <thead className="bg-tf-subtle text-tf-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Item
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Price
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
              Notes
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tf-border bg-tf-surface">
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="px-4 py-3 font-medium text-tf-text">{row.label}</td>
              <td className="px-4 py-3 font-medium tabular-nums text-tf-text">{row.value}</td>
              <td className="hidden px-4 py-3 text-tf-muted sm:table-cell">{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-tf-border bg-tf-subtle px-4 py-3 text-xs text-tf-muted">
        {FOUNDING_NOTE}
      </p>
    </div>
  );
}