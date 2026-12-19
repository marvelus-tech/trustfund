import { getPublicEnv } from "@/lib/env";

export function DevnetDemoBanner({ className }: { className?: string }) {
  const cluster = getPublicEnv().NEXT_PUBLIC_SOLANA_CLUSTER;
  if (cluster === "mainnet-beta") return null;

  const label =
    cluster === "testnet" ? "Solana testnet demo" : "Solana devnet demo";

  return (
    <p
      className={`rounded-lg border border-tf-border bg-tf-grouped px-3 py-2 text-xs text-tf-muted ${className ?? ""}`}
      role="status"
    >
      {label}: payouts and vault balances are for testing only, not real USDC.
    </p>
  );
}