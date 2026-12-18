type BrandFeeTableProps = {
  feePercent: string;
};

export function BrandFeeTable({ feePercent }: BrandFeeTableProps) {
  const rows = [
    {
      label: "Deposit USDC into a study vault",
      brand: "No platform fee",
      note: "Full budget locks on-chain for that study only.",
    },
    {
      label: "Tester payout after you approve",
      brand: `${feePercent}% platform fee`,
      note: "Fee is taken from the payout transfer, not from your deposit up front.",
    },
    {
      label: "Rejected or incomplete submissions",
      brand: "$0 payout",
      note: "USDC stays in the study vault until you approve other testers.",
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