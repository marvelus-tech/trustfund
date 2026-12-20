import { monetizationCopy } from "@/lib/marketing/prelaunch-copy";

type BrandFeeTableProps = {
  feePercent: string;
};

export function BrandFeeTable({ feePercent }: BrandFeeTableProps) {
  const rows = [
    {
      label: "Deposit USDC into a study vault",
      brand: "Covers testers + fee reserve",
      note: monetizationCopy.depositNote,
    },
    {
      label: "Tester payout after you approve",
      brand: `${feePercent}% buyer-side fee on top`,
      note: monetizationCopy.perTesterExample,
    },
    {
      label: "Rejected or unfilled submissions",
      brand: "$0 payout · refund unused USDC",
      note: monetizationCopy.refundPolicy,
    },
    {
      label: "Study packs (launch pricing)",
      brand: `${monetizationCopy.packs[0].price} / ${monetizationCopy.packs[0].label} · ${monetizationCopy.packs[1].price} / ${monetizationCopy.packs[1].label}`,
      note: monetizationCopy.foundingLabel,
    },
    {
      label: "Wallet connection or sign-in",
      brand: "Free",
      note: "You pay normal Solana network fees on transactions only.",
    },
  ] as const;

  return (
    <div className="overflow-x-auto rounded-xl border border-tf-border">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <caption className="sr-only">Trust Fund fee schedule for brands</caption>
        <thead className="bg-tf-subtle text-tf-muted">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Event
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Brand cost
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
              Details
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tf-border bg-tf-surface">
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="px-4 py-3 font-medium text-tf-text">{row.label}</td>
              <td className="px-4 py-3 text-tf-text">{row.brand}</td>
              <td className="hidden px-4 py-3 text-tf-muted sm:table-cell">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}