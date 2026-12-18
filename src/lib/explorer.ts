import { getPublicEnv } from "@/lib/env";

function clusterQuery(): string {
  const cluster = getPublicEnv().NEXT_PUBLIC_SOLANA_CLUSTER;
  return cluster === "mainnet-beta" ? "" : `?cluster=${cluster}`;
}

export function explorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}${clusterQuery()}`;
}

export function explorerAccountUrl(address: string): string {
  return `https://explorer.solana.com/account/${address}${clusterQuery()}`;
}