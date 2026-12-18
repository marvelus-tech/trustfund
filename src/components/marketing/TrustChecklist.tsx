const DEFAULT_ITEMS = [
  {
    title: "Self-custody wallet",
    body: "You sign payouts to your own address. Trust Fund never asks for a seed phrase.",
  },
  {
    title: "Screen and mic only when you accept",
    body: "Recording starts after you join a study and grant browser permissions for that session.",
  },
  {
    title: "Brands review before USDC moves",
    body: "Payouts release only after a human approves your recording. No automatic triggers.",
  },
  {
    title: "Explorer-verifiable vaults",
    body: "Study budgets live in on-chain token accounts you can inspect on a Solana explorer.",
  },
] as const;

export function TrustChecklist({
  items = DEFAULT_ITEMS,
  heading = "Safety checklist",
}: {
  items?: readonly { title: string; body: string }[];
  heading?: string;
}) {
  return (
    <section aria-labelledby="trust-checklist-heading" className="tf-card-elevated space-y-4 p-6 sm:p-8">
      <div className="space-y-2">
        <p className="tf-section-label">Trust</p>
        <h2 id="trust-checklist-heading" className="text-xl font-medium text-tf-text">
          {heading}
        </h2>
      </div>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tf-success/10 text-xs font-semibold text-tf-success"
              aria-hidden
            >
              ✓
            </span>
            <div>
              <p className="font-medium text-tf-text">{item.title}</p>
              <p className="mt-1 text-sm text-pretty text-tf-muted">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}