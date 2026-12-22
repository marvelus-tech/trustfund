/** Public site origin and cluster, safe to call from layout (no env throw). */

export const SITE_NAME = "nTrust";

export const DEFAULT_APP_URL = "https://ntrust.ing";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? DEFAULT_APP_URL
).replace(/\/$/, "");

export type SolanaCluster = "devnet" | "mainnet-beta" | "testnet";

export function getSolanaCluster(): SolanaCluster {
  const raw = process.env.NEXT_PUBLIC_SOLANA_CLUSTER;
  if (raw === "mainnet-beta" || raw === "testnet" || raw === "devnet") {
    return raw;
  }
  return "mainnet-beta";
}

export function isMainnet(): boolean {
  return getSolanaCluster() === "mainnet-beta";
}

export function clusterLabel(): string {
  switch (getSolanaCluster()) {
    case "mainnet-beta":
      return "Solana mainnet";
    case "testnet":
      return "Solana testnet";
    default:
      return "Solana devnet";
  }
}
